-- =============================================================================
-- Skema dasar Kas Masjid
-- Tabel: pos_kas, kategori, profiles, transaksi, pengaturan
-- =============================================================================

create type public.jenis_transaksi as enum ('masuk', 'keluar');

-- Tanggal "hari ini" menurut zona waktu masjid (WIB).
create or replace function public.hari_ini()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Jakarta')::date;
$$;

-- -----------------------------------------------------------------------------
-- pos_kas
-- -----------------------------------------------------------------------------
create table public.pos_kas (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null check (char_length(btrim(nama)) between 1 and 100),
  deskripsi   text check (deskripsi is null or char_length(deskripsi) <= 500),
  saldo_awal  numeric(15, 2) not null default 0 check (saldo_awal >= 0),
  aktif       boolean not null default true,
  created_at  timestamptz not null default now()
);

create unique index pos_kas_nama_unik on public.pos_kas (lower(btrim(nama)));

comment on table public.pos_kas is 'Pos kas dengan saldo terpisah (Kas Umum, Kas TPA, dst).';

-- -----------------------------------------------------------------------------
-- kategori
-- -----------------------------------------------------------------------------
create table public.kategori (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null check (char_length(btrim(nama)) between 1 and 100),
  jenis       public.jenis_transaksi not null,
  aktif       boolean not null default true,
  -- Kategori sistem (Transfer Masuk/Keluar) hanya dipakai oleh RPC transfer
  -- dan tidak bisa diubah lewat aplikasi.
  sistem      boolean not null default false,
  created_at  timestamptz not null default now()
);

create unique index kategori_nama_unik on public.kategori (jenis, lower(btrim(nama)));

-- -----------------------------------------------------------------------------
-- profiles
-- -----------------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  nama_lengkap  text not null default '' check (char_length(nama_lengkap) <= 100),
  jabatan       text check (jabatan is null or char_length(jabatan) <= 100),
  created_at    timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- transaksi
-- -----------------------------------------------------------------------------
create table public.transaksi (
  id            uuid primary key default gen_random_uuid(),
  pos_kas_id    uuid not null references public.pos_kas (id) on delete restrict,
  kategori_id   uuid not null references public.kategori (id) on delete restrict,
  jenis         public.jenis_transaksi not null,
  tanggal       date not null default public.hari_ini(),
  nominal       numeric(15, 2) not null check (nominal > 0),
  keterangan    text not null default '' check (char_length(keterangan) <= 500),
  nama_donatur  text check (nama_donatur is null or char_length(nama_donatur) <= 100),
  bukti_path    text,
  transfer_id   uuid,
  -- Pengurus yang keluar sebaiknya di-ban, bukan dihapus, supaya jejaknya tetap ada.
  created_by    uuid not null default auth.uid() references auth.users (id) on delete restrict,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz,

  -- Path bukti: {pos_kas_id}/{tahun}/{bulan}/{transaksi_id}.{ext}
  constraint transaksi_bukti_path_format check (
    bukti_path is null
    or (
      bukti_path ~ '^[0-9a-f-]{36}/[0-9]{4}/(0[1-9]|1[0-2])/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$'
      and position(id::text || '.' in bukti_path) > 0
    )
  )
);

create index transaksi_tanggal_idx      on public.transaksi (tanggal);
create index transaksi_pos_kas_id_idx   on public.transaksi (pos_kas_id);
create index transaksi_kategori_id_idx  on public.transaksi (kategori_id);
create index transaksi_transfer_id_idx  on public.transaksi (transfer_id) where transfer_id is not null;
create index transaksi_created_by_idx   on public.transaksi (created_by);

comment on column public.transaksi.deleted_at is 'Soft delete. Baris dengan deleted_at terisi diabaikan di semua perhitungan.';
comment on column public.transaksi.transfer_id is 'Menghubungkan dua kaki transaksi transfer antar pos kas.';

-- -----------------------------------------------------------------------------
-- pengaturan (satu baris): identitas masjid untuk kop laporan
-- Nilai kosong -> aplikasi memakai env var sebagai fallback.
-- -----------------------------------------------------------------------------
create table public.pengaturan (
  id              uuid primary key default gen_random_uuid(),
  satu_baris      boolean not null default true unique check (satu_baris),
  nama_masjid     text not null default '' check (char_length(nama_masjid) <= 150),
  alamat          text not null default '' check (char_length(alamat) <= 300),
  logo_path       text check (logo_path is null or char_length(logo_path) <= 300),
  nama_ketua      text not null default '' check (char_length(nama_ketua) <= 100),
  nama_bendahara  text not null default '' check (char_length(nama_bendahara) <= 100),
  updated_at      timestamptz not null default now()
);

insert into public.pengaturan default values;
