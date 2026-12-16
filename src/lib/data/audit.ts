import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import type { Database, Json } from "@/types/database.types";

export const UKURAN_HALAMAN_AUDIT = 25;

export const TABEL_AUDIT = {
  transaksi: "Transaksi",
  pos_kas: "Pos kas",
  kategori: "Kategori",
  pengaturan: "Pengaturan",
  jadwal_imam: "Jadwal Imam",
  kurban_peserta: "Peserta Kurban",
} as const;

export const AKSI_AUDIT = {
  insert: "Ditambah",
  update: "Diubah",
  delete: "Dihapus",
} as const satisfies Record<Database["public"]["Enums"]["aksi_audit"], string>;

export const skemaFilterAudit = z.object({
  tabel: z.enum(Object.keys(TABEL_AUDIT) as [keyof typeof TABEL_AUDIT]).optional().catch(undefined),
  aksi: z.enum(["insert", "update", "delete"]).optional().catch(undefined),
  hal: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export type FilterAudit = z.infer<typeof skemaFilterAudit>;

export type Rekaman = Record<string, Json | undefined>;

export type BarisAudit = {
  id: string;
  tabel: string;
  aksi: Database["public"]["Enums"]["aksi_audit"];
  recordId: string;
  lama: Rekaman | null;
  baru: Rekaman | null;
  waktu: string;
  pengguna: string;
};

function keRekaman(j: Json | null): Rekaman | null {
  return j && typeof j === "object" && !Array.isArray(j) ? (j as Rekaman) : null;
}

export async function getDaftarAudit(filter: FilterAudit) {
  const supabase = await createClient();
  const dari = (filter.hal - 1) * UKURAN_HALAMAN_AUDIT;

  let q = supabase
    .from("audit_log")
    .select("id, tabel, record_id, aksi, data_lama, data_baru, user_id, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(dari, dari + UKURAN_HALAMAN_AUDIT - 1);
  if (filter.tabel) q = q.eq("tabel", filter.tabel);
  if (filter.aksi) q = q.eq("aksi", filter.aksi);

  const [{ data, count, error }, profil, pos, kategori] = await Promise.all([
    q,
    supabase.from("profiles").select("id, nama_lengkap"),
    supabase.from("pos_kas").select("id, nama"),
    supabase.from("kategori").select("id, nama"),
  ]);
  // PGRST103: halaman melewati jumlah data → anggap kosong.
  if (error && error.code !== "PGRST103") throw new Error(`Gagal memuat riwayat: ${error.message}`);

  const namaPengguna = new Map((profil.data ?? []).map((p) => [p.id, p.nama_lengkap]));
  const nama = new Map<string, string>([
    ...(pos.data ?? []).map((p) => [p.id, p.nama] as const),
    ...(kategori.data ?? []).map((k) => [k.id, k.nama] as const),
  ]);

  const baris: BarisAudit[] = (data ?? []).map((a) => ({
    id: a.id,
    tabel: a.tabel,
    aksi: a.aksi,
    recordId: a.record_id,
    lama: keRekaman(a.data_lama),
    baru: keRekaman(a.data_baru),
    waktu: a.created_at,
    pengguna: a.user_id ? namaPengguna.get(a.user_id) || "Pengurus" : "Sistem",
  }));

  const total = count ?? 0;
  return {
    baris,
    total,
    jumlahHalaman: Math.max(1, Math.ceil(total / UKURAN_HALAMAN_AUDIT)),
    namaReferensi: Object.fromEntries(nama),
  };
}
