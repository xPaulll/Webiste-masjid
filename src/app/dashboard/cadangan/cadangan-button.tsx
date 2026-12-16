"use client";

import { CloudUploadIcon, Loader2Icon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function TombolCadangan() {
  const [jalan, setJalan] = useState(false);
  const [pesan, setPesan] = useState("");

  async function cadangkan() {
    setJalan(true);
    setPesan("");
    try {
      const response = await fetch("/api/cadangan/mingguan", { method: "POST" });
      const body = await response.json() as { ok?: boolean; pesan?: string; periode?: { dari: string; sampai: string } };
      setPesan(response.ok && body.ok ? `Cadangan pekan ${body.periode?.dari} s.d. ${body.periode?.sampai} sudah masuk ke Drive.` : body.pesan ?? "Cadangan gagal. Coba lagi.");
    } catch {
      setPesan("Tidak bisa terhubung. Coba lagi.");
    } finally {
      setJalan(false);
    }
  }

  return <div className="flex flex-col items-start gap-3"><Button type="button" disabled={jalan} onClick={cadangkan}>{jalan ? <Loader2Icon className="animate-spin" /> : <CloudUploadIcon />} Cadangkan pekan terakhir</Button>{pesan && <p role="status" className="text-sm text-muted-foreground">{pesan}</p>}</div>;
}
