import { CloudUploadIcon, FolderTreeIcon } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cadanganDriveSiap } from "@/lib/cadangan-drive";
import { ringkasanKoneksiGoogleDrive } from "@/lib/google-drive-connection";

import { TombolCadangan } from "./cadangan-button";
import { DriveAccountControl } from "./drive-account-control";

export const metadata: Metadata = { title: "Cadangan Google Drive" };

export default async function CadanganPage({ searchParams }: PageProps<"/dashboard/cadangan">) {
  await connection();
  const [parameter, koneksi] = await Promise.all([searchParams, ringkasanKoneksiGoogleDrive()]);
  const siap = koneksi.tersambung || cadanganDriveSiap();
  const pesanDrive: Record<string, string> = {
    connected: "Akun Google Drive berhasil dihubungkan.",
    cancelled: "Penyambungan Google Drive dibatalkan.",
    failed: "Google Drive belum berhasil dihubungkan. Coba lagi atau periksa pengaturan Google Cloud.",
    "invalid-state": "Permintaan sambungan kedaluwarsa. Mulai hubungkan akun lagi.",
    "needs-setup": "Integrasi Google Drive belum disiapkan di Vercel.",
    "login-required": "Sesi pengurus berakhir. Masuk kembali untuk melanjutkan.",
  };
  const statusDrive = Array.isArray(parameter.drive) ? parameter.drive[0] : parameter.drive;
  const pesanStatus = statusDrive ? pesanDrive[statusDrive] : null;
  return (
    <>
      <PageHeader judul="Cadangan Google Drive" deskripsi="Simpan laporan kas mingguan ke Drive dengan susunan folder otomatis." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><FolderTreeIcon className="size-5" /> Susunan folder</CardTitle><CardDescription>Setiap laporan pekan lalu masuk ke folder yang sama bila dijalankan ulang.</CardDescription></CardHeader>
          <CardContent><pre className="overflow-x-auto rounded-lg bg-muted p-4 text-sm leading-relaxed">{`Masjid Al Qolam/
└── 2026-12/
    └── Minggu ke-2 (2026-12-07_2026-12-13)/
        ├── laporan-kas-....pdf
        └── rincian-transaksi-....csv`}</pre><p className="mt-3 text-sm text-muted-foreground">PDF berisi ringkasan dan rincian; CSV bisa dibuka di Google Sheets. Data pribadi pekurban dan nama donatur tidak ikut dicadangkan.</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CloudUploadIcon className="size-5" /> Akun Google Drive masjid</CardTitle><CardDescription>Hubungkan satu akun Drive milik masjid. Cadangan otomatis berjalan setiap Senin untuk pekan sebelumnya.</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            {pesanStatus && <p role="status" className="rounded-lg border bg-muted/40 p-3 text-sm">{pesanStatus}</p>}
            <p className={siap ? "text-sm text-emerald-700 dark:text-emerald-400" : "text-sm text-amber-700 dark:text-amber-400"}>{koneksi.tersambung ? "Akun pribadi pengurus tersambung dan siap menerima cadangan." : siap ? "Cadangan masih tersedia melalui konfigurasi akun layanan." : "Belum ada akun Google Drive yang terhubung."}</p>
            <DriveAccountControl email={koneksi.email} siap={koneksi.konfigurasiSiap} />
            {siap && <TombolCadangan />}
            {!koneksi.tersambung && !cadanganDriveSiap() && <p className="text-xs text-muted-foreground">Akun yang dihubungkan hanya memberi izin <code>drive.file</code>, untuk file dan folder cadangan yang dibuat aplikasi. Token penyambungan dienkripsi di database dan tidak dikirim ke browser.</p>}
            {cadanganDriveSiap() && !koneksi.tersambung && <p className="text-xs text-muted-foreground">Mode service account lama tetap bisa dipakai. Untuk beralih ke akun Drive sendiri, hubungkan akun di atas.</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
