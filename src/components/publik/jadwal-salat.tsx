import { CloudMoonIcon, MoonIcon, SunDimIcon, SunIcon, SunriseIcon } from "lucide-react";

import type { JadwalSalat, WaktuSalat } from "@/lib/jadwal-salat";
import { cn } from "@/lib/utils";

const IKON: Record<WaktuSalat["kunci"], typeof SunIcon> = {
  subuh: SunriseIcon,
  zuhur: SunIcon,
  asar: SunDimIcon,
  magrib: CloudMoonIcon,
  isya: MoonIcon,
};

export function KartuJadwalSalat({ jadwal }: { jadwal: JadwalSalat }) {
  return (
    <section
      id="jadwal"
      aria-labelledby="judul-jadwal"
      className="scroll-mt-28 rounded-2xl border bg-card p-4 shadow-[0_20px_50px_-30px_rgb(23_58_45/0.45)] md:p-6"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h2 id="judul-jadwal" className="font-display text-xl font-medium">
          Jadwal salat hari ini
        </h2>
        <p className="text-sm text-muted-foreground">
          {jadwal.tanggalMasehi} · <span className="text-emas-teks">{jadwal.tanggalHijriah}</span>
        </p>
      </div>

      <ol className="grid grid-cols-5 gap-1.5 md:gap-3">
        {jadwal.waktu.map((w) => {
          const Ikon = IKON[w.kunci];
          return (
            <li
              key={w.kunci}
              aria-current={w.berikutnya ? "time" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-1 rounded-xl border border-transparent bg-muted/60 px-1 py-3 text-center md:gap-1.5 md:py-5",
                w.berikutnya && "border-emas bg-card ring-1 ring-emas",
              )}
            >
              {w.berikutnya && (
                <span className="absolute -top-2.5 rounded-full bg-emas px-2 py-0.5 text-[10px] font-semibold text-white">
                  Berikutnya
                </span>
              )}
              <Ikon className="size-4 text-emas-teks md:size-5" aria-hidden />
              <span className="text-xs text-muted-foreground md:text-sm">{w.nama}</span>
              <span className="font-display text-base font-medium tabular-nums md:text-2xl">{w.jam}</span>
            </li>
          );
        })}
      </ol>

      <p className="mt-3 text-xs text-muted-foreground">
        {jadwal.semuaLewat ? "Waktu Isya sudah masuk. " : ""}
        Hasil hitungan astronomi (Subuh 20°, Isya 18°, ihtiyat 2 menit). Patokan tetap azan di masjid.
      </p>
    </section>
  );
}
