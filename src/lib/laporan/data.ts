import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { differenceInCalendarDays, isValid, parseISO } from "date-fns";

import {
  getRingkasanPeriode,
  getSaldoPos,
  getTransaksiPublik,
  rentangBulan,
  type RingkasanPeriode,
  type SaldoPos,
  type TransaksiPublik,
} from "@/lib/data/ringkasan";
import { formatBulan, formatTanggal, hariIni } from "@/lib/format";
import { getIdentitasMasjid, type IdentitasMasjid } from "@/lib/masjid";
import type { Database } from "@/types/database.types";

/** Batas baris per laporan; sama dengan batas RPC publik_transaksi. */
export const MAKS_BARIS_LAPORAN = 5000;
/** Periode custom paling panjang (hari). */
export const MAKS_HARI_PERIODE = 366 * 3;

export type PeriodeLaporan = { dari: string; sampai: string; label: string; bulan: string | null };

export type DataLaporan = {
  masjid: IdentitasMasjid;
  periode: PeriodeLaporan;
  pos: SaldoPos | null;
  ringkasan: RingkasanPeriode;
  transaksi: TransaksiPublik[];
  terpotong: boolean;
  dibuatPada: string;
};

type Param = Record<string, string | string[] | undefined> | URLSearchParams;

function ambil(sp: Param, kunci: string): string | undefined {
  if (sp instanceof URLSearchParams) return sp.get(kunci) ?? undefined;
  const v = sp[kunci];
  return Array.isArray(v) ? v[0] : v;
}

function tanggalValid(t: string | undefined): t is string {
  return !!t && /^\d{4}-\d{2}-\d{2}$/.test(t) && isValid(parseISO(t)) && t >= "2000-01-01";
}

/**
 * Baca periode dari query string.
 * - `dari` & `sampai` (yyyy-MM-dd) → periode custom (kalau valid)
 * - selain itu `bulan` (yyyy-MM) → satu bulan; default bulan berjalan
 */
export function bacaPeriode(sp: Param): PeriodeLaporan {
  const dari = ambil(sp, "dari");
  const sampai = ambil(sp, "sampai");
  if (tanggalValid(dari) && tanggalValid(sampai) && dari <= sampai) {
    const batasAtas = sampai > hariIni() ? hariIni() : sampai;
    if (dari <= batasAtas && differenceInCalendarDays(parseISO(batasAtas), parseISO(dari)) <= MAKS_HARI_PERIODE) {
      return {
        dari,
        sampai: batasAtas,
        label: `${formatTanggal(dari)} s.d. ${formatTanggal(batasAtas)}`,
        bulan: null,
      };
    }
  }
  const r = rentangBulan(ambil(sp, "bulan"));
  return { dari: r.dari, sampai: r.sampai, label: formatBulan(r.dari), bulan: r.bulan };
}

/** Kumpulkan semua data laporan (identitas, ringkasan, rincian) untuk PDF/Excel/tampilan. */
export async function getDataLaporan(
  supabase: SupabaseClient<Database>,
  sp: Param,
): Promise<DataLaporan & { daftarPos: SaldoPos[] }> {
  const periode = bacaPeriode(sp);
  const [masjid, daftarPos] = await Promise.all([getIdentitasMasjid(), getSaldoPos(supabase)]);
  const pos = daftarPos.find((p) => p.id === ambil(sp, "pos")) ?? null;

  const [ringkasan, transaksi] = await Promise.all([
    getRingkasanPeriode(supabase, periode.dari, periode.sampai, pos?.id),
    getTransaksiPublik(supabase, {
      dari: periode.dari,
      sampai: periode.sampai,
      posKasId: pos?.id,
      batas: MAKS_BARIS_LAPORAN,
      urutNaik: true,
    }),
  ]);

  return {
    masjid,
    periode,
    pos,
    daftarPos,
    ringkasan,
    transaksi,
    terpotong: transaksi.length >= MAKS_BARIS_LAPORAN,
    dibuatPada: new Date().toISOString(),
  };
}

/** Nama file tanpa karakter aneh, mis. "laporan-kas-umum-2026-12". */
export function namaFileLaporan(data: DataLaporan, ext: "pdf" | "xlsx"): string {
  const pos = (data.pos?.nama ?? "semua-pos")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const periode = data.periode.bulan ?? `${data.periode.dari}_${data.periode.sampai}`;
  return `laporan-${pos}-${periode}.${ext}`;
}
