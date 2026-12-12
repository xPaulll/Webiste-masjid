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
    supabase.from("pengaturan").select("nama_masjid, alamat, nama_ketua, nama_bendahara").eq("satu_baris", true).single(),
    getIdentitasMasjid(),
  ]);

  return (
    <>
      <PageHeader judul="Pengaturan" deskripsi="Identitas masjid untuk halaman publik dan kop laporan." />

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
