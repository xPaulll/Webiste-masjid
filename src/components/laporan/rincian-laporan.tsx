import { ArrowDownLeftIcon, ArrowUpRightIcon, LandmarkIcon, WalletIcon } from "lucide-react";

import { KartuStat } from "@/components/kartu-stat";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { RingkasanPeriode, TransaksiPublik } from "@/lib/data/ringkasan";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import type { Jenis } from "@/lib/validasi/master";

/** Empat angka utama laporan: saldo awal, masuk, keluar, saldo akhir. */
export function RingkasanLaporan({ ringkasan }: { ringkasan: RingkasanPeriode }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <KartuStat label="Saldo awal" nilai={formatRupiah(ringkasan.saldoAwal)} nilaiClassName="font-display font-medium" icon={WalletIcon} />
      <KartuStat label="Pemasukan" nilai={formatRupiah(ringkasan.masuk)} nilaiClassName="font-display font-medium" icon={ArrowDownLeftIcon} />
      <KartuStat label="Pengeluaran" nilai={formatRupiah(ringkasan.keluar)} nilaiClassName="font-display font-medium" icon={ArrowUpRightIcon} />
      <KartuStat label="Saldo akhir" nilai={formatRupiah(ringkasan.saldoAkhir)} nilaiClassName="font-display font-medium" icon={LandmarkIcon} />
    </div>
  );
}

/** Tabel rincian satu jenis transaksi, dengan total di bawahnya. */
export function TabelRincian({
  jenis,
  data,
  tampilkanPos,
}: {
  jenis: Jenis;
  data: TransaksiPublik[];
  tampilkanPos: boolean;
}) {
  const baris = data.filter((t) => t.jenis === jenis);
  const total = baris.reduce((s, t) => s + t.nominal, 0);
  const judul = jenis === "masuk" ? "Rincian pemasukan" : "Rincian pengeluaran";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-lg font-medium">{judul}</CardTitle>
        <CardDescription>
          {baris.length} transaksi · total {formatRupiah(total)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {baris.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">Tidak ada transaksi pada periode ini.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Tanggal</TableHead>
                <TableHead>Uraian</TableHead>
                {tampilkanPos && <TableHead className="hidden sm:table-cell">Pos kas</TableHead>}
                <TableHead className="text-right">Nominal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {baris.map((t, i) => (
                <TableRow key={`${t.tanggal}-${i}`}>
                  <TableCell className="align-top text-muted-foreground">{formatTanggalPendek(t.tanggal)}</TableCell>
                  <TableCell className="whitespace-normal">
                    <span className="font-medium">{t.kategori}</span>
                    {t.keterangan && <span className="block text-xs text-muted-foreground">{t.keterangan}</span>}
                    {tampilkanPos && <span className="block text-xs text-muted-foreground sm:hidden">{t.pos_kas}</span>}
                  </TableCell>
                  {tampilkanPos && (
                    <TableCell className="hidden align-top text-muted-foreground sm:table-cell">{t.pos_kas}</TableCell>
                  )}
                  <TableCell className="text-right align-top tabular-nums">{formatRupiah(t.nominal)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2} className="font-semibold">
                  Total
                </TableCell>
                {tampilkanPos && <TableCell className="hidden sm:table-cell" />}
                <TableCell className="text-right font-semibold tabular-nums">{formatRupiah(total)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
