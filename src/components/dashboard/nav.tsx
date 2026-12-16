"use client";

import {
  ArrowLeftRightIcon,
  CloudUploadIcon,
  FileTextIcon,
  GlobeIcon,
  HistoryIcon,
  HeartHandshakeIcon,
  UserRoundIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  MenuIcon,
  PlusIcon,
  ReceiptTextIcon,
  SettingsIcon,
  TagsIcon,
  WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type ItemNav = { href: string; label: string; icon: LucideIcon };

export const NAV_UTAMA: ItemNav[] = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboardIcon },
  { href: "/dashboard/transaksi", label: "Transaksi", icon: ReceiptTextIcon },
  { href: "/dashboard/transfer", label: "Transfer", icon: ArrowLeftRightIcon },
  { href: "/dashboard/laporan", label: "Laporan", icon: FileTextIcon },
];

export const NAV_KELOLA: ItemNav[] = [
  { href: "/dashboard/pos-kas", label: "Pos Kas", icon: WalletIcon },
  { href: "/dashboard/kategori", label: "Kategori", icon: TagsIcon },
  { href: "/dashboard/kurban", label: "Kurban", icon: HeartHandshakeIcon },
  { href: "/dashboard/jadwal-imam", label: "Jadwal Imam", icon: UserRoundIcon },
  { href: "/dashboard/cadangan", label: "Cadangan Drive", icon: CloudUploadIcon },
  { href: "/dashboard/audit", label: "Riwayat Perubahan", icon: HistoryIcon },
  { href: "/dashboard/pengaturan", label: "Pengaturan", icon: SettingsIcon },
];

function aktif(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  // /dashboard/transaksi/baru punya tombol sendiri di nav bawah.
  if (href === "/dashboard/transaksi" && pathname === "/dashboard/transaksi/baru") return false;
  return pathname === href || pathname.startsWith(href + "/");
}

function LinkNav({ item, onClick }: { item: ItemNav; onClick?: () => void }) {
  const pathname = usePathname();
  const isAktif = aktif(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={isAktif ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        isAktif && "bg-muted text-foreground",
      )}
    >
      <Icon className="size-4" />
      {item.label}
    </Link>
  );
}

function DaftarNav({ onNavigasi }: { onNavigasi?: () => void }) {
  return (
    <nav className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        {NAV_UTAMA.map((item) => (
          <LinkNav key={item.href} item={item} onClick={onNavigasi} />
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <p className="px-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Kelola
        </p>
        {NAV_KELOLA.map((item) => (
          <LinkNav key={item.href} item={item} onClick={onNavigasi} />
        ))}
        <Link
          href="/"
          onClick={onNavigasi}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <GlobeIcon className="size-4" />
          Halaman Publik
        </Link>
      </div>
    </nav>
  );
}

/** Sidebar untuk layar md ke atas. */
export function Sidebar() {
  return (
    <div className="flex flex-col gap-4 p-3">
      <Button asChild size="lg" className="h-10 justify-start gap-2">
        <Link href="/dashboard/transaksi/baru">
          <PlusIcon /> Catat Transaksi
        </Link>
      </Button>
      <DaftarNav />
    </div>
  );
}

/** Navigasi bawah untuk HP. */
export function NavBawah() {
  const pathname = usePathname();
  const [bukaMenu, setBukaMenu] = useState(false);
  const menuAktif = NAV_KELOLA.some((item) => aktif(pathname, item.href));

  const itemBawah = [NAV_UTAMA[0], NAV_UTAMA[1]];
  const itemKanan = [NAV_UTAMA[3]];

  const kelasItem = (isAktif: boolean) =>
    cn(
      "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground",
      isAktif && "text-primary",
    );

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-backdrop-filter:bg-background/80 md:hidden"
    >
      <div className="mx-auto flex h-16 max-w-md items-stretch px-1">
        {itemBawah.map((item) => {
          const Icon = item.icon;
          const isAktif = aktif(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} className={kelasItem(isAktif)} aria-current={isAktif ? "page" : undefined}>
              <Icon className="size-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <div className="flex flex-1 items-center justify-center">
          <Link
            href="/dashboard/transaksi/baru"
            aria-label="Catat transaksi baru"
            className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform active:scale-95"
          >
            <PlusIcon className="size-6" />
          </Link>
        </div>

        {itemKanan.map((item) => {
          const Icon = item.icon;
          const isAktif = aktif(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} className={kelasItem(isAktif)} aria-current={isAktif ? "page" : undefined}>
              <Icon className="size-5" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <Sheet open={bukaMenu} onOpenChange={setBukaMenu}>
          <SheetTrigger className={kelasItem(menuAktif || aktif(pathname, "/dashboard/transfer"))}>
            <MenuIcon className="size-5" />
            <span>Lainnya</span>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-2xl pb-[calc(env(safe-area-inset-bottom)+1rem)]">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <div className="px-4">
              <DaftarNav onNavigasi={() => setBukaMenu(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
