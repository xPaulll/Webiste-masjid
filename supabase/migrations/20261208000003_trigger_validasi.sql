-- =============================================================================
-- Trigger validasi transaksi, kategori, pengaturan, dan profil otomatis.
-- =============================================================================

-- Flag transaksi-lokal yang hanya di-set oleh RPC transfer.
create or replace function public._mode_transfer()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(current_setting('kas.mode_transfer', true), '') = 'on';
$$;

-- -----------------------------------------------------------------------------
-- Validasi transaksi
-- -----------------------------------------------------------------------------
create or replace function public.cek_transaksi()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_kategori public.kategori%rowtype;
  v_pos_aktif boolean;
begin
  if tg_op = 'UPDATE' then
    -- Kolom yang tidak boleh berubah.
    if new.id is distinct from old.id
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at
       or new.transfer_id is distinct from old.transfer_id then
      raise exception 'Kolom id, created_by, created_at, dan transfer_id tidak boleh diubah'
        using errcode = 'P0001';
    end if;

    if old.deleted_at is not null then
      raise exception 'Transaksi yang sudah dihapus tidak bisa diubah'
        using errcode = 'P0001';
    end if;

    -- Kaki transfer hanya boleh diubah lewat RPC hapus_transfer.
    if old.transfer_id is not null and not public._mode_transfer() then
      raise exception 'Transaksi transfer tidak bisa diubah langsung. Hapus transfernya lalu buat ulang.'
        using errcode = 'P0001';
    end if;

    new.updated_at := now();
  end if;

  if tg_op = 'INSERT' then
    if auth.uid() is not null then
      new.created_by := auth.uid();
    end if;
    new.created_at := now();
    new.updated_at := now();
    new.deleted_at := null;

    if new.transfer_id is not null and not public._mode_transfer() then
      raise exception 'Transaksi transfer hanya bisa dibuat lewat fitur transfer'
        using errcode = 'P0001';
    end if;
  end if;

  select * into v_kategori from public.kategori where id = new.kategori_id;
  if not found then
    raise exception 'Kategori tidak ditemukan' using errcode = 'P0001';
  end if;

  if v_kategori.jenis <> new.jenis then
    raise exception 'Jenis transaksi (%) tidak cocok dengan jenis kategori "%" (%)',
      new.jenis, v_kategori.nama, v_kategori.jenis
      using errcode = 'P0001';
  end if;

  if v_kategori.sistem and new.transfer_id is null then
    raise exception 'Kategori "%" khusus untuk transfer antar pos kas', v_kategori.nama
      using errcode = 'P0001';
  end if;

  if new.transfer_id is not null and not v_kategori.sistem then
    raise exception 'Transaksi transfer harus memakai kategori transfer'
      using errcode = 'P0001';
  end if;

  -- Kategori/pos nonaktif tidak boleh dipakai untuk data baru, tapi transaksi lama
  -- yang sudah memakainya tetap boleh diedit kolom lainnya.
  if (tg_op = 'INSERT' or new.kategori_id is distinct from old.kategori_id)
     and not v_kategori.aktif then
    raise exception 'Kategori "%" sudah nonaktif', v_kategori.nama using errcode = 'P0001';
  end if;

  if tg_op = 'INSERT' or new.pos_kas_id is distinct from old.pos_kas_id then
    select aktif into v_pos_aktif from public.pos_kas where id = new.pos_kas_id;
    if not found then
      raise exception 'Pos kas tidak ditemukan' using errcode = 'P0001';
    end if;
    if not v_pos_aktif then
      raise exception 'Pos kas sudah nonaktif' using errcode = 'P0001';
    end if;
  end if;

  new.keterangan := btrim(coalesce(new.keterangan, ''));
  new.nama_donatur := nullif(btrim(new.nama_donatur), '');

  return new;
end;
$$;

create trigger transaksi_cek
  before insert or update on public.transaksi
  for each row execute function public.cek_transaksi();

-- -----------------------------------------------------------------------------
-- Kategori: jenis tidak boleh berubah kalau sudah dipakai; kategori sistem terkunci.
-- -----------------------------------------------------------------------------
create or replace function public.cek_kategori()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.sistem and current_user in ('authenticated', 'anon') then
      raise exception 'Kategori sistem tidak bisa dibuat dari aplikasi' using errcode = 'P0001';
    end if;
    return new;
  end if;

  if old.sistem and current_user in ('authenticated', 'anon') then
    raise exception 'Kategori sistem tidak bisa diubah' using errcode = 'P0001';
  end if;

  if new.sistem is distinct from old.sistem and current_user in ('authenticated', 'anon') then
    raise exception 'Status sistem kategori tidak bisa diubah' using errcode = 'P0001';
  end if;

  if new.jenis is distinct from old.jenis
     and exists (select 1 from public.transaksi where kategori_id = old.id) then
    raise exception 'Jenis kategori tidak bisa diubah karena sudah dipakai transaksi'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger kategori_cek
  before insert or update on public.kategori
  for each row execute function public.cek_kategori();

-- -----------------------------------------------------------------------------
-- pengaturan.updated_at
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger pengaturan_updated_at
  before update on public.pengaturan
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Profil otomatis saat admin membuat user di Supabase Auth.
-- Nama dan jabatan bisa diisi lewat "User Metadata":
--   {"nama_lengkap": "Ahmad", "jabatan": "Bendahara"}
-- -----------------------------------------------------------------------------
create or replace function public.buat_profil_pengguna()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nama_lengkap, jabatan)
  values (
    new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'nama_lengkap'), ''),
                  split_part(coalesce(new.email, ''), '@', 1)), 100),
    left(nullif(btrim(new.raw_user_meta_data ->> 'jabatan'), ''), 100)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.buat_profil_pengguna();
