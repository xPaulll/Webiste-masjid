"use client";

import { TriangleAlertIcon } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <EmptyState
      icon={TriangleAlertIcon}
      judul="Terjadi kesalahan"
      deskripsi={
        <>
          Data tidak bisa dimuat. Periksa koneksi internet lalu coba lagi.
          {error.digest && <span className="mt-1 block text-xs">Kode: {error.digest}</span>}
        </>
      }
      aksi={<Button onClick={reset}>Coba lagi</Button>}
    />
  );
}
