-- Konten publik yang dapat diedit, imam harian, dan pencatatan kurban.

alter table public.pengaturan
  add column sambutan_judul text not null default 'Transparansi kas masjid' check (char_length(sambutan_judul) <= 150),
  add column sambutan_deskripsi text not null default 'Infak yang Anda titipkan kami catat di sini. Anda bisa memeriksa saldo, pemasukan, dan pengeluaran masjid kapan saja, tanpa perlu akun.' check (char_length(sambutan_deskripsi) <= 600),
  add column pencatatan_judul text not null default 'Bendahara mencatat, jamaah bisa memeriksa' check (char_length(pencatatan_judul) <= 150),
  add column pencatatan_deskripsi text not null default 'Bendahara mencatat uang masuk dan keluar lewat aplikasi ini. Begitu satu transaksi tersimpan, angka di halaman ini ikut berubah.' check (char_length(pencatatan_deskripsi) <= 600),
  add column prinsip_nota_judul text not null default 'Nota ikut disimpan' check (char_length(prinsip_nota_judul) <= 100),
  add column prinsip_nota_deskripsi text not null default 'Bendahara bisa melampirkan foto nota belanja ke transaksi, dan pengurus lain ikut memeriksanya.' check (char_length(prinsip_nota_deskripsi) <= 300),
  add column prinsip_audit_judul text not null default 'Riwayat tidak bisa dihapus' check (char_length(prinsip_audit_judul) <= 100),
  add column prinsip_audit_deskripsi text not null default 'Aplikasi mencatat siapa mengubah angka dan kapan. Pengurus sendiri tidak bisa menghapus catatan itu.' check (char_length(prinsip_audit_deskripsi) <= 300),
  add column prinsip_privasi_judul text not null default 'Nama donatur dijaga' check (char_length(prinsip_privasi_judul) <= 100),
  add column prinsip_privasi_deskripsi text not null default 'Halaman ini hanya menampilkan tanggal, kategori, dan nominal. Nama penyumbang tetap di buku bendahara.' check (char_length(prinsip_privasi_deskripsi) <= 300),
  add column prinsip_laporan_judul text not null default 'Laporan bisa diunduh' check (char_length(prinsip_laporan_judul) <= 100),
  add column prinsip_laporan_deskripsi text not null default 'Anda bisa mengunduh PDF laporan tiap bulan, lengkap dengan saldo awal dan saldo akhir.' check (char_length(prinsip_laporan_deskripsi) <= 300),
  add column koordinat text not null default '' check (char_length(koordinat) <= 60),
  add column tautan_peta text not null default '' check (char_length(tautan_peta) <= 500);

update public.pengaturan
set alamat = case when btrim(alamat) = '' then 'Jl. Terusan No. 41 RT 07/RW 03, Kelurahan Cimahi, Cimahi Tengah, Kota Cimahi, Jawa Barat' else alamat end,
    koordinat = case when btrim(koordinat) = '' then '-6.8721731,107.5466328' else koordinat end,
    tautan_peta = case when btrim(tautan_peta) = '' then 'https://www.google.com/maps/search/?api=1&query=Masjid+Besar+Al+Qolam%2C+Jl.+Terusan+No.+41%2C+Cimahi' else tautan_peta end;

create table public.jadwal_imam (
  tanggal date primary key,
  nama_imam text not null check (char_length(btrim(nama_imam)) between 1 and 100),
  catatan text not null default '' check (char_length(catatan) <= 300),
  updated_at timestamptz not null default now(),
  updated_by uuid not null default auth.uid() references auth.users(id) on delete restrict
);

alter table public.jadwal_imam enable row level security;
revoke all on table public.jadwal_imam from anon, authenticated, public;
grant select, insert, update on table public.jadwal_imam to authenticated;
create policy "pengurus baca jadwal imam" on public.jadwal_imam for select to authenticated using (true);
create policy "pengurus tambah jadwal imam" on public.jadwal_imam for insert to authenticated with check (updated_by = (select auth.uid()));
create policy "pengurus ubah jadwal imam" on public.jadwal_imam for update to authenticated using (true) with check (updated_by = (select auth.uid()));
create trigger jadwal_imam_audit after insert or update or delete on public.jadwal_imam
  for each row execute function public.catat_audit();

create or replace function public.publik_imam_hari_ini()
returns table (tanggal date, nama_imam text, catatan text)
language sql stable security definer set search_path = ''
as $$
  select i.tanggal, i.nama_imam, i.catatan
  from public.jadwal_imam i
  where i.tanggal = public.hari_ini()
  limit 1;
$$;
grant execute on function public.publik_imam_hari_ini() to anon, authenticated;

create table public.kurban_peserta (
  id uuid primary key default gen_random_uuid(),
  tahun integer not null default extract(year from public.hari_ini())::integer check (tahun between 2000 and 2200),
  nama text not null check (char_length(btrim(nama)) between 1 and 120),
  jenis_hewan text not null check (jenis_hewan in ('sapi', 'kambing', 'domba')),
  jumlah_bagian integer not null default 1 check (jumlah_bagian between 1 and 100),
  nominal_total numeric(15,2) not null default 0 check (nominal_total >= 0),
  sudah_dibayar numeric(15,2) not null default 0 check (sudah_dibayar >= 0 and sudah_dibayar <= nominal_total),
  catatan text not null default '' check (char_length(catatan) <= 300),
  aktif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict
);
create index kurban_peserta_tahun_aktif_idx on public.kurban_peserta (tahun, aktif);
alter table public.kurban_peserta enable row level security;
revoke all on table public.kurban_peserta from anon, authenticated, public;
grant select, insert, update on table public.kurban_peserta to authenticated;
create policy "pengurus baca peserta kurban" on public.kurban_peserta for select to authenticated using (true);
create policy "pengurus tambah peserta kurban" on public.kurban_peserta for insert to authenticated with check (created_by = (select auth.uid()));
create policy "pengurus ubah peserta kurban" on public.kurban_peserta for update to authenticated using (true) with check (true);
create trigger kurban_peserta_audit after insert or update or delete on public.kurban_peserta
  for each row execute function public.catat_audit();

create or replace function public.publik_ringkasan_kurban(p_tahun integer default null)
returns table (tahun integer, jumlah_peserta bigint, jumlah_bagian bigint, target_dana numeric, dana_terkumpul numeric)
language sql stable security definer set search_path = ''
as $$
  select
    coalesce(p_tahun, extract(year from public.hari_ini())::integer),
    count(*)::bigint,
    coalesce(sum(p.jumlah_bagian), 0)::bigint,
    coalesce(sum(p.nominal_total), 0)::numeric(15,2),
    coalesce(sum(p.sudah_dibayar), 0)::numeric(15,2)
  from public.kurban_peserta p
  where p.aktif
    and p.tahun = coalesce(p_tahun, extract(year from public.hari_ini())::integer);
$$;
grant execute on function public.publik_ringkasan_kurban(integer) to anon, authenticated;

-- RPC publik hanya mengembalikan konten yang aman untuk dibaca jamaah.
drop function public.publik_pengaturan();
create function public.publik_pengaturan()
returns table (
  nama_masjid text,
  alamat text,
  logo_path text,
  nama_ketua text,
  nama_bendahara text,
  sambutan_judul text,
  sambutan_deskripsi text,
  pencatatan_judul text,
  pencatatan_deskripsi text,
  prinsip_nota_judul text,
  prinsip_nota_deskripsi text,
  prinsip_audit_judul text,
  prinsip_audit_deskripsi text,
  prinsip_privasi_judul text,
  prinsip_privasi_deskripsi text,
  prinsip_laporan_judul text,
  prinsip_laporan_deskripsi text,
  koordinat text,
  tautan_peta text
)
language sql stable security definer set search_path = ''
as $$
  select nama_masjid, alamat, logo_path, nama_ketua, nama_bendahara,
         sambutan_judul, sambutan_deskripsi, pencatatan_judul, pencatatan_deskripsi,
         prinsip_nota_judul, prinsip_nota_deskripsi, prinsip_audit_judul, prinsip_audit_deskripsi,
         prinsip_privasi_judul, prinsip_privasi_deskripsi, prinsip_laporan_judul, prinsip_laporan_deskripsi,
         koordinat, tautan_peta
  from public.pengaturan
  limit 1;
$$;
grant execute on function public.publik_pengaturan() to anon, authenticated;
