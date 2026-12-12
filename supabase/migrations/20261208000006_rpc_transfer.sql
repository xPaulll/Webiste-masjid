-- =============================================================================
-- Transfer antar pos kas (atomik).
-- Satu transfer = 2 transaksi (keluar dari asal, masuk ke tujuan) dengan
-- transfer_id yang sama. SECURITY INVOKER: tetap tunduk pada RLS pemanggil.
-- =============================================================================

create or replace function public.buat_transfer(
  p_pos_asal    uuid,
  p_pos_tujuan  uuid,
  p_nominal     numeric,
  p_tanggal     date,
  p_keterangan  text default ''
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_transfer_id   uuid := gen_random_uuid();
  v_kat_keluar    uuid;
  v_kat_masuk     uuid;
  v_nama_asal     text;
  v_nama_tujuan   text;
  v_saldo_asal    numeric;
  v_keterangan    text := btrim(coalesce(p_keterangan, ''));
  v_jumlah_pos    int;
begin
  if auth.uid() is null then
    raise exception 'Harus login untuk membuat transfer' using errcode = '42501';
  end if;

  if p_pos_asal is null or p_pos_tujuan is null then
    raise exception 'Pos asal dan pos tujuan wajib diisi' using errcode = 'P0001';
  end if;

  if p_pos_asal = p_pos_tujuan then
    raise exception 'Pos asal dan pos tujuan tidak boleh sama' using errcode = 'P0001';
  end if;

  if p_nominal is null or p_nominal <= 0 then
    raise exception 'Nominal transfer harus lebih dari 0' using errcode = 'P0001';
  end if;

  if p_nominal <> round(p_nominal, 2) then
    raise exception 'Nominal maksimal 2 angka desimal' using errcode = 'P0001';
  end if;

  if p_tanggal is null then
    raise exception 'Tanggal transfer wajib diisi' using errcode = 'P0001';
  end if;

  if char_length(v_keterangan) > 400 then
    raise exception 'Keterangan maksimal 400 karakter' using errcode = 'P0001';
  end if;

  -- Kunci kedua pos (urut id supaya tidak deadlock) agar cek saldo konsisten.
  perform 1
    from public.pos_kas
   where id in (p_pos_asal, p_pos_tujuan)
     and aktif
   order by id
     for update;
  get diagnostics v_jumlah_pos = row_count;

  if v_jumlah_pos <> 2 then
    raise exception 'Pos kas tidak ditemukan atau sudah nonaktif' using errcode = 'P0001';
  end if;

  select nama into v_nama_asal from public.pos_kas where id = p_pos_asal;
  select nama into v_nama_tujuan from public.pos_kas where id = p_pos_tujuan;

  select p.saldo_awal
         + coalesce(sum(t.nominal) filter (where t.jenis = 'masuk'), 0)
         - coalesce(sum(t.nominal) filter (where t.jenis = 'keluar'), 0)
    into v_saldo_asal
    from public.pos_kas p
    left join public.transaksi t on t.pos_kas_id = p.id and t.deleted_at is null
   where p.id = p_pos_asal
   group by p.id;

  if v_saldo_asal < p_nominal then
    raise exception 'Saldo % tidak cukup untuk transfer ini', v_nama_asal using errcode = 'P0001';
  end if;

  select id into v_kat_keluar from public.kategori where sistem and jenis = 'keluar' limit 1;
  select id into v_kat_masuk  from public.kategori where sistem and jenis = 'masuk'  limit 1;

  if v_kat_keluar is null or v_kat_masuk is null then
    raise exception 'Kategori sistem transfer belum tersedia' using errcode = 'P0001';
  end if;

  perform set_config('kas.mode_transfer', 'on', true);

  insert into public.transaksi
    (pos_kas_id, kategori_id, jenis, tanggal, nominal, keterangan, transfer_id)
  values
    (p_pos_asal, v_kat_keluar, 'keluar', p_tanggal, p_nominal,
     btrim('Transfer ke ' || v_nama_tujuan || case when v_keterangan <> '' then ' - ' || v_keterangan else '' end),
     v_transfer_id),
    (p_pos_tujuan, v_kat_masuk, 'masuk', p_tanggal, p_nominal,
     btrim('Transfer dari ' || v_nama_asal || case when v_keterangan <> '' then ' - ' || v_keterangan else '' end),
     v_transfer_id);

  perform set_config('kas.mode_transfer', 'off', true);

  return v_transfer_id;
end;
$$;

-- Soft delete kedua kaki transfer sekaligus.
create or replace function public.hapus_transfer(p_transfer_id uuid)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_jumlah int;
begin
  if auth.uid() is null then
    raise exception 'Harus login untuk menghapus transfer' using errcode = '42501';
  end if;

  perform set_config('kas.mode_transfer', 'on', true);

  update public.transaksi
     set deleted_at = now()
   where transfer_id = p_transfer_id
     and deleted_at is null;
  get diagnostics v_jumlah = row_count;

  perform set_config('kas.mode_transfer', 'off', true);

  if v_jumlah = 0 then
    raise exception 'Transfer tidak ditemukan atau sudah dihapus' using errcode = 'P0001';
  end if;

  return v_jumlah;
end;
$$;
