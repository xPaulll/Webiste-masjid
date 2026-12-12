-- =============================================================================
-- Storage
-- - bukti-nota : PRIVATE. Hanya pengurus (authenticated) yang bisa upload,
--                baca (signed URL), ganti, dan hapus.
-- - aset-publik: PUBLIC read (logo masjid). Hanya pengurus yang bisa menulis.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bukti-nota', 'bukti-nota', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'aset-publik', 'aset-publik', true, 1048576,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- -----------------------------------------------------------------------------
-- bukti-nota: path wajib {pos_kas_id}/{tahun}/{bulan}/{transaksi_id}.{ext}
-- -----------------------------------------------------------------------------
create policy "pengurus baca bukti nota" on storage.objects
  for select to authenticated
  using (bucket_id = 'bukti-nota');

create policy "pengurus upload bukti nota" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'bukti-nota'
    and name ~ '^[0-9a-f-]{36}/[0-9]{4}/(0[1-9]|1[0-2])/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$'
  );

create policy "pengurus ganti bukti nota" on storage.objects
  for update to authenticated
  using (bucket_id = 'bukti-nota')
  with check (
    bucket_id = 'bukti-nota'
    and name ~ '^[0-9a-f-]{36}/[0-9]{4}/(0[1-9]|1[0-2])/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$'
  );

create policy "pengurus hapus bukti nota" on storage.objects
  for delete to authenticated
  using (bucket_id = 'bukti-nota');

-- -----------------------------------------------------------------------------
-- aset-publik: dibaca lewat public URL (tidak perlu policy select),
-- ditulis hanya oleh pengurus, dengan folder logo/.
-- Policy select dibutuhkan Storage API untuk operasi ganti/hapus.
-- -----------------------------------------------------------------------------
create policy "pengurus baca aset publik" on storage.objects
  for select to authenticated
  using (bucket_id = 'aset-publik');

create policy "pengurus upload aset publik" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'aset-publik' and name ~ '^logo/[0-9a-zA-Z_-]+\.(jpg|png|webp)$');

create policy "pengurus ganti aset publik" on storage.objects
  for update to authenticated
  using (bucket_id = 'aset-publik')
  with check (bucket_id = 'aset-publik' and name ~ '^logo/[0-9a-zA-Z_-]+\.(jpg|png|webp)$');

create policy "pengurus hapus aset publik" on storage.objects
  for delete to authenticated
  using (bucket_id = 'aset-publik');
