"use client";

import { SearchIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { hariIni } from "@/lib/format";

const KELAS_INPUT =
  "h-9 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

type Mode = "bulan" | "rentang";

export function FormPeriode({
  awal,
  opsiPos,
}: {
  awal: { mode: Mode; bulan: string; dari: string; sampai: string; pos: string };
  opsiPos: { id: string; nama: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [memuat, mulai] = useTransition();
  const [mode, setMode] = useState<Mode>(awal.mode);
  const [bulan, setBulan] = useState(awal.bulan);
  const [dari, setDari] = useState(awal.dari);
  const [sampai, setSampai] = useState(awal.sampai);
  const [pos, setPos] = useState(awal.pos);
  const hari = hariIni();

  function tampilkan(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (mode === "bulan") {
      q.set("bulan", bulan);
    } else {
      if (!dari || !sampai || dari > sampai) {
        toast.error("Tanggal awal harus sebelum atau sama dengan tanggal akhir.");
        return;
      }
      q.set("dari", dari);
      q.set("sampai", sampai);
    }
    if (pos) q.set("pos", pos);
    mulai(() => router.push(`${pathname}?${q.toString()}`));
  }

  return (
    <form onSubmit={tampilkan} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <ToggleGroup
        type="single"
        variant="outline"
        value={mode}
        onValueChange={(v) => v && setMode(v as Mode)}
        className="w-full sm:w-auto"
        aria-label="Jenis periode"
      >
        <ToggleGroupItem value="bulan" className="flex-1 sm:flex-none">
          Bulanan
        </ToggleGroupItem>
        <ToggleGroupItem value="rentang" className="flex-1 sm:flex-none">
          Rentang tanggal
        </ToggleGroupItem>
      </ToggleGroup>

      <div className="grid grid-cols-2 items-end gap-3 sm:flex">
        {mode === "bulan" ? (
          <label className="col-span-2 flex flex-col gap-1.5 text-sm font-medium sm:w-44">
            Bulan
            <input
              type="month"
              value={bulan}
              min="2000-01"
              max={hari.slice(0, 7)}
              required
              onChange={(e) => setBulan(e.target.value)}
              className={KELAS_INPUT}
            />
          </label>
        ) : (
          <>
            <label className="flex flex-col gap-1.5 text-sm font-medium sm:w-40">
              Dari
              <input
                type="date"
                value={dari}
                min="2000-01-01"
                max={hari}
                required
                onChange={(e) => setDari(e.target.value)}
                className={KELAS_INPUT}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium sm:w-40">
              Sampai
              <input
                type="date"
                value={sampai}
                min="2000-01-01"
                max={hari}
                required
                onChange={(e) => setSampai(e.target.value)}
                className={KELAS_INPUT}
              />
            </label>
          </>
        )}
        <label className="col-span-2 flex flex-col gap-1.5 text-sm font-medium sm:w-56">
          Pos kas
          <select value={pos} onChange={(e) => setPos(e.target.value)} className={KELAS_INPUT}>
            <option value="">Semua pos kas</option>
            {opsiPos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" size="lg" disabled={memuat} className="col-span-2 sm:col-span-1">
          <SearchIcon /> {memuat ? "Memuat…" : "Tampilkan"}
        </Button>
      </div>
    </form>
  );
}
