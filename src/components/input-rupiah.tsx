"use client";

import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { formatAngka, parseAngka } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: number | undefined;
  onChange: (nilai: number | undefined) => void;
};

/** Input nominal dengan format Rupiah otomatis: ketik 1500000 -> tampil 1.500.000. */
export function InputRupiah({ value, onChange, className, ...props }: Props) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
        Rp
      </span>
      <Input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value ? formatAngka(value) : ""}
        onChange={(e) => {
          const angka = parseAngka(e.target.value);
          // Batasi 13 digit (numeric(15,2)).
          if (angka > 9_999_999_999_999) return;
          onChange(angka || undefined);
        }}
        className={cn("pl-10 tabular-nums", className)}
      />
    </div>
  );
}
