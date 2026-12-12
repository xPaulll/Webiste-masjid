import { ArrowDownLeftIcon, ArrowRightIcon, ArrowUpRightIcon, PlusIcon, ReceiptTextIcon, WalletIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { DaftarKategori } from "@/components/grafik/daftar-kategori";
import { GrafikBulanan } from "@/components/grafik/grafik-bulanan";
import { KartuStat } from "@/components/kartu-stat";
import { Nominal } from "@/components/nominal";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPengurus } from "@/lib/auth";
import { getRingkasanPeriode, getSaldoPos, getTrenBulanan, rentangBulan } from "@/lib/data/ringkasan";
import { formatBulan, formatRupiah, formatTanggal, formatTanggalPendek, hariIni } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Ringkasan" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const bulanIni = rentangBulan();

  const [pengurus, saldoPos, periode, tren, kategori, terbaru] = await Promise.all([
    getPengurus(),
    getSaldoPos(supabase),
    getRingkasanPeriode(supabase, bulanIni.dari, bulanIni.sampai),
    getTrenBulanan(supabase, 12),
    supabase.rpc("ringkasan_per_kategori", { p_dari: bulanIni.dari, p_sampai: bulanIni.sampai }),
    supabase
      .from("transaksi")
      .select("id, jenis, tanggal, nominal, keterangan, transfer_id, pos_kas(nama), kategori(nama)")
      .is("deleted_at", null)
      .order("tanggal", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(8),
  ]);
  if (kategori.error) throw new Error(kategori.error.message);
  if (terbaru.error) throw new Error(terbaru.error.message);

  const posTampil = saldoPos.filter((p) => p.aktif || p.saldo !== 0);
  const totalSaldo = saldoPos.reduce((s, p) => s + p.saldo, 0);
  const selisih = periode.masuk - periode.keluar;
  const perKategori = (jenis: "masuk" | "keluar") =>
    (kategori.data ?? [])
      .filter((k) => k.jenis === jenis)
      .map((k) => ({ nama: k.nama, total: Number(k.total), jumlah: Number(k.jumlah) }));

  return (
    <>
      <PageHeader
        judul={`Assalamu'alaikum, ${pengurus.nama.split(" ")[0]}`}
        deskripsi={formatTanggal(hariIni(), "EEEE, d MMMM yyyy")}
        aksi={
          <Button asChild className="hidden md:inline-flex">
            <Link href="/dashboard/transaksi/baru">
              <PlusIcon /> Catat Transaksi
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-4 md:gap-6">
        {/* Angka utama */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Ringkasan saldo">
          <KartuStat
            className="col-span-2 lg:col-span-1"
            icon={WalletIcon}
            label="Total saldo semua pos"
            nilai={formatRupiah(totalSaldo)}
            nilaiClassName="text-2xl md:text-3xl"
          />
          <KartuStat
            icon={ArrowDownLeftIcon}
            label="Masuk bulan ini"
            nilai={formatRupiah(periode.masuk)}
            keterangan={formatBulan(bulanIni.dari)}
          />
          <KartuStat
            icon={ArrowUpRightIcon}
            label="Keluar bulan ini"
            nilai={formatRupiah(periode.keluar)}
            keterangan={formatBulan(bulanIni.dari)}
          />
          <KartuStat
            className="col-span-2 lg:col-span-1"
            label="Selisih bulan ini"
            nilai={`${selisih >= 0 ? "+" : "−"}${formatRupiah(Math.abs(selisih))}`}
            keterangan="Tidak termasuk transfer antar pos"
          />
        </section>

        {/* Saldo per pos */}
        <section aria-labelledby="judul-pos">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="judul-pos" className="text-sm font-medium text-muted-foreground">
              Saldo per pos kas
            </h2>
            <Link href="/dashboard/pos-kas" className="text-xs text-muted-foreground hover:text-foreground">
              Kelola
            </Link>
          </div>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4">
            {posTampil.map((p) => (
              <Card key={p.id} className="min-w-44 shrink-0 snap-start gap-1 py-3 md:min-w-0">
                <CardContent className="px-4">
                  <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                    {p.nama}
                    {!p.aktif && <Badge variant="secondary">Nonaktif</Badge>}
                  </p>
                  <p className={cn("text-lg font-semibold tabular-nums", p.saldo < 0 && "text-destructive")}>
                    {formatRupiah(p.saldo)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <div className="grid gap-4 md:gap-6 lg:grid-cols-5">
          {/* Tren bulanan */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Tren 12 bulan terakhir</CardTitle>
              <CardDescription>Pemasukan dan pengeluaran semua pos, tanpa transfer antar pos.</CardDescription>
            </CardHeader>
            <CardContent>
              <GrafikBulanan data={tren} />
            </CardContent>
          </Card>

          {/* Breakdown kategori */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Per kategori</CardTitle>
              <CardDescription>{formatBulan(bulanIni.dari)}</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="keluar">
                <TabsList className="mb-3 w-full">
                  <TabsTrigger value="keluar" className="flex-1">Pengeluaran</TabsTrigger>
                  <TabsTrigger value="masuk" className="flex-1">Pemasukan</TabsTrigger>
                </TabsList>
                <TabsContent value="keluar">
                  <DaftarKategori jenis="keluar" data={perKategori("keluar")} />
                </TabsContent>
                <TabsContent value="masuk">
                  <DaftarKategori jenis="masuk" data={perKategori("masuk")} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Transaksi terbaru */}
        <Card>
          <CardHeader>
            <CardTitle>Transaksi terbaru</CardTitle>
            <CardAction>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/transaksi">
                  Semua <ArrowRightIcon />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {(terbaru.data ?? []).length === 0 ? (
              <EmptyState
                icon={ReceiptTextIcon}
                judul="Belum ada transaksi"
                aksi={
                  <Button asChild>
                    <Link href="/dashboard/transaksi/baru">
                      <PlusIcon /> Catat Transaksi
                    </Link>
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y">
                {(terbaru.data ?? []).map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                        {t.kategori?.nama}
                        {t.transfer_id && <Badge variant="secondary">Transfer</Badge>}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {formatTanggalPendek(t.tanggal)} · {t.pos_kas?.nama}
                        {t.keterangan && ` · ${t.keterangan}`}
                      </p>
                    </div>
                    <Nominal jenis={t.jenis} nilai={Number(t.nominal)} className="text-sm" />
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
