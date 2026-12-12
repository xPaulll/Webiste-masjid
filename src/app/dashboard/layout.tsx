import Link from "next/link";

import { NavBawah, Sidebar } from "@/components/dashboard/nav";
import { UserMenu } from "@/components/dashboard/user-menu";
import { LogoMasjid } from "@/components/logo-masjid";
import { PenyegarOtomatis } from "@/components/penyegar-otomatis";
import { getPengurus } from "@/lib/auth";
import { getIdentitasMasjid } from "@/lib/masjid";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  // Proxy sudah mengalihkan tamu ke /login; ini lapisan kedua (verifikasi JWT di server).
  const [pengurus, masjid] = await Promise.all([getPengurus(), getIdentitasMasjid()]);

  return (
    <div className="min-h-dvh bg-muted/30 md:grid md:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r bg-background md:flex">
        <Link href="/dashboard" className="flex h-14 shrink-0 items-center gap-2.5 border-b px-4">
          <LogoMasjid logoUrl={masjid.logoUrl} nama={masjid.nama} className="size-8" />
          <span className="truncate text-sm font-semibold">{masjid.nama}</span>
        </Link>
        <Sidebar />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80 md:px-6">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5 md:hidden">
            <LogoMasjid logoUrl={masjid.logoUrl} nama={masjid.nama} className="size-8" />
            <span className="truncate text-sm font-semibold">{masjid.nama}</span>
          </Link>
          <div className="ml-auto">
            <UserMenu nama={pengurus.nama} email={pengurus.email} jabatan={pengurus.jabatan} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-28 md:px-6 md:pt-6 md:pb-10">
          {children}
        </main>
      </div>

      <NavBawah />
      <PenyegarOtomatis intervalDetik={60} />
    </div>
  );
}
