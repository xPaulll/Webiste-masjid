import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";
import type { Jenis } from "@/lib/validasi/master";

export type PosKasSaldo = {
  id: string;
  nama: string;
  deskripsi: string | null;
  aktif: boolean;
  saldo_awal: number;
  total_masuk: number;
  total_keluar: number;
  saldo: number;
};

export type OpsiPos = { id: string; nama: string; aktif: boolean };
export type OpsiKategori = { id: string; nama: string; jenis: Jenis; aktif: boolean };

/** Semua pos kas beserta saldonya (dari view v_saldo_pos). */
export const getPosKasSaldo = cache(async (): Promise<PosKasSaldo[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_saldo_pos")
    .select("*")
    .order("aktif", { ascending: false })
    .order("nama");
  if (error) throw new Error(`Gagal memuat pos kas: ${error.message}`);

  return (data ?? []).map((p) => ({
    id: p.id ?? "",
    nama: p.nama ?? "",
    deskripsi: p.deskripsi,
    aktif: p.aktif ?? false,
    saldo_awal: Number(p.saldo_awal ?? 0),
    total_masuk: Number(p.total_masuk ?? 0),
    total_keluar: Number(p.total_keluar ?? 0),
    saldo: Number(p.saldo ?? 0),
  }));
});

/** Opsi pos kas untuk form/filter. */
export const getOpsiPos = cache(async (): Promise<OpsiPos[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pos_kas")
    .select("id, nama, aktif")
    .order("created_at")
    .order("nama");
  if (error) throw new Error(`Gagal memuat pos kas: ${error.message}`);
  return data ?? [];
});

/** Kategori yang bisa dipilih pengurus (tanpa kategori sistem transfer). */
export const getOpsiKategori = cache(async (): Promise<OpsiKategori[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("kategori")
    .select("id, nama, jenis, aktif")
    .eq("sistem", false)
    .order("jenis")
    .order("created_at")
    .order("nama");
  if (error) throw new Error(`Gagal memuat kategori: ${error.message}`);
  // "Lainnya" selalu di urutan terakhir.
  return (data ?? []).toSorted(
    (a, b) => Number(a.nama === "Lainnya") - Number(b.nama === "Lainnya"),
  );
});
