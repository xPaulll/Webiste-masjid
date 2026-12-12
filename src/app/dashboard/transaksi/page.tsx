import { PlusIcon, ReceiptTextIcon, SearchXIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/empty-state";
import { Nominal } from "@/components/nominal";
import { PageHeader } from "@/components/page-header";
import { Paginasi } from "@/components/paginasi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getOpsiKategori, getOpsiPos } from "@/lib/data/master";
import { getDaftarTransaksi, type BarisTransaksi } from "@/lib/data/transaksi";
import { formatTanggalPendek } from "@/lib/format";
import { skemaFilterTransaksi } from "@/lib/validasi/transaksi";

import { AksiBarisTransaksi } from "./aksi-baris";
import { FilterTransaksiBar } from "./filter-transaksi";

export const metadata: Metadata = { title: "Transaksi" };

export default async function TransaksiPage({ searchParams }: PageProps<"/dashboard/transaksi">) {
  const sp = await searchParams;
  const filter = skemaFilterTransaksi.parse(sp);
  const adaFilter = Boolean(filter.dari || filter.sampai || filter.pos || filter.kategori || filter.jenis || filter.q);

  const [{ baris, total, jumlahHalaman }, opsiPos, opsiKategori] = await Promise.all([
    getDaftarTransaksi(filter),
    getOpsiPos(),
    getOpsiKategori(),
  ]);

  function urlHalaman(hal: number) {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "hal") p.set(k, v);
    if (hal > 1) p.set("hal", String(hal));
    const qs = p.toString();
    return qs ? `/dashboard/transaksi?${qs}` : "/dashboard/transaksi";
  }

  return (
    <>
      <PageHeader
        judul="Transaksi"
        deskripsi={`${total.toLocaleString("id-ID")} transaksi${adaFilter ? " sesuai filter" : ""}`}
        aksi={
          <Button asChild className="hidden md:inline-flex">
            <Link href="/dashboard/transaksi/baru">
              <PlusIcon /> Catat Transaksi
            </Link>
          </Button>
        }
      />

      <Suspense>
        <FilterTransaksiBar opsiPos={opsiPos} opsiKategori={opsiKategori} />
      </Suspense>

      {baris.length === 0 ? (
        adaFilter ? (
          <EmptyState
            icon={SearchXIcon}
            judul="Tidak ada transaksi yang cocok"
            deskripsi="Coba ubah kata kunci atau reset filter."
            aksi={
              <Button asChild variant="outline">
                <Link href="/dashboard/transaksi">Reset filter</Link>
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ReceiptTextIcon}
            judul="Belum ada transaksi"
            deskripsi="Catat pemasukan atau pengeluaran pertama."
            aksi={
              <Button asChild>
                <Link href="/dashboard/transaksi/baru">
                  <PlusIcon /> Catat Transaksi
                </Link>
              </Button>
            }
          />
        )
      ) : (
        <>
          {/* HP: kartu */}
          <div className="flex flex-col gap-2 md:hidden">
            {baris.map((t) => (
              <KartuTransaksi key={t.id} t={t} />
            ))}
          </div>

          {/* Desktop: tabel */}
          <Card className="hidden py-0 md:block">
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Tanggal</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Pos Kas</TableHead>
                    <TableHead>Keterangan</TableHead>
                    <TableHead className="text-right">Nominal</TableHead>
                    <TableHead className="pr-4 text-right">
                      <span className="sr-only">Aksi</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {baris.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="pl-4 whitespace-nowrap">{formatTanggalPendek(t.tanggal)}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1.5">
                          {t.kategori}
                          {t.transfer_id && <Badge variant="secondary">Transfer</Badge>}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{t.pos_kas}</TableCell>
                      <TableCell className="max-w-72">
                        <span className="line-clamp-2 whitespace-normal">{t.keterangan || "-"}</span>
                        {t.nama_donatur && (
                          <span className="block text-xs text-muted-foreground">Donatur: {t.nama_donatur}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Nominal jenis={t.jenis} nilai={t.nominal} />
                      </TableCell>
                      <TableCell className="pr-4">
                        <AksiBarisTransaksi
                          id={t.id}
                          adaBukti={t.ada_bukti}
                          transfer={Boolean(t.transfer_id)}
                          ringkasan={{ tanggal: t.tanggal, nominal: t.nominal, keterangan: t.keterangan }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Paginasi hal={filter.hal} jumlahHalaman={jumlahHalaman} href={urlHalaman} />
        </>
      )}
    </>
  );
}

function KartuTransaksi({ t }: { t: BarisTransaksi }) {
  return (
    <Card className="gap-2 py-3">
      <CardContent className="flex flex-col gap-1.5 px-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 truncate font-medium">
              {t.kategori}
              {t.transfer_id && <Badge variant="secondary">Transfer</Badge>}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatTanggalPendek(t.tanggal)} · {t.pos_kas}
            </p>
          </div>
          <Nominal jenis={t.jenis} nilai={t.nominal} />
        </div>
        {(t.keterangan || t.nama_donatur) && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {t.keterangan}
            {t.nama_donatur && <span className="block text-xs">Donatur: {t.nama_donatur}</span>}
          </p>
        )}
        <AksiBarisTransaksi
          id={t.id}
          adaBukti={t.ada_bukti}
          transfer={Boolean(t.transfer_id)}
          ringkasan={{ tanggal: t.tanggal, nominal: t.nominal, keterangan: t.keterangan }}
        />
      </CardContent>
    </Card>
  );
}
