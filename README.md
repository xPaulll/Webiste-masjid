# Dashboard Kas Masjid

Aplikasi pencatatan kas masjid. Pengurus mencatat pemasukan/pengeluaran, memindahkan dana antar pos kas, menyimpan foto nota, dan mengunduh laporan PDF/Excel. Jamaah bisa melihat ringkasan dan laporan bulanan tanpa login.

**Teknologi:** Next.js 16 (App Router, TypeScript strict) · Tailwind CSS 4 · shadcn/ui · Supabase (Postgres, Auth, Storage) · `@supabase/ssr` · react-hook-form + zod · Recharts · `@react-pdf/renderer` · exceljs · date-fns (WIB / Asia/Jakarta) · Vercel.

## Fitur

| Halaman | Untuk | Isi |
| --- | --- | --- |
| `/` | Publik | Total saldo, saldo per pos kas, grafik 12 bulan, 10 transaksi terbaru |
| `/laporan` | Publik | Laporan per bulan & pos kas + unduh PDF |
| `/login` | Pengurus | Masuk dengan email & kata sandi |
| `/dashboard` | Pengurus | Ringkasan bulan ini, grafik, pemakaian per kategori |
| `/dashboard/transaksi` | Pengurus | Daftar + filter, pencarian, ubah, hapus (soft delete), lihat nota |
| `/dashboard/transaksi/baru` | Pengurus | Form cepat untuk HP, input Rupiah, foto nota dari kamera |
| `/dashboard/transfer` | Pengurus | Pindah dana antar pos kas (atomik) |
| `/dashboard/pos-kas`, `/dashboard/kategori` | Pengurus | Kelola master data |
| `/dashboard/laporan` | Pengurus | Laporan bulanan/rentang tanggal → PDF & Excel |
| `/dashboard/audit` | Pengurus | Riwayat perubahan (tidak bisa diubah/dihapus) |
| `/dashboard/pengaturan` | Pengurus | Nama, alamat, logo masjid, nama Ketua DKM & Bendahara, profil |

### Keamanan singkat

- Semua tabel memakai **RLS**. Pengunjung anonim **tidak punya akses ke tabel apa pun**; data publik hanya lewat fungsi `publik_*` yang mengembalikan kolom aman (tanggal, pos kas, kategori, jenis, nominal, keterangan). Nama donatur, bukti nota, dan pencatat tidak pernah keluar ke publik.
- Hapus transaksi = soft delete (`deleted_at`). Setiap perubahan dicatat otomatis oleh trigger ke `audit_log` yang append-only.
- Bucket `bukti-nota` privat; nota dibuka dengan signed URL 1 jam.
- **Service role key tidak dipakai sama sekali.** Aplikasi hanya butuh URL + anon key.
- `/dashboard/*` dijaga di `src/proxy.ts` (middleware Next.js 16) dan dicek ulang di server (`getClaims()`).

---

## 1. Setup Supabase

### 1.1 Buat project

1. Buka <https://supabase.com/dashboard> → **New project**. Pilih region terdekat (mis. Singapore), simpan **database password**.
2. Setelah jadi, buka **Project Settings → API** dan catat **Project URL** dan **anon / publishable key**.

### 1.2 Hubungkan Supabase CLI & push migrasi

Skema database hanya dikelola lewat migrasi di `supabase/migrations/` (jangan ubah tabel manual di dashboard).

```powershell
npm install
npx supabase login
npx supabase link --project-ref <PROJECT_REF>
npm run db:push
```

`<PROJECT_REF>` adalah bagian ID di URL project (`https://<PROJECT_REF>.supabase.co`). `npm run db:push` menjalankan `supabase db push --remote` dan membuat semua tabel, view, fungsi, trigger, RLS, kategori bawaan, 4 pos kas awal, serta **kedua bucket Storage**:

- `bukti-nota` — privat, maks 5 MB, JPG/PNG/WEBP/PDF
- `aset-publik` — publik, untuk logo masjid (maks 1 MB)

Cek dulu tanpa mengubah apa pun dengan `npx supabase db push --remote --dry-run`. Setelah skema berubah, perbarui tipe TypeScript dengan `npm run db:types`.

### 1.3 Matikan pendaftaran publik (WAJIB)

Supabase → **Authentication → Sign In / Providers** → matikan **Allow new users to sign up** → Save.

> Kalau ini tidak dimatikan, siapa pun bisa mendaftar dan mendapat akses pengurus. `npm run uji:keamanan` akan gagal sampai setting ini dimatikan.

Sekalian di **Authentication → Providers → Email**, biarkan Email aktif.

## 2. Membuat akun pengurus

Akun hanya dibuat oleh admin, tidak ada halaman daftar.

1. Supabase → **Authentication → Users → Add user → Create new user**.
2. Isi email & kata sandi (min. 8 karakter), centang **Auto Confirm User**.
3. (Opsional) Di **User Metadata** isi nama & jabatan supaya langsung tampil di aplikasi:
   ```json
   { "nama_lengkap": "Ahmad Fauzi", "jabatan": "Bendahara" }
   ```
   Profil otomatis dibuat oleh trigger. Nama juga bisa diubah sendiri di `/dashboard/pengaturan`.

Semua pengurus punya hak yang sama. Untuk mencabut akses, gunakan **Ban user** (bukan hapus) — akun yang pernah mencatat transaksi tidak bisa dihapus karena tercatat sebagai pembuat transaksi.

### Ganti & reset kata sandi

- Pengurus yang sedang login bisa mengganti kata sandi sendiri di `/dashboard/pengaturan`.
- **Lupa kata sandi:** admin membuka user di **Authentication → Users** → **Send password recovery**. Agar tautan di email berfungsi, ubah sekali saja template di **Authentication → Emails → Reset Password**, ganti link-nya menjadi:
  ```html
  <a href="{{ .SiteURL }}/auth/konfirmasi?token_hash={{ .TokenHash }}&type=recovery">Buat kata sandi baru</a>
  ```
  Tautan memverifikasi token di server lalu membuka `/dashboard/pengaturan` untuk membuat kata sandi baru. Pastikan **Site URL** sudah benar (lihat bagian Deploy).

## 3. Menjalankan di komputer

1. Salin `.env.example` menjadi `.env.local`, lalu isi:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   NEXT_PUBLIC_NAMA_MASJID=Masjid Al-Ikhlas
   NEXT_PUBLIC_ALAMAT_MASJID=Jl. Contoh No. 1, Kota
   KOORDINAT_MASJID=-6.872075,107.546511
   TAUTAN_PETA_MASJID=https://maps.app.goo.gl/D8sukdkqrD1P2j6A7
   ```
   Nama & alamat hanya cadangan; yang utama diatur di `/dashboard/pengaturan`.
   `KOORDINAT_MASJID` menghitung jadwal salat, `TAUTAN_PETA_MASJID` dipakai tombol "Petunjuk arah".
2. Jalankan:
   ```powershell
   npm run dev
   ```
   Buka <http://localhost:3000>, masuk lewat <http://localhost:3000/login>.

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run build` | Build produksi |
| `npm run uji:keamanan` | Uji akses anonim ke Supabase + redirect `/dashboard` (server harus jalan) |
| `npm run db:push` / `npm run db:types` | Push migrasi / generate tipe |

## 4. Deploy ke Vercel

1. Push repo ke GitHub, lalu di Vercel → **Add New → Project → Import** repo tersebut (framework terdeteksi Next.js).
2. **Environment Variables** (Production & Preview): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_NAMA_MASJID`, `NEXT_PUBLIC_ALAMAT_MASJID`, `KOORDINAT_MASJID`, `TAUTAN_PETA_MASJID`.
   **Jangan** menambahkan `SUPABASE_SERVICE_ROLE_KEY` — aplikasi tidak membutuhkannya.
3. Deploy. Setelah dapat domain (mis. `https://kas-masjid.vercel.app`), buka Supabase → **Authentication → URL Configuration**:
   - **Site URL**: `https://kas-masjid.vercel.app`
   - **Redirect URLs**: `https://kas-masjid.vercel.app/**` (tambahkan juga `http://localhost:3000/**` untuk pengembangan)
4. Uji: buka `/`, login, catat transaksi, unduh PDF. Jalankan uji keamanan terhadap domain produksi:
   ```powershell
   $env:UJI_BASE_URL = "https://kas-masjid.vercel.app"; npm run uji:keamanan
   ```

## 5. Backup data

- **Otomatis:** paket Supabase berbayar (Pro ke atas) punya backup harian di **Database → Backups**. Paket gratis tidak punya backup yang bisa diunduh, jadi lakukan backup manual rutin (mis. tiap awal bulan).
- **Manual (database):**
  ```powershell
  npx supabase db dump --remote -f backup/skema.sql
  npx supabase db dump --remote --data-only -f backup/data.sql
  ```
  Perintah akan meminta database password project. Simpan folder `backup/` di tempat aman (jangan di-commit — sudah ada di `.gitignore`). Laporan Excel per tahun dari `/dashboard/laporan` juga bisa jadi arsip yang mudah dibaca.
- **Nota (Storage):** Supabase → **Storage → bukti-nota** → unduh folder yang diperlukan. Struktur path: `{pos_kas_id}/{tahun}/{bulan}/{transaksi_id}.{ext}`.
- **Pulihkan:** project baru → `npm run db:push` (skema) → jalankan `backup/data.sql` di SQL Editor.

---

## Struktur singkat

```
supabase/migrations/     skema, seed, trigger, audit, view, RPC, RLS, storage
src/proxy.ts             proteksi /dashboard/* (middleware)
src/lib/supabase/        client server (cookie), client publik (anon), client browser
src/lib/data/            query baca (dashboard & publik)
src/lib/laporan/         data laporan, PDF (@react-pdf), Excel (exceljs), route helper
src/app/(publik)/        halaman jamaah: / dan /laporan (+ /laporan/pdf)
src/app/dashboard/       halaman pengurus + Server Actions (validasi zod di server)
scripts/uji-keamanan.ts  bukti keamanan akses anonim
```
