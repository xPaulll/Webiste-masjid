import { ArrowLeftRightIcon, ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPosKasSaldo } from "@/lib/data/master";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

import { AksiBarisTransaksi } from "../transaksi/aksi-baris";
import { FormTransfer } from "./form-transfer";

export const metadata: Metadata = { title: "Transfer Antar Pos" };

async function getTransferTerbaru() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transaksi")
    .select("id, transfer_id, jenis, tanggal, nominal, keterangan, created_at, pos_kas(nama)")
    .not("transfer_id", "is", null)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw new Error(`Gagal memuat transfer: ${error.message}`);

  // Gabungkan dua kaki transfer menjadi satu baris.
  const peta = new Map<string, { id: string; tanggal: string; nominal: number; dari: string; ke: string; keterangan: string }>();
  for (const t of data ?? []) {
    const kunci = t.transfer_id!;
    const baris = peta.get(kunci) ?? { id: t.id, tanggal: t.tanggal, nominal: Number(t.nominal), dari: "-", ke: "-", keterangan: "" };
    if (t.jenis === "keluar") {
      baris.dari = t.pos_kas?.nama ?? "-";
      baris.id = t.id;
      baris.keterangan = t.keterangan;
    } else {
      baris.ke = t.pos_kas?.nama ?? "-";
    }
    peta.set(kunci, baris);
  }
  return [...peta.values()].slice(0, 10);
}

export default async function TransferPage() {
  const [daftarPos, riwayat] = await Promise.all([getPosKasSaldo(), getTransferTerbaru()]);
  const posAktif = daftarPos.filter((p) => p.aktif).map((p) => ({ id: p.id, nama: p.nama, saldo: p.saldo }));

  return (
    <>
      <PageHeader
        judul="Transfer Antar Pos"
        deskripsi="Memindahkan saldo antar pos kas. Tercatat sebagai keluar di pos asal dan masuk di pos tujuan."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,28rem)_1fr]">
        <Card>
          <CardContent>
            {posAktif.length < 2 ? (
              <EmptyState icon={ArrowLeftRightIcon} judul="Butuh minimal 2 pos kas aktif" />
            ) : (
              <FormTransfer daftarPos={posAktif} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transfer terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {riwayat.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Belum ada transfer.</p>
            ) : (
              <ul className="divide-y">
                {riwayat.map((t) => (
                  <li key={t.id} className="flex flex-col gap-1 py-3 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
                        <span className="truncate">{t.dari}</span>
                        <ArrowRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate">{t.ke}</span>
                      </span>
                      <span className="font-semibold whitespace-nowrap tabular-nums">{formatRupiah(t.nominal)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">{formatTanggalPendek(t.tanggal)}</span>
                      <AksiBarisTransaksi
                        id={t.id}
                        adaBukti={false}
                        transfer
                        ringkasan={{ tanggal: t.tanggal, nominal: t.nominal, keterangan: t.keterangan }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
