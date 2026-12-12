-- =============================================================================
-- Seed kategori default + kategori sistem untuk transfer antar pos kas.
-- Ditaruh di migration (bukan seed.sql) supaya ikut ter-push ke project produksi.
-- =============================================================================

insert into public.kategori (nama, jenis) values
  ('Infaq Jumat', 'masuk'),
  ('Kotak Amal', 'masuk'),
  ('Donasi', 'masuk'),
  ('Zakat', 'masuk'),
  ('Wakaf', 'masuk'),
  ('Lainnya', 'masuk'),
  ('Listrik & Air', 'keluar'),
  ('Kebersihan', 'keluar'),
  ('Honor Imam/Marbot', 'keluar'),
  ('Kegiatan', 'keluar'),
  ('Perbaikan & Pembangunan', 'keluar'),
  ('Lainnya', 'keluar');

insert into public.kategori (nama, jenis, sistem) values
  ('Transfer Masuk', 'masuk', true),
  ('Transfer Keluar', 'keluar', true);

-- Pos kas awal. Saldo awal 0, bisa diubah dari dashboard.
insert into public.pos_kas (nama, deskripsi) values
  ('Kas Umum', 'Operasional harian masjid'),
  ('Kas TPA', 'Kegiatan Taman Pendidikan Al-Quran'),
  ('Kas Ramadhan', 'Kegiatan bulan Ramadhan'),
  ('Kas Pembangunan', 'Renovasi dan pembangunan masjid');
