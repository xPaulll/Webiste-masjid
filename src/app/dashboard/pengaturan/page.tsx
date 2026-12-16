import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getPengurus } from "@/lib/auth";
import { getIdentitasMasjid } from "@/lib/masjid";
import { createClient } from "@/lib/supabase/server";

import { FormIdentitas, FormKataSandi, FormLogo, FormProfil } from "./form-pengaturan";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function PengaturanPage({ searchParams }: PageProps<"/dashboard/pengaturan">) {
  const { sandi } = await searchParams;
  const pengurus = await getPengurus();
  const supabase = await createClient();
  const [{ data: pengaturan }, identitas] = await Promise.all([
    supabase.from("pengaturan").select("nama_masjid, alamat, nama_ketua, nama_bendahara, sambutan_judul, sambutan_deskripsi, pencatatan_judul, pencatatan_deskripsi, prinsip_nota_judul, prinsip_nota_deskripsi, prinsip_audit_judul, prinsip_audit_deskripsi, prinsip_privasi_judul, prinsip_privasi_deskripsi, prinsip_laporan_judul, prinsip_laporan_deskripsi, koordinat, tautan_peta").eq("satu_baris", true).single(),
    getIdentitasMasjid(),
  ]);

  return (
    <>
        <PageHeader judul="Pengaturan" deskripsi="Ubah identitas, teks halaman publik, dan lokasi masjid tanpa mengedit kode." />

      <div className="flex max-w-3xl flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Identitas masjid</CardTitle>
            <CardDescription>
              Kalau dikosongkan, nama dan alamat diambil dari variabel lingkungan (NEXT_PUBLIC_NAMA_MASJID,
              NEXT_PUBLIC_ALAMAT_MASJID).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <FormLogo logoUrl={identitas.logoUrl} nama={identitas.nama} />
            <FormIdentitas
              awal={{
                nama_masjid: pengaturan?.nama_masjid || identitas.nama,
                alamat: pengaturan?.alamat || identitas.alamat,
                nama_ketua: pengaturan?.nama_ketua ?? "",
                nama_bendahara: pengaturan?.nama_bendahara ?? "",
                sambutan_judul: pengaturan?.sambutan_judul ?? "Transparansi kas masjid",
                sambutan_deskripsi: pengaturan?.sambutan_deskripsi ?? "Infak yang Anda titipkan kami catat di sini. Anda bisa memeriksa saldo, pemasukan, dan pengeluaran masjid kapan saja, tanpa perlu akun.",
                pencatatan_judul: pengaturan?.pencatatan_judul ?? "Bendahara mencatat, jamaah bisa memeriksa",
                pencatatan_deskripsi: pengaturan?.pencatatan_deskripsi ?? "Bendahara mencatat uang masuk dan keluar lewat aplikasi ini. Begitu satu transaksi tersimpan, angka di halaman ini ikut berubah.",
                prinsip_nota_judul: pengaturan?.prinsip_nota_judul ?? "Nota ikut disimpan",
                prinsip_nota_deskripsi: pengaturan?.prinsip_nota_deskripsi ?? "Bendahara bisa melampirkan foto nota belanja ke transaksi, dan pengurus lain ikut memeriksanya.",
                prinsip_audit_judul: pengaturan?.prinsip_audit_judul ?? "Riwayat tidak bisa dihapus",
                prinsip_audit_deskripsi: pengaturan?.prinsip_audit_deskripsi ?? "Aplikasi mencatat siapa mengubah angka dan kapan. Pengurus sendiri tidak bisa menghapus catatan itu.",
                prinsip_privasi_judul: pengaturan?.prinsip_privasi_judul ?? "Nama donatur dijaga",
                prinsip_privasi_deskripsi: pengaturan?.prinsip_privasi_deskripsi ?? "Halaman ini hanya menampilkan tanggal, kategori, dan nominal. Nama penyumbang tetap di buku bendahara.",
                prinsip_laporan_judul: pengaturan?.prinsip_laporan_judul ?? "Laporan bisa diunduh",
                prinsip_laporan_deskripsi: pengaturan?.prinsip_laporan_deskripsi ?? "Anda bisa mengunduh PDF laporan tiap bulan, lengkap dengan saldo awal dan saldo akhir.",
                koordinat: pengaturan?.koordinat ?? "",
                tautan_peta: pengaturan?.tautan_peta ?? "",
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profil saya</CardTitle>
            <CardDescription>Nama ini tercatat di riwayat perubahan.</CardDescription>
          </CardHeader>
          <CardContent>
            <FormProfil
              email={pengurus.email}
              awal={{ nama_lengkap: pengurus.nama, jabatan: pengurus.jabatan ?? "" }}
            />
          </CardContent>
        </Card>

        <Card id="kata-sandi" className={sandi === "baru" ? "ring-2 ring-primary" : undefined}>
          <CardHeader>
            <CardTitle>Kata sandi</CardTitle>
            <CardDescription>
              {sandi === "baru"
                ? "Anda masuk lewat tautan email. Buat kata sandi baru sekarang."
                : "Ganti kata sandi akun Anda. Minimal 8 karakter."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormKataSandi />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Akun pengurus</CardTitle>
            <CardDescription>
              Pendaftaran publik dimatikan. Akun pengurus baru dibuat oleh admin lewat Supabase Dashboard
              (Authentication → Users → Add user). Lupa kata sandi: minta admin mengirim email reset.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </>
  );
}
