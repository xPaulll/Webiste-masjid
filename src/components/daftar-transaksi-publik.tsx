import { Nominal } from "@/components/nominal";
import type { TransaksiPublik } from "@/lib/data/ringkasan";
import { formatTanggalPendek } from "@/lib/format";

/** Daftar transaksi versi publik: tanpa nama donatur, bukti, atau pencatat. */
export function DaftarTransaksiPublik({
  data,
  tampilkanPos = true,
  kosong = "Belum ada transaksi.",
}: {
  data: TransaksiPublik[];
  tampilkanPos?: boolean;
  kosong?: string;
}) {
  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{kosong}</p>;
  }
  return (
    <ul className="divide-y">
      {data.map((t, i) => (
        <li key={`${t.tanggal}-${i}`} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{t.kategori}</p>
            <p className="truncate text-xs text-muted-foreground">
              {formatTanggalPendek(t.tanggal)}
              {tampilkanPos && ` · ${t.pos_kas}`}
              {t.keterangan && ` · ${t.keterangan}`}
            </p>
          </div>
          <Nominal jenis={t.jenis} nilai={t.nominal} className="text-sm" />
        </li>
      ))}
    </ul>
  );
}
