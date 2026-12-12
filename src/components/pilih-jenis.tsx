"use client";

import { ArrowDownLeftIcon, ArrowUpRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Jenis } from "@/lib/validasi/master";

/** Tombol besar Pemasukan/Pengeluaran, enak ditekan di HP. */
export function PilihJenis({
  value,
  onChange,
  disabled,
}: {
  value: Jenis;
  onChange: (jenis: Jenis) => void;
  disabled?: boolean;
}) {
  const opsi = [
    { nilai: "masuk" as const, label: "Pemasukan", icon: ArrowDownLeftIcon, warna: "data-[aktif=true]:border-emerald-600 data-[aktif=true]:bg-emerald-600/10 data-[aktif=true]:text-emerald-700 dark:data-[aktif=true]:text-emerald-400" },
    { nilai: "keluar" as const, label: "Pengeluaran", icon: ArrowUpRightIcon, warna: "data-[aktif=true]:border-rose-600 data-[aktif=true]:bg-rose-600/10 data-[aktif=true]:text-rose-700 dark:data-[aktif=true]:text-rose-400" },
  ];

  return (
    <div role="radiogroup" aria-label="Jenis transaksi" className="grid grid-cols-2 gap-2">
      {opsi.map(({ nilai, label, icon: Icon, warna }) => {
        const aktif = value === nilai;
        return (
          <button
            key={nilai}
            type="button"
            role="radio"
            aria-checked={aktif}
            data-aktif={aktif}
            disabled={disabled}
            onClick={() => onChange(nilai)}
            className={cn(
              "flex h-12 items-center justify-center gap-2 rounded-lg border-2 border-border text-sm font-medium text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
              warna,
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
