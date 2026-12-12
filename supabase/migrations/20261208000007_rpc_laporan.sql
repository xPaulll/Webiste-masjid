-- =============================================================================
-- RPC data publik + ringkasan.
--
-- Fungsi publik_* bersifat SECURITY DEFINER dan HANYA mengembalikan kolom aman:
-- tanggal, pos kas, kategori, jenis, nominal, keterangan.
-- Tidak ada nama_donatur, bukti_path, created_by.
--
-- Aturan transfer: untuk tampilan "semua pos", transaksi transfer tidak ikut
-- dihitung sebagai pemasukan/pengeluaran (saling meniadakan). Untuk tampilan
-- satu pos, transfer ikut dihitung karena memang mengubah saldo pos tersebut.
-- =============================================================================

-- Saldo per pos kas (dipakai halaman publik dan dashboard).
create or replace function public.publik_saldo_pos()
returns table (
  id     uuid,
  nama   text,
  aktif  boolean,
  saldo  numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    p.nama,
    p.aktif,
    (
      p.saldo_awal
      + coalesce(sum(t.nominal) filter (where t.jenis = 'masuk'), 0)
      - coalesce(sum(t.nominal) filter (where t.jenis = 'keluar'), 0)
    )::numeric(15, 2) as saldo
  from public.pos_kas p
  left join public.transaksi t
    on t.pos_kas_id = p.id
   and t.deleted_at is null
  group by p.id
  order by p.created_at, p.nama;
$$;

-- Total masuk/keluar per bulan untuk N bulan terakhir (termasuk bulan berjalan, WIB).
create or replace function public.publik_ringkasan_bulanan(
  p_jumlah_bulan  int default 12,
  p_pos_kas_id    uuid default null
)
returns table (
  bulan         date,
  total_masuk   numeric,
  total_keluar  numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  with rentang as (
    select generate_series(
      date_trunc('month', public.hari_ini()) - make_interval(months => least(greatest(coalesce(p_jumlah_bulan, 12), 1), 36) - 1),
      date_trunc('month', public.hari_ini()),
      interval '1 month'
    )::date as bulan
  )
  select
    r.bulan,
    coalesce(sum(t.nominal) filter (where t.jenis = 'masuk'), 0)::numeric(15, 2),
    coalesce(sum(t.nominal) filter (where t.jenis = 'keluar'), 0)::numeric(15, 2)
  from rentang r
  left join public.transaksi t
    on date_trunc('month', t.tanggal)::date = r.bulan
   and t.deleted_at is null
   and (
     (p_pos_kas_id is null and t.transfer_id is null)
     or t.pos_kas_id = p_pos_kas_id
   )
  group by r.bulan
  order by r.bulan;
$$;

-- Rincian transaksi versi publik.
create or replace function public.publik_transaksi(
  p_dari        date default null,
  p_sampai      date default null,
  p_pos_kas_id  uuid default null,
  p_batas       int default 1000,
  p_urut_naik   boolean default false
)
returns table (
  tanggal     date,
  pos_kas     text,
  kategori    text,
  jenis       public.jenis_transaksi,
  nominal     numeric,
  keterangan  text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    t.tanggal,
    p.nama,
    k.nama,
    t.jenis,
    t.nominal,
    t.keterangan
  from public.transaksi t
  join public.pos_kas p on p.id = t.pos_kas_id
  join public.kategori k on k.id = t.kategori_id
  where t.deleted_at is null
    and (p_dari is null or t.tanggal >= p_dari)
    and (p_sampai is null or t.tanggal <= p_sampai)
    and (
      (p_pos_kas_id is null and t.transfer_id is null)
      or t.pos_kas_id = p_pos_kas_id
    )
  order by
    case when p_urut_naik then t.tanggal end asc,
    case when p_urut_naik then t.created_at end asc,
    case when not p_urut_naik then t.tanggal end desc,
    case when not p_urut_naik then t.created_at end desc
  limit least(greatest(coalesce(p_batas, 1000), 1), 5000);
$$;

-- Saldo awal periode, total masuk/keluar dalam periode, dan saldo akhir.
create or replace function public.publik_ringkasan_periode(
  p_dari        date,
  p_sampai      date,
  p_pos_kas_id  uuid default null
)
returns table (
  saldo_awal    numeric,
  total_masuk   numeric,
  total_keluar  numeric,
  saldo_akhir   numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  with pos as (
    select id, saldo_awal
    from public.pos_kas
    where p_pos_kas_id is null or id = p_pos_kas_id
  ),
  trx as (
    select t.jenis, t.nominal, t.tanggal, t.transfer_id
    from public.transaksi t
    join pos on pos.id = t.pos_kas_id
    where t.deleted_at is null
      and t.tanggal <= p_sampai
  ),
  hitung as (
    select
      (select coalesce(sum(saldo_awal), 0) from pos)
        + coalesce(sum(nominal) filter (where jenis = 'masuk'  and tanggal < p_dari), 0)
        - coalesce(sum(nominal) filter (where jenis = 'keluar' and tanggal < p_dari), 0)
        as saldo_awal,
      -- Untuk "semua pos", transfer tidak dihitung sebagai pemasukan/pengeluaran.
      coalesce(sum(nominal) filter (
        where jenis = 'masuk' and tanggal >= p_dari
          and (p_pos_kas_id is not null or transfer_id is null)
      ), 0) as total_masuk,
      coalesce(sum(nominal) filter (
        where jenis = 'keluar' and tanggal >= p_dari
          and (p_pos_kas_id is not null or transfer_id is null)
      ), 0) as total_keluar
    from trx
  )
  select
    saldo_awal::numeric(15, 2),
    total_masuk::numeric(15, 2),
    total_keluar::numeric(15, 2),
    (saldo_awal + total_masuk - total_keluar)::numeric(15, 2)
  from hitung;
$$;

-- Identitas masjid untuk kop laporan dan halaman publik.
create or replace function public.publik_pengaturan()
returns table (
  nama_masjid     text,
  alamat          text,
  logo_path       text,
  nama_ketua      text,
  nama_bendahara  text
)
language sql
stable
security definer
set search_path = ''
as $$
  select nama_masjid, alamat, logo_path, nama_ketua, nama_bendahara
  from public.pengaturan
  limit 1;
$$;

-- -----------------------------------------------------------------------------
-- Khusus pengurus: breakdown per kategori (tanpa transfer). SECURITY INVOKER.
-- -----------------------------------------------------------------------------
create or replace function public.ringkasan_per_kategori(
  p_dari        date,
  p_sampai      date,
  p_pos_kas_id  uuid default null
)
returns table (
  kategori_id  uuid,
  nama         text,
  jenis        public.jenis_transaksi,
  total        numeric,
  jumlah       bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    k.id,
    k.nama,
    k.jenis,
    sum(t.nominal)::numeric(15, 2),
    count(*)
  from public.transaksi t
  join public.kategori k on k.id = t.kategori_id
  where t.deleted_at is null
    and t.transfer_id is null
    and t.tanggal between p_dari and p_sampai
    and (p_pos_kas_id is null or t.pos_kas_id = p_pos_kas_id)
  group by k.id, k.nama, k.jenis
  order by k.jenis, sum(t.nominal) desc;
$$;
