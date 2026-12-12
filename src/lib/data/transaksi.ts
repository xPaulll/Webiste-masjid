import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Jenis } from "@/lib/validasi/master";
import { type FilterTransaksi, UKURAN_HALAMAN } from "@/lib/validasi/transaksi";

export type BarisTransaksi = {
  id: string;
  jenis: Jenis;
  tanggal: string;
  nominal: number;
  keterangan: string;
  nama_donatur: string | null;
  ada_bukti: boolean;
  transfer_id: string | null;
  pos_kas: string;
  kategori: string;
};

/** Escape karakter wildcard LIKE supaya pencarian literal. */
function escapeLike(teks: string) {
  return teks.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function getDaftarTransaksi(filter: FilterTransaksi) {
  const supabase = await createClient();
  const dari = (filter.hal - 1) * UKURAN_HALAMAN;

  let query = supabase
    .from("transaksi")
    .select(
      "id, jenis, tanggal, nominal, keterangan, nama_donatur, bukti_path, transfer_id, pos_kas(nama), kategori(nama)",
      { count: "exact" },
    )
    .is("deleted_at", null);

  if (filter.dari) query = query.gte("tanggal", filter.dari);
  if (filter.sampai) query = query.lte("tanggal", filter.sampai);
  if (filter.pos) query = query.eq("pos_kas_id", filter.pos);
  if (filter.kategori) query = query.eq("kategori_id", filter.kategori);
  if (filter.jenis) query = query.eq("jenis", filter.jenis);
  if (filter.q) query = query.ilike("keterangan", `%${escapeLike(filter.q)}%`);

  const { data, count, error } = await query
    .order("tanggal", { ascending: false })
    .order("created_at", { ascending: false })
    .range(dari, dari + UKURAN_HALAMAN - 1);

  // Halaman di luar jangkauan (mis. setelah filter berubah) -> kosong, bukan error.
  if (error && error.code !== "PGRST103") throw new Error(`Gagal memuat transaksi: ${error.message}`);

  const baris: BarisTransaksi[] = (data ?? []).map((t) => ({
    id: t.id,
    jenis: t.jenis,
    tanggal: t.tanggal,
    nominal: Number(t.nominal),
    keterangan: t.keterangan,
    nama_donatur: t.nama_donatur,
    ada_bukti: Boolean(t.bukti_path),
    transfer_id: t.transfer_id,
    pos_kas: t.pos_kas?.nama ?? "-",
    kategori: t.kategori?.nama ?? "-",
  }));

  const total = count ?? 0;
  return { baris, total, jumlahHalaman: Math.max(1, Math.ceil(total / UKURAN_HALAMAN)) };
}
