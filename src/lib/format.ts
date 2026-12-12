import { TZDate } from "@date-fns/tz";
import { format, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";

export const ZONA_WAKTU = "Asia/Jakarta";

const formatterRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 1500000 -> "Rp 1.500.000" */
export function formatRupiah(nilai: number | string | null | undefined): string {
  const angka = Number(nilai ?? 0);
  return formatterRupiah.format(Number.isFinite(angka) ? angka : 0);
}

const formatterAngka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** 1500000 -> "1.500.000" (untuk input nominal) */
export function formatAngka(nilai: number): string {
  return formatterAngka.format(nilai);
}

/** "1.500.000" -> 1500000. Mengabaikan semua karakter selain digit. */
export function parseAngka(teks: string): number {
  const digit = teks.replace(/\D/g, "");
  return digit ? Number(digit) : 0;
}

/** Tanggal hari ini di Asia/Jakarta, format yyyy-MM-dd. */
export function hariIni(): string {
  return format(TZDate.tz(ZONA_WAKTU), "yyyy-MM-dd");
}

/** Sekarang di Asia/Jakarta (untuk perhitungan bulan berjalan, dsb.). */
export function sekarangJakarta(): TZDate {
  return TZDate.tz(ZONA_WAKTU);
}

/** "2026-12-08" -> "8 Desember 2026" */
export function formatTanggal(tanggal: string | Date, pola = "d MMMM yyyy"): string {
  const d = typeof tanggal === "string" ? parseISO(tanggal) : tanggal;
  return format(d, pola, { locale: localeId });
}

/** "2026-12-08" -> "8 Des 2026" */
export function formatTanggalPendek(tanggal: string | Date): string {
  return formatTanggal(tanggal, "d MMM yyyy");
}

/** Timestamp (timestamptz) -> "8 Des 2026, 14.30" dalam WIB. */
export function formatWaktu(timestamp: string): string {
  return format(new TZDate(timestamp, ZONA_WAKTU), "d MMM yyyy, HH.mm", { locale: localeId });
}

/** "2026-12-01" -> "Desember 2026" */
export function formatBulan(tanggal: string | Date): string {
  return formatTanggal(tanggal, "MMMM yyyy");
}
