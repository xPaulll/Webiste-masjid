"use client";

import { LogInIcon, MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { fontDisplay } from "./font";
import { MENU_PUBLIK } from "./menu";


/** id seksi di beranda, urut dari atas. Harus sama dengan href "/#..." di MENU_PUBLIK. */
const SEKSI_BERANDA = MENU_PUBLIK.flatMap((m) => (m.href.startsWith("/#") ? [m.href.slice(2)] : []));

/**
 * Seksi beranda yang sedang dibaca: seksi terakhir yang bagian atasnya sudah
 * melewati 35% tinggi layar. null = masih di hero (Beranda).
 */
function useSeksiAktif(diBeranda: boolean): string | null {
  const [seksi, setSeksi] = useState<string | null>(null);

  useEffect(() => {
    if (!diBeranda) return;
    let frame = 0;

    const hitung = () => {
      frame = 0;
      const garis = window.innerHeight * 0.35;
      const mentok = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let kini: string | null = null;
      for (const id of SEKSI_BERANDA) {
        const el = document.getElementById(id);
        if (!el) continue;
        const atas = el.getBoundingClientRect().top;
        // Seksi terakhir yang pendek tidak pernah sampai garis: anggap aktif saat halaman mentok bawah.
        if (atas <= garis || (mentok && atas < window.innerHeight)) kini = id;
      }
      setSeksi(kini);
    };
    const jadwalkan = () => {
      if (!frame) frame = requestAnimationFrame(hitung);
    };

    jadwalkan();
    window.addEventListener("scroll", jadwalkan, { passive: true });
    window.addEventListener("resize", jadwalkan);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", jadwalkan);
      window.removeEventListener("resize", jadwalkan);
    };
  }, [diBeranda]);

  return diBeranda ? seksi : null;
}

function aktif(pathname: string, seksi: string | null, href: string) {
  if (href === "/") return pathname === "/" && seksi === null;
  if (href.startsWith("/#")) return pathname === "/" && seksi === href.slice(2);
  return pathname.startsWith(href);
}

export function NavDesktop() {
  const pathname = usePathname();
  const seksi = useSeksiAktif(pathname === "/");
  return (
    <nav aria-label="Menu utama" className="hidden items-center gap-1 lg:flex">
      {MENU_PUBLIK.map((m) => {
        const ya = aktif(pathname, seksi, m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={ya ? (m.href.startsWith("/#") ? "location" : "page") : undefined}
            className={cn(
              "relative rounded-md px-3 py-2 text-sm text-foreground/75 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60",
              "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-emas after:transition-transform after:duration-300",
              ya && "font-medium text-foreground after:scale-x-100",
            )}
          >
            {m.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavMobile({ nama }: { nama: string }) {
  const pathname = usePathname();
  const seksi = useSeksiAktif(pathname === "/");
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Buka menu">
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className={cn("tema-publik bg-background", fontDisplay.variable)}>
        <SheetHeader>
          <SheetTitle className="font-display text-lg">{nama}</SheetTitle>
        </SheetHeader>
        <nav aria-label="Menu utama" className="flex flex-col px-2">
          {MENU_PUBLIK.map((m) => (
            <SheetClose asChild key={m.href}>
              <Link
                href={m.href}
                aria-current={aktif(pathname, seksi, m.href) ? "page" : undefined}
                className="rounded-lg px-3 py-3 text-base hover:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-primary"
              >
                {m.label}
              </Link>
            </SheetClose>
          ))}
        </nav>
        <div className="mt-auto border-t p-4">
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">
              <LogInIcon /> Masuk pengurus
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
