import { ClockIcon, FileTextIcon, LogInIcon, MapPinIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";

import { LogoMasjid } from "@/components/logo-masjid";
import { PenyegarOtomatis } from "@/components/penyegar-otomatis";
import { fontDisplay } from "@/components/publik/font";
import { MENU_PUBLIK } from "@/components/publik/menu";
import { NavDesktop, NavMobile } from "@/components/publik/nav-publik";
import { BintangDelapan, PolaGeometris } from "@/components/publik/ornamen";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { getTautanPeta } from "@/lib/jadwal-salat";
import { getIdentitasMasjid } from "@/lib/masjid";
import { cn } from "@/lib/utils";

export default async function PublikLayout({ children }: LayoutProps<"/">) {
  const masjid = await getIdentitasMasjid();
  const peta = getTautanPeta(masjid.koordinat, masjid.tautanPeta);
  const tahun = new Date().getFullYear();

  return (
    <div className={cn("tema-publik flex min-h-dvh flex-col bg-background text-foreground", fontDisplay.variable)}>
      {/* Bar informasi */}
      <div className="bg-hijau-tua text-[#efe7d6]">
        <div className="mx-auto flex h-9 max-w-6xl items-center gap-6 px-4 text-xs">
          <span className="flex items-center gap-1.5">
            <ShieldCheckIcon className="size-3.5 text-emas" /> Kas masjid terbuka untuk jamaah
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <ClockIcon className="size-3.5 text-emas" /> Angka diperbarui otomatis tiap menit
          </span>
          {peta && (
            <a href={peta} target="_blank" rel="noreferrer" className="ml-auto hidden items-center gap-1.5 hover:underline md:flex">
              <MapPinIcon className="size-3.5 text-emas" /> Petunjuk arah
            </a>
          )}
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/75">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:h-20">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <LogoMasjid logoUrl={masjid.logoUrl} nama={masjid.nama} className="size-10 md:size-11" />
            <span className="truncate font-display text-lg leading-tight font-medium md:text-xl">{masjid.nama}</span>
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <NavDesktop />
            <ThemeToggle />
            <Button asChild variant="ghost" size="icon-lg" className="hidden lg:inline-flex" aria-label="Masuk pengurus">
              <Link href="/login">
                <LogInIcon />
              </Link>
            </Button>
            <Button asChild size="lg" className="ml-2 hidden sm:inline-flex">
              <Link href="/laporan">
                <FileTextIcon /> Laporan kas
              </Link>
            </Button>
            <NavMobile nama={masjid.nama} />
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
      <PenyegarOtomatis intervalDetik={60} />

      <footer className="relative overflow-hidden bg-hijau-tua text-[#e8e0cf]">
        <PolaGeometris className="text-white/[0.04]" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <LogoMasjid logoUrl={masjid.logoUrl} nama={masjid.nama} className="size-11" />
              <span className="font-display text-lg text-white">{masjid.nama}</span>
            </div>
            {masjid.alamat && <p className="max-w-sm text-sm leading-relaxed text-[#e8e0cf]/80">{masjid.alamat}</p>}
            {peta && (
              <a href={peta} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-1.5 text-sm text-emas hover:underline">
                <MapPinIcon className="size-4" /> Buka di Google Maps
              </a>
            )}
          </div>
          <div>
            <p className="mb-3 font-display text-white">Jelajahi</p>
            <ul className="flex flex-col gap-2 text-sm text-[#e8e0cf]/80">
              {MENU_PUBLIK.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className="hover:text-white">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 font-display text-white">Pengurus</p>
            <p className="mb-3 text-sm text-[#e8e0cf]/80">Bendahara dan pengurus DKM masuk untuk mencatat transaksi.</p>
            <Link href="/login" className="flex w-fit items-center gap-1.5 text-sm text-emas hover:underline">
              <LogInIcon className="size-4" /> Masuk pengurus
            </Link>
          </div>
        </div>
        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-[#e8e0cf]/65 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-1.5">
              <BintangDelapan className="size-3 text-emas" /> © {tahun} {masjid.nama}
            </span>
            <span>Angka di halaman ini diambil langsung dari buku kas bendahara.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
