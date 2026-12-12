import { formatRupiah } from "@/lib/format";
import type { Jenis } from "@/lib/validasi/master";

export type BarisKategori = { nama: string; total: number; jumlah: number };

/**
 * Breakdown per kategori sebagai "meter list": nama, bar, dan nominal per baris,
 * diurutkan dari terbesar. Satu warna per jenis. Lebih mudah dibaca daripada donut.
 */
export function DaftarKategori({ jenis, data }: { jenis: Jenis; data: BarisKategori[] }) {
  const total = data.reduce((s, d) => s + d.total, 0);
  const maks = Math.max(...data.map((d) => d.total), 1);
  const warna = jenis === "masuk" ? "var(--chart-masuk)" : "var(--chart-keluar)";

  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Belum ada data bulan ini.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {data.map((d) => {
        const persen = total ? Math.round((d.total / total) * 100) : 0;
        return (
          <li key={d.nama} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate">
                {d.nama} <span className="text-xs text-muted-foreground">· {d.jumlah}×</span>
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {formatRupiah(d.total)} <span className="text-xs font-normal text-muted-foreground">({persen}%)</span>
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted" aria-hidden>
              <div className="h-2 rounded-full" style={{ width: `${(d.total / maks) * 100}%`, background: warna }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
