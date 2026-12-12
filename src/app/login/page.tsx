import type { Metadata } from "next";
import Link from "next/link";

import { LogoMasjid } from "@/components/logo-masjid";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getIdentitasMasjid } from "@/lib/masjid";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk Pengurus" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const [{ next, galat }, masjid] = await Promise.all([searchParams, getIdentitasMasjid()]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <div className="absolute top-3 right-3">
        <ThemeToggle />
      </div>

      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link href="/" className="flex items-center gap-3 self-center">
          <LogoMasjid logoUrl={masjid.logoUrl} nama={masjid.nama} />
          <span className="text-lg font-semibold">{masjid.nama}</span>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Masuk Pengurus</CardTitle>
            <CardDescription>Khusus bendahara dan pengurus DKM.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {galat === "tautan" && (
              <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                Tautan dari email tidak valid atau sudah kedaluwarsa. Minta admin mengirim ulang.
              </p>
            )}
            <LoginForm next={typeof next === "string" ? next : undefined} />
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Belum punya akun atau lupa password? Hubungi admin masjid.
        </p>
        <Link
          href="/"
          className="text-center text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Lihat laporan kas publik
        </Link>
      </div>
    </main>
  );
}
