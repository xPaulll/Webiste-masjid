"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";

/** Jeda minimum antar-penyegaran supaya fokus/tab berulang tidak membanjiri server. */
const JEDA_MINIMUM_MS = 10_000;

/**
 * Mengambil ulang data Server Component tanpa reload halaman (router.refresh):
 * - setiap `intervalDetik` selama tab sedang dilihat (null = tidak pakai interval)
 * - saat pengguna kembali ke tab / jendela ini
 * Posisi gulir dan isi form di halaman tetap terjaga.
 */
export function PenyegarOtomatis({ intervalDetik = 60 }: { intervalDetik?: number | null }) {
  const router = useRouter();

  useEffect(() => {
    let terakhir = Date.now();

    const segarkan = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - terakhir < JEDA_MINIMUM_MS) return;
      terakhir = Date.now();
      startTransition(() => router.refresh());
    };

    const id = intervalDetik ? window.setInterval(segarkan, intervalDetik * 1000) : undefined;
    document.addEventListener("visibilitychange", segarkan);
    window.addEventListener("focus", segarkan);
    return () => {
      if (id) window.clearInterval(id);
      document.removeEventListener("visibilitychange", segarkan);
      window.removeEventListener("focus", segarkan);
    };
  }, [router, intervalDetik]);

  return null;
}
