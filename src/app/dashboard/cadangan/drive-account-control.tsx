"use client";

import { Link2Icon, UnlinkIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function DriveAccountControl({ email, siap }: { email: string | null; siap: boolean }) {
  const router = useRouter();
  const [jalan, setJalan] = useState(false);
  const [pesan, setPesan] = useState("");

  async function putuskan() {
    if (!window.confirm("Putuskan sambungan Google Drive? File cadangan yang sudah ada tidak akan dihapus.")) return;
    setJalan(true);
    setPesan("");
    try {
      const response = await fetch("/api/integrasi/google-drive/disconnect", { method: "POST" });
      const hasil = await response.json() as { pesan?: string };
      if (!response.ok) throw new Error(hasil.pesan || "Sambungan gagal diputus.");
      router.refresh();
    } catch (error) {
      setPesan(error instanceof Error ? error.message : "Sambungan gagal diputus.");
    } finally {
      setJalan(false);
    }
  }

  if (email) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground">Terhubung sebagai <strong className="font-medium text-foreground">{email}</strong></span>
        <Button type="button" variant="outline" size="sm" disabled={jalan} onClick={putuskan}>
          <UnlinkIcon /> Putuskan akun
        </Button>
        {pesan && <p role="status" className="w-full text-sm text-destructive">{pesan}</p>}
      </div>
    );
  }

  return siap ? (
    <Button asChild>
      <Link href="/api/integrasi/google-drive/connect"><Link2Icon /> Hubungkan akun Google Drive</Link>
    </Button>
  ) : (
    <div className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
      Untuk menghubungkan akun, siapkan <code>GOOGLE_OAUTH_CLIENT_ID</code>, <code>GOOGLE_OAUTH_CLIENT_SECRET</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code>, dan <code>GOOGLE_TOKEN_ENCRYPTION_KEY</code> di Vercel.
    </div>
  );
}
