"use client";

import imageCompression from "browser-image-compression";

import {
  BUCKET_BUKTI,
  type EkstensiBukti,
  MAKS_UKURAN_BUKTI,
  MIME_BUKTI,
  mimeDidukung,
} from "@/lib/bukti";
import { createClient } from "@/lib/supabase/client";

export type FileSiap = { blob: Blob; mime: keyof typeof MIME_BUKTI; ext: EkstensiBukti };

/**
 * Validasi format + ukuran, lalu kompres gambar di browser (maks ~1 MB, sisi
 * terpanjang 1920 px, JPEG). PDF tidak dikompres.
 */
export async function siapkanFileBukti(file: File): Promise<FileSiap> {
  if (!mimeDidukung(file.type)) {
    throw new Error("Format tidak didukung. Gunakan JPG, PNG, WEBP, atau PDF.");
  }

  if (file.type === "application/pdf") {
    if (file.size > MAKS_UKURAN_BUKTI) throw new Error("Ukuran PDF maksimal 5 MB.");
    return { blob: file, mime: "application/pdf", ext: "pdf" };
  }

  const hasil = await imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: "image/jpeg",
    initialQuality: 0.8,
  });

  if (hasil.size > MAKS_UKURAN_BUKTI) throw new Error("Ukuran gambar masih di atas 5 MB setelah dikompres.");
  return { blob: hasil, mime: "image/jpeg", ext: "jpg" };
}

/** Upload langsung dari browser ke bucket privat (policy: hanya pengurus). */
export async function unggahBukti(path: string, file: FileSiap, timpa: boolean) {
  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET_BUKTI).upload(path, file.blob, {
    contentType: file.mime,
    upsert: timpa,
    cacheControl: "3600",
  });
  if (error) throw new Error(`Upload bukti gagal: ${error.message}`);
}

/** Hapus file yang sudah terupload kalau penyimpanan transaksi gagal. */
export async function buangBukti(path: string) {
  const supabase = createClient();
  await supabase.storage.from(BUCKET_BUKTI).remove([path]);
}
