"use server";

import { gagal, galatValidasi, pesanGalatDb, type HasilAksi } from "@/lib/aksi";
import { clientPengurus } from "@/lib/auth";
import { revalidasiKas } from "@/lib/revalidasi";
import { skemaTransfer } from "@/lib/validasi/transaksi";

export async function buatTransfer(input: unknown): Promise<HasilAksi> {
  const hasil = skemaTransfer.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal("Sesi berakhir. Silakan masuk lagi.");

  // Atomik di database: 2 transaksi dengan transfer_id yang sama.
  const { error } = await sesi.supabase.rpc("buat_transfer", {
    p_pos_asal: hasil.data.pos_asal,
    p_pos_tujuan: hasil.data.pos_tujuan,
    p_nominal: hasil.data.nominal,
    p_tanggal: hasil.data.tanggal,
    p_keterangan: hasil.data.keterangan,
  });
  if (error) return gagal(pesanGalatDb(error));

  revalidasiKas();
  return { ok: true, pesan: "Transfer berhasil dicatat." };
}
