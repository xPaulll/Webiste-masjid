import { ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Logo masjid dari pengaturan. Kalau belum ada logo yang diunggah,
 * tidak menampilkan apa-apa (cukup nama masjid), kecuali `tampilkanKosong`
 * diisi, misalnya untuk pratinjau di halaman Pengaturan.
 */
export function LogoMasjid({
  logoUrl,
  nama,
  className,
  tampilkanKosong = false,
}: {
  logoUrl: string | null;
  nama: string;
  className?: string;
  tampilkanKosong?: boolean;
}) {
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL Storage dinamis, tidak perlu optimasi
      <img
        src={logoUrl}
        alt={`Logo ${nama}`}
        className={cn("size-10 shrink-0 rounded-lg object-contain", className)}
      />
    );
  }
  if (!tampilkanKosong) return null;
  return (
    <div
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg border border-dashed text-muted-foreground",
        className,
      )}
    >
      <ImageIcon className="size-1/3" />
    </div>
  );
}
