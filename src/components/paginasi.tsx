import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

/** Navigasi Sebelumnya/Berikutnya berbasis query string (Server Component). */
export function Paginasi({
  hal,
  jumlahHalaman,
  href,
}: {
  hal: number;
  jumlahHalaman: number;
  href: (hal: number) => string;
}) {
  if (jumlahHalaman <= 1) return null;
  const adaSebelum = hal > 1;
  const adaBerikut = hal < jumlahHalaman;

  return (
    <nav aria-label="Halaman" className="mt-4 flex items-center justify-between gap-2">
      <Button asChild={adaSebelum} variant="outline" disabled={!adaSebelum}>
        {adaSebelum ? (
          <Link href={href(hal - 1)}>
            <ChevronLeftIcon /> Sebelumnya
          </Link>
        ) : (
          <span>
            <ChevronLeftIcon /> Sebelumnya
          </span>
        )}
      </Button>
      <span className="text-sm text-muted-foreground">
        {hal} / {jumlahHalaman}
      </span>
      <Button asChild={adaBerikut} variant="outline" disabled={!adaBerikut}>
        {adaBerikut ? (
          <Link href={href(hal + 1)}>
            Berikutnya <ChevronRightIcon />
          </Link>
        ) : (
          <span>
            Berikutnya <ChevronRightIcon />
          </span>
        )}
      </Button>
    </nav>
  );
}
