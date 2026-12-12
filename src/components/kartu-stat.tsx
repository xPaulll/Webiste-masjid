import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Angka utama (hero number) dengan label dan keterangan kecil. */
export function KartuStat({
  label,
  nilai,
  keterangan,
  icon: Icon,
  className,
  nilaiClassName,
}: {
  label: string;
  nilai: ReactNode;
  keterangan?: ReactNode;
  icon?: LucideIcon;
  className?: string;
  nilaiClassName?: string;
}) {
  return (
    <Card className={cn("gap-1 py-4", className)}>
      <CardContent className="flex flex-col gap-1 px-4">
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          {Icon && <Icon className="size-3.5" />}
          {label}
        </p>
        <p className={cn("text-xl font-semibold tracking-tight tabular-nums md:text-2xl", nilaiClassName)}>{nilai}</p>
        {keterangan && <p className="text-xs text-muted-foreground">{keterangan}</p>}
      </CardContent>
    </Card>
  );
}
