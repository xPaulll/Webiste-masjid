import { cn } from "@/lib/utils";

/** Bintang segi delapan (dua persegi diputar 45°), motif khas ornamen masjid. */
export function BintangDelapan({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-4", className)} fill="currentColor">
      <path d="M12 1.5 14.9 5.1 19.4 4.6 18.9 9.1 22.5 12 18.9 14.9 19.4 19.4 14.9 18.9 12 22.5 9.1 18.9 4.6 19.4 5.1 14.9 1.5 12 5.1 9.1 4.6 4.6 9.1 5.1Z" />
    </svg>
  );
}

/** Garis emas dengan bintang di tengah, pemisah di bawah judul. */
export function Pemisah({ className, rata = "kiri" }: { className?: string; rata?: "kiri" | "tengah" }) {
  return (
    <div aria-hidden className={cn("flex items-center gap-2 text-emas", rata === "tengah" && "justify-center", className)}>
      <span className="h-px w-10 bg-current opacity-60" />
      <BintangDelapan className="size-3" />
      <span className="h-px w-10 bg-current opacity-60" />
    </div>
  );
}

/** Pola geometris tipis untuk latar seksi gelap. */
export function PolaGeometris({ className }: { className?: string }) {
  return (
    <svg aria-hidden className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <defs>
        <pattern id="pola-bintang" width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="16" y="16" width="24" height="24" />
            <rect x="16" y="16" width="24" height="24" transform="rotate(45 28 28)" />
            <circle cx="28" cy="28" r="5" />
            <path d="M0 0 L16 16 M56 0 L40 16 M0 56 L16 40 M56 56 L40 40" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#pola-bintang)" />
    </svg>
  );
}

/** Label kecil berwarna emas di atas judul seksi. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-xs font-semibold tracking-[0.18em] text-emas-teks uppercase", className)}>{children}</p>
  );
}
