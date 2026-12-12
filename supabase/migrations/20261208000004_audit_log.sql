-- =============================================================================
-- Audit log: append-only, diisi otomatis oleh trigger.
-- =============================================================================

create type public.aksi_audit as enum ('insert', 'update', 'delete');

create table public.audit_log (
  id          uuid primary key default gen_random_uuid(),
  tabel       text not null,
  record_id   uuid not null,
  aksi        public.aksi_audit not null,
  data_lama   jsonb,
  data_baru   jsonb,
  user_id     uuid,
  created_at  timestamptz not null default now()
);

create index audit_log_created_at_idx on public.audit_log (created_at desc);
create index audit_log_record_idx on public.audit_log (tabel, record_id);
create index audit_log_user_id_idx on public.audit_log (user_id);

comment on table public.audit_log is
  'Riwayat perubahan data. Soft delete transaksi dicatat sebagai aksi delete.';

-- -----------------------------------------------------------------------------
-- Fungsi pencatat. SECURITY DEFINER supaya bisa menulis ke audit_log walaupun
-- role authenticated tidak punya hak insert ke tabel itu.
-- -----------------------------------------------------------------------------
create or replace function public.catat_audit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_aksi public.aksi_audit;
  v_lama jsonb;
  v_baru jsonb;
  v_id uuid;
begin
  if tg_op = 'INSERT' then
    v_aksi := 'insert';
    v_baru := to_jsonb(new);
    v_id := new.id;
  elsif tg_op = 'UPDATE' then
    v_lama := to_jsonb(old);
    v_baru := to_jsonb(new);
    v_id := new.id;
    if v_lama = v_baru then
      return new;
    end if;
    -- Soft delete dicatat sebagai delete.
    if (v_lama ? 'deleted_at')
       and v_lama ->> 'deleted_at' is null
       and v_baru ->> 'deleted_at' is not null then
      v_aksi := 'delete';
    else
      v_aksi := 'update';
    end if;
  else
    v_aksi := 'delete';
    v_lama := to_jsonb(old);
    v_id := old.id;
  end if;

  insert into public.audit_log (tabel, record_id, aksi, data_lama, data_baru, user_id)
  values (tg_table_name, v_id, v_aksi, v_lama, v_baru, auth.uid());

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger transaksi_audit
  after insert or update or delete on public.transaksi
  for each row execute function public.catat_audit();

create trigger pos_kas_audit
  after insert or update or delete on public.pos_kas
  for each row execute function public.catat_audit();

create trigger kategori_audit
  after insert or update or delete on public.kategori
  for each row execute function public.catat_audit();

create trigger pengaturan_audit
  after update on public.pengaturan
  for each row execute function public.catat_audit();

-- -----------------------------------------------------------------------------
-- Kunci audit_log: tidak ada yang bisa mengubah atau menghapus isinya,
-- termasuk role pemilik tabel (kecuali superuser yang mematikan trigger).
-- -----------------------------------------------------------------------------
create or replace function public.tolak_ubah_audit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_log bersifat append-only dan tidak bisa diubah atau dihapus'
    using errcode = '42501';
end;
$$;

create trigger audit_log_tolak_ubah
  before update or delete on public.audit_log
  for each row execute function public.tolak_ubah_audit();

create trigger audit_log_tolak_truncate
  before truncate on public.audit_log
  for each statement execute function public.tolak_ubah_audit();
