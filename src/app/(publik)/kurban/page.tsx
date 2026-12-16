import { ArrowRightIcon, HeartHandshakeIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { Eyebrow, PolaGeometris } from "@/components/publik/ornamen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kurban" };

export default async function KurbanPublik() {
  await connection();
  const supabase = createPublicClient();
  const tahun = new Date().getFullYear();
  const { data, error } = await supabase.rpc("publik_ringkasan_kurban", { p_tahun: tahun }).maybeSingle();
  // Tetap tampilkan halaman bila kode sudah dirilis sebelum migrasi database.
  // Kesalahan lain tetap diteruskan agar gangguan data tidak disamarkan.
  if (error && error.code !== "PGRST202") throw new Error(`Gagal memuat ringkasan kurban: ${error.message}`);
  const ringkas = data ?? { jumlah_peserta: 0, jumlah_bagian: 0, target_dana: 0, dana_terkumpul: 0, tahun };
  const progres = ringkas.target_dana > 0 ? Math.min(100, Math.round((ringkas.dana_terkumpul / ringkas.target_dana) * 100)) : 0;

  return (
    <main className="relative mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
      <PolaGeometris className="pointer-events-none absolute -top-8 right-0 size-64 text-emas/10" />
      <div className="relative max-w-3xl">
        <Eyebrow>Iduladha {tahun}</Eyebrow>
        <h1 className="mt-3 font-display text-4xl font-medium tracking-tight md:text-5xl">Program kurban</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Ringkasan jumlah peserta dan progres dana yang dicatat pengurus. Nama dan rincian pembayaran peserta hanya dapat dilihat pengurus.
        </p>
      {error?.code === "PGRST202" && (
        <p className="relative mt-6 rounded-xl border border-emas/40 bg-emas/10 p-4 text-sm text-muted-foreground">
          Ringkasan akan muncul setelah fitur kurban diaktifkan untuk masjid ini.
        </p>
      )}
      </div>

      <section className="relative mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan kurban">
        <Card><CardHeader><CardTitle className="text-sm font-medium text-muted-foreground">Peserta terdaftar</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{ringkas.jumlah_peserta}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm font-medium text-muted-foreground">Bagian kurban</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{ringkas.jumlah_bagian}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm font-medium text-muted-foreground">Dana terkumpul</CardTitle></CardHeader><CardContent className="text-xl font-semibold">{formatRupiah(ringkas.dana_terkumpul)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm font-medium text-muted-foreground">Progres pembayaran</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{progres}%</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${progres}%` }} /></div><p className="mt-2 text-xs text-muted-foreground">Target {formatRupiah(ringkas.target_dana)}</p></CardContent></Card>
      </section>

      <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-5">
        <HeartHandshakeIcon className="size-6 text-emas-teks" />
        <p className="mr-auto text-sm text-muted-foreground">Informasi pendaftaran dan pelaksanaan kurban dapat ditanyakan kepada pengurus masjid.</p>
        <Button asChild variant="outline"><Link href="/login">Masuk pengurus <ArrowRightIcon /></Link></Button>
      </div>
    </main>
  );
}
