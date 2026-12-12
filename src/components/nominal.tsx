import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Jenis } from "@/lib/validasi/master";

/** Nominal berwarna dengan tanda +/- sesuai jenis transaksi. */
export function Nominal({ jenis, nilai, className }: { jenis: Jenis; nilai: number; className?: string }) {
  return (
    <span
      className={cn(
        "font-semibold whitespace-nowrap tabular-nums",
        jenis === "masuk" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
        className,
      )}
    >
      {jenis === "masuk" ? "+" : "−"}
      {formatRupiah(nilai)}
    </span>
  );
}
