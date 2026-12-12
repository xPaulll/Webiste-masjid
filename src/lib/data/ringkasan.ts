import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { endOfMonth, format, parseISO } from "date-fns";

import { hariIni } from "@/lib/format";
import type { Jenis } from "@/lib/validasi/master";
import type { Database } from "@/types/database.types";

/**
 * Query ringkasan yang dipakai dashboard pengurus dan halaman publik.
 * Semuanya lewat RPC publik_* (kolom aman), jadi aman dipanggil dengan client anon.
 */
type Supabase = SupabaseClient<Database>;

export type SaldoPos = { id: string; nama: string; aktif: boolean; saldo: number };
export type TitikBulanan = { bulan: string; masuk: number; keluar: number };
export type RingkasanPeriode = { saldoAwal: number; masuk: number; keluar: number; saldoAkhir: number };
export type TransaksiPublik = {
  tanggal: string;
  pos_kas: string;
  kategori: string;
  jenis: Jenis;
  nominal: number;
  keterangan: string;
};

export async function getSaldoPos(supabase: Supabase): Promise<SaldoPos[]> {
  const { data, error } = await supabase.rpc("publik_saldo_pos");
  if (error) throw new Error(`Gagal memuat saldo: ${error.message}`);
  return (data ?? []).map((p) => ({ id: p.id, nama: p.nama, aktif: p.aktif, saldo: Number(p.saldo) }));
}

export async function getTrenBulanan(supabase: Supabase, jumlahBulan = 12, posKasId?: string): Promise<TitikBulanan[]> {
  const { data, error } = await supabase.rpc("publik_ringkasan_bulanan", {
    p_jumlah_bulan: jumlahBulan,
    p_pos_kas_id: posKasId,
  });
  if (error) throw new Error(`Gagal memuat tren bulanan: ${error.message}`);
  return (data ?? []).map((r) => ({ bulan: r.bulan, masuk: Number(r.total_masuk), keluar: Number(r.total_keluar) }));
}

export async function getRingkasanPeriode(
  supabase: Supabase,
  dari: string,
  sampai: string,
  posKasId?: string,
): Promise<RingkasanPeriode> {
  const { data, error } = await supabase
    .rpc("publik_ringkasan_periode", { p_dari: dari, p_sampai: sampai, p_pos_kas_id: posKasId })
    .single();
  if (error) throw new Error(`Gagal memuat ringkasan periode: ${error.message}`);
  return {
    saldoAwal: Number(data.saldo_awal),
    masuk: Number(data.total_masuk),
    keluar: Number(data.total_keluar),
    saldoAkhir: Number(data.saldo_akhir),
  };
}

export async function getTransaksiPublik(
  supabase: Supabase,
  opsi: { dari?: string; sampai?: string; posKasId?: string; batas?: number; urutNaik?: boolean } = {},
): Promise<TransaksiPublik[]> {
  const { data, error } = await supabase.rpc("publik_transaksi", {
    p_dari: opsi.dari,
    p_sampai: opsi.sampai,
    p_pos_kas_id: opsi.posKasId,
    p_batas: opsi.batas ?? 1000,
    p_urut_naik: opsi.urutNaik ?? false,
  });
  if (error) throw new Error(`Gagal memuat transaksi: ${error.message}`);
  return (data ?? []).map((t) => ({ ...t, nominal: Number(t.nominal) }));
}

/** Rentang bulan (yyyy-MM-dd) untuk "yyyy-MM"; default bulan berjalan (WIB). */
export function rentangBulan(bulan?: string): { dari: string; sampai: string; bulan: string } {
  const kunci = bulan && /^\d{4}-(0[1-9]|1[0-2])$/.test(bulan) ? bulan : hariIni().slice(0, 7);
  const dari = `${kunci}-01`;
  const sampai = format(endOfMonth(parseISO(dari)), "yyyy-MM-dd");
  return { dari, sampai, bulan: kunci };
}
