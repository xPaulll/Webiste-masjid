-- =============================================================================
-- Row Level Security + hak akses (GRANT/REVOKE).
--
-- Prinsip:
-- - RLS aktif di SEMUA tabel.
-- - anon tidak punya hak apa pun atas tabel/view selain pengaturan (identitas
--   masjid yang memang tampil publik). Data publik hanya lewat RPC publik_*.
-- - authenticated (pengurus): select/insert/update. Tidak ada DELETE di
--   transaksi (soft delete lewat update deleted_at).
-- - audit_log: hanya bisa dibaca pengurus, tidak bisa diubah siapa pun.
-- =============================================================================

-- Objek baru yang dibuat migration berikutnya tidak otomatis terbuka untuk anon.
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke execute on functions from public, anon;

-- -----------------------------------------------------------------------------
-- Aktifkan RLS
-- -----------------------------------------------------------------------------
alter table public.pos_kas    enable row level security;
alter table public.kategori   enable row level security;
alter table public.profiles   enable row level security;
alter table public.transaksi  enable row level security;
alter table public.audit_log  enable row level security;
alter table public.pengaturan enable row level security;

-- -----------------------------------------------------------------------------
-- Bersihkan grant bawaan, lalu beri yang diperlukan saja.
-- -----------------------------------------------------------------------------
revoke all on table
  public.pos_kas, public.kategori, public.profiles, public.transaksi,
  public.audit_log, public.pengaturan, public.v_saldo_pos
from anon, authenticated, public;

grant select, insert, update on table public.pos_kas   to authenticated;
grant select, insert, update on table public.kategori  to authenticated;
grant select, insert, update on table public.transaksi to authenticated;
grant select, update         on table public.profiles  to authenticated;
grant select                 on table public.audit_log to authenticated;
grant select, update         on table public.pengaturan to authenticated;
grant select                 on table public.pengaturan to anon;
grant select                 on table public.v_saldo_pos to authenticated;

-- -----------------------------------------------------------------------------
-- Policy: pos_kas
-- -----------------------------------------------------------------------------
create policy "pengurus baca pos kas" on public.pos_kas
  for select to authenticated using (true);
create policy "pengurus tambah pos kas" on public.pos_kas
  for insert to authenticated with check (true);
create policy "pengurus ubah pos kas" on public.pos_kas
  for update to authenticated using (true) with check (true);

-- -----------------------------------------------------------------------------
-- Policy: kategori (kategori sistem dikunci juga oleh trigger)
-- -----------------------------------------------------------------------------
create policy "pengurus baca kategori" on public.kategori
  for select to authenticated using (true);
create policy "pengurus tambah kategori" on public.kategori
  for insert to authenticated with check (not sistem);
create policy "pengurus ubah kategori" on public.kategori
  for update to authenticated using (not sistem) with check (not sistem);

-- -----------------------------------------------------------------------------
-- Policy: transaksi
-- -----------------------------------------------------------------------------
create policy "pengurus baca transaksi" on public.transaksi
  for select to authenticated using (true);
create policy "pengurus tambah transaksi" on public.transaksi
  for insert to authenticated with check (created_by = (select auth.uid()));
create policy "pengurus ubah transaksi aktif" on public.transaksi
  for update to authenticated using (deleted_at is null) with check (true);
-- Tidak ada policy DELETE dan tidak ada GRANT DELETE: hapus = soft delete.

-- -----------------------------------------------------------------------------
-- Policy: profiles
-- -----------------------------------------------------------------------------
create policy "pengurus baca profil" on public.profiles
  for select to authenticated using (true);
create policy "pengurus ubah profil sendiri" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Policy: audit_log (insert hanya lewat trigger SECURITY DEFINER)
-- -----------------------------------------------------------------------------
create policy "pengurus baca audit" on public.audit_log
  for select to authenticated using (true);

-- -----------------------------------------------------------------------------
-- Policy: pengaturan (identitas masjid publik, hanya pengurus yang mengubah)
-- -----------------------------------------------------------------------------
create policy "semua baca pengaturan" on public.pengaturan
  for select to anon, authenticated using (true);
create policy "pengurus ubah pengaturan" on public.pengaturan
  for update to authenticated using (true) with check (true);

-- -----------------------------------------------------------------------------
-- Hak eksekusi fungsi
-- -----------------------------------------------------------------------------
revoke execute on all functions in schema public from public, anon, authenticated;

-- Dipakai di default kolom/trigger saat pengurus menulis data.
grant execute on function public.hari_ini()       to anon, authenticated;
grant execute on function public._mode_transfer() to authenticated;

-- RPC pengurus
grant execute on function public.buat_transfer(uuid, uuid, numeric, date, text) to authenticated;
grant execute on function public.hapus_transfer(uuid)                          to authenticated;
grant execute on function public.ringkasan_per_kategori(date, date, uuid)      to authenticated;

-- RPC publik (kolom aman saja)
grant execute on function public.publik_saldo_pos()                                   to anon, authenticated;
grant execute on function public.publik_ringkasan_bulanan(int, uuid)                  to anon, authenticated;
grant execute on function public.publik_transaksi(date, date, uuid, int, boolean)    to anon, authenticated;
grant execute on function public.publik_ringkasan_periode(date, date, uuid)          to anon, authenticated;
grant execute on function public.publik_pengaturan()                                  to anon, authenticated;
