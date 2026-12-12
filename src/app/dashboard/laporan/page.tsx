import { FileSpreadsheetIcon, FileTextIcon } from "lucide-react";
import type { Metadata } from "next";

import { RingkasanLaporan, TabelRincian } from "@/components/laporan/rincian-laporan";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getPengurus } from "@/lib/auth";
import { hariIni } from "@/lib/format";
import { getDataLaporan } from "@/lib/laporan/data";
import { createClient } from "@/lib/supabase/server";

import { FormPeriode } from "./form-periode";

export const metadata: Metadata = { title: "Laporan" };

export default async function Page({ searchParams }: PageProps<"/dashboard/laporan">) {
  await getPengurus();
  const sp = await searchParams;
  const supabase = await createClient();
  const data = await getDataLaporan(supabase, sp);
  const { periode, pos } = data;

  const query = new URLSearchParams();
  if (periode.bulan) {
    query.set("bulan", periode.bulan);
  } else {
    query.set("dari", periode.dari);
    query.set("sampai", periode.sampai);
  }
  if (pos) query.set("pos", pos.id);

  return (
    <>
      <PageHeader judul="Laporan" deskripsi="Pilih periode dan pos kas, lalu unduh PDF atau Excel." />

      <div className="flex flex-col gap-6">
        <FormPeriode
          awal={{
            mode: periode.bulan ? "bulan" : "rentang",
            bulan: periode.bulan ?? periode.dari.slice(0, 7),
            dari: periode.dari,
            sampai: periode.sampai > hariIni() ? hariIni() : periode.sampai,
            pos: pos?.id ?? "",
          }}
          opsiPos={data.daftarPos.map((p) => ({ id: p.id, nama: p.aktif ? p.nama : `${p.nama} (nonaktif)` }))}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">{periode.label}</h2>
            <p className="text-sm text-muted-foreground">{pos?.nama ?? "Semua pos kas"}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button asChild size="lg">
              <a href={`/dashboard/laporan/pdf?${query.toString()}`} download>
                <FileTextIcon /> Unduh PDF
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={`/dashboard/laporan/excel?${query.toString()}`} download>
                <FileSpreadsheetIcon /> Unduh Excel
              </a>
            </Button>
          </div>
        </div>

        <RingkasanLaporan ringkasan={data.ringkasan} />

        {data.terpotong && (
          <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            Rincian dibatasi {data.transaksi.length} transaksi pertama. Perkecil periode untuk rincian lengkap.
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <TabelRincian jenis="masuk" data={data.transaksi} tampilkanPos={!pos} />
          <TabelRincian jenis="keluar" data={data.transaksi} tampilkanPos={!pos} />
        </div>

        {!pos && (
          <p className="text-xs text-muted-foreground">
            Untuk semua pos kas, transfer antar pos tidak dihitung sebagai pemasukan atau pengeluaran. Pilih satu pos kas
            untuk melihat transfer masuk/keluarnya.
          </p>
        )}
      </div>
    </>
  );
}
