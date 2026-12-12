import { DownloadIcon } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";

import { FormBulan } from "@/components/laporan/form-bulan";
import { RingkasanLaporan, TabelRincian } from "@/components/laporan/rincian-laporan";
import { Eyebrow, PolaGeometris } from "@/components/publik/ornamen";
import { Button } from "@/components/ui/button";
import { getRingkasanPeriode, getSaldoPos, getTransaksiPublik, rentangBulan } from "@/lib/data/ringkasan";
import { formatBulan } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Laporan Bulanan" };

function satu(nilai: string | string[] | undefined): string | undefined {
  return Array.isArray(nilai) ? nilai[0] : nilai;
}

export default async function LaporanPublik({ searchParams }: PageProps<"/laporan">) {
  await connection();
  const sp = await searchParams;
  const supabase = createPublicClient();

  const daftarPos = await getSaldoPos(supabase);
  const periode = rentangBulan(satu(sp.bulan));
  const posDipilih = daftarPos.find((p) => p.id === satu(sp.pos));

  const [ringkasan, transaksi] = await Promise.all([
    getRingkasanPeriode(supabase, periode.dari, periode.sampai, posDipilih?.id),
    getTransaksiPublik(supabase, {
      dari: periode.dari,
      sampai: periode.sampai,
      posKasId: posDipilih?.id,
      batas: 5000,
      urutNaik: true,
    }),
  ]);

  const query = new URLSearchParams({ bulan: periode.bulan });
  if (posDipilih) query.set("pos", posDipilih.id);

  return (
    <>
      <section className="relative overflow-hidden border-b bg-hijau-tua text-[#efe7d6]">
        <PolaGeometris className="text-white/[0.05]" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 md:flex-row md:items-end md:justify-between md:py-14">
          <div className="flex flex-col gap-3">
            <Eyebrow className="text-emas">Laporan kas bulanan</Eyebrow>
            <h1 className="font-display text-3xl font-medium text-white md:text-4xl">
              {formatBulan(periode.dari)}
            </h1>
            <p className="text-sm text-[#efe7d6]/80">{posDipilih?.nama ?? "Semua pos kas"}</p>
          </div>
          <Button asChild size="lg" className="h-11 w-fit bg-emas px-5 text-[#13201a] hover:bg-emas/90">
            <a href={`/laporan/pdf?${query.toString()}`} download>
              <DownloadIcon /> Unduh PDF
            </a>
          </Button>
        </div>
      </section>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:py-10">
        <div className="rounded-2xl border bg-card p-4 md:p-5">
          <FormBulan
            action="/laporan"
            bulan={periode.bulan}
            pos={posDipilih?.id ?? ""}
            opsiPos={daftarPos.filter((p) => p.aktif || p.id === posDipilih?.id)}
          />
        </div>

        <RingkasanLaporan ringkasan={ringkasan} />

        <div className="grid gap-6 lg:grid-cols-2">
          <TabelRincian jenis="masuk" data={transaksi} tampilkanPos={!posDipilih} />
          <TabelRincian jenis="keluar" data={transaksi} tampilkanPos={!posDipilih} />
        </div>

        {!posDipilih && (
          <p className="text-xs text-muted-foreground">
            Laporan gabungan tidak menghitung pemindahan dana antar pos (transfer) sebagai pemasukan atau pengeluaran.
            Pilih satu pos kas untuk melihat transfernya.
          </p>
        )}
      </div>
    </>
  );
}
