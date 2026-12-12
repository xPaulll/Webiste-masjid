import type { PostgrestError } from "@supabase/supabase-js";
import type { z } from "zod";

/** Bentuk hasil semua Server Action, supaya client bisa menampilkan toast. */
export type HasilAksi<T = undefined> =
  | { ok: true; pesan?: string; data?: T }
  | { ok: false; pesan: string; galatField?: Record<string, string[]> };

export function gagal(pesan: string, galatField?: Record<string, string[]>): HasilAksi<never> {
  return { ok: false, pesan, galatField };
}

export function galatValidasi(error: z.ZodError): HasilAksi<never> {
  const galatField: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const kunci = issue.path.join(".") || "_";
    (galatField[kunci] ??= []).push(issue.message);
  }
  const pertama = error.issues[0]?.message ?? "Data tidak valid";
  return { ok: false, pesan: pertama, galatField };
}

/** Terjemahkan error Postgres/PostgREST ke pesan yang bisa dibaca pengurus. */
export function pesanGalatDb(error: Pick<PostgrestError, "code" | "message">): string {
  switch (error.code) {
    case "P0001":
      // Pesan dari RAISE EXCEPTION di trigger/RPC sudah berbahasa Indonesia.
      return error.message;
    case "23505":
      return "Data dengan nama yang sama sudah ada.";
    case "23503":
      return "Data terkait tidak ditemukan atau masih dipakai.";
    case "23514":
      return "Data tidak memenuhi aturan (cek nominal, panjang teks, atau format).";
    case "42501":
      return "Anda tidak punya akses untuk melakukan ini.";
    case "PGRST116":
      return "Data tidak ditemukan.";
    default:
      return "Terjadi kesalahan pada server. Coba lagi.";
  }
}
