"use server";

import type { SupabaseClient } from "@supabase/supabase-js";

import { gagal, galatValidasi, pesanGalatDb, type HasilAksi } from "@/lib/aksi";
import { clientPengurus } from "@/lib/auth";
import { BUCKET_BUKTI, MASA_BERLAKU_URL_BUKTI, pathBuktiValid } from "@/lib/bukti";
import { revalidasiKas } from "@/lib/revalidasi";
import { skemaId } from "@/lib/validasi/master";
import { skemaSimpanTransaksi, type SimpanTransaksi } from "@/lib/validasi/transaksi";
import type { Database } from "@/types/database.types";

const BELUM_LOGIN = "Sesi berakhir. Silakan masuk lagi.";

type Supabase = SupabaseClient<Database>;

/** Pastikan path bukti sesuai aturan dan file-nya benar-benar ada di Storage. */
async function cekBukti(supabase: Supabase, data: SimpanTransaksi): Promise<string | null> {
  const path = data.bukti_path;
  if (!path) return null;

  if (!pathBuktiValid(path, data.id) || !path.startsWith(`${data.pos_kas_id}/`)) {
    return "Lokasi file bukti tidak valid.";
  }

  const folder = path.slice(0, path.lastIndexOf("/"));
  const namaFile = path.slice(path.lastIndexOf("/") + 1);
  const { data: daftar, error } = await supabase.storage
    .from(BUCKET_BUKTI)
    .list(folder, { search: namaFile, limit: 5 });
  if (error || !daftar?.some((f) => f.name === namaFile)) {
    return "File bukti belum terupload. Coba upload ulang.";
  }
  return null;
}

async function hapusFile(supabase: Supabase, path: string | null | undefined) {
  if (!path) return;
  await supabase.storage.from(BUCKET_BUKTI).remove([path]);
}

function kolomTransaksi(data: SimpanTransaksi) {
  return {
    jenis: data.jenis,
    pos_kas_id: data.pos_kas_id,
    kategori_id: data.kategori_id,
    tanggal: data.tanggal,
    nominal: data.nominal,
    keterangan: data.keterangan,
    nama_donatur: data.jenis === "masuk" ? data.nama_donatur || null : null,
  };
}

export async function tambahTransaksi(input: unknown): Promise<HasilAksi> {
  const hasil = skemaSimpanTransaksi.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);
  const data = hasil.data;

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);
  const { supabase } = sesi;

  const galatBukti = await cekBukti(supabase, data);
  if (galatBukti) {
    await hapusFile(supabase, data.bukti_path);
    return gagal(galatBukti);
  }

  const { error } = await supabase.from("transaksi").insert({
    id: data.id,
    ...kolomTransaksi(data),
    bukti_path: data.bukti_path ?? null,
  });

  if (error) {
    // Jangan tinggalkan file yatim di Storage.
    await hapusFile(supabase, data.bukti_path);
    if (error.code === "23505") return gagal("Transaksi ini sudah tersimpan.");
    return gagal(pesanGalatDb(error));
  }

  revalidasiKas();
  return { ok: true, pesan: data.jenis === "masuk" ? "Pemasukan tersimpan." : "Pengeluaran tersimpan." };
}

export async function ubahTransaksi(input: unknown): Promise<HasilAksi> {
  const hasil = skemaSimpanTransaksi.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);
  const data = hasil.data;

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);
  const { supabase } = sesi;

  const { data: lama, error: galatLama } = await supabase
    .from("transaksi")
    .select("bukti_path, transfer_id, deleted_at")
    .eq("id", data.id)
    .maybeSingle();
  if (galatLama) return gagal(pesanGalatDb(galatLama));
  if (!lama || lama.deleted_at) return gagal("Transaksi tidak ditemukan atau sudah dihapus.");
  if (lama.transfer_id) return gagal("Transaksi transfer tidak bisa diubah. Hapus lalu buat transfer baru.");

  const galatBukti = await cekBukti(supabase, data);
  if (galatBukti) {
    if (data.bukti_path !== lama.bukti_path) await hapusFile(supabase, data.bukti_path);
    return gagal(galatBukti);
  }

  const buktiBaru = data.bukti_path === undefined ? lama.bukti_path : data.bukti_path;

  const { data: diubah, error } = await supabase
    .from("transaksi")
    .update({ ...kolomTransaksi(data), bukti_path: buktiBaru })
    .eq("id", data.id)
    .is("deleted_at", null)
    .select("id");

  if (error || !diubah?.length) {
    if (data.bukti_path && data.bukti_path !== lama.bukti_path) await hapusFile(supabase, data.bukti_path);
    return gagal(error ? pesanGalatDb(error) : "Transaksi tidak ditemukan.");
  }

  // Bukti lama diganti/dihapus: buang file lamanya.
  if (lama.bukti_path && lama.bukti_path !== buktiBaru) await hapusFile(supabase, lama.bukti_path);

  revalidasiKas();
  return { ok: true, pesan: "Transaksi diperbarui." };
}

/** Soft delete. Untuk transaksi transfer, kedua kakinya ikut terhapus. */
export async function hapusTransaksi(id: unknown): Promise<HasilAksi> {
  const idValid = skemaId.safeParse(id);
  if (!idValid.success) return galatValidasi(idValid.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);
  const { supabase } = sesi;

  const { data: trx, error: galatAmbil } = await supabase
    .from("transaksi")
    .select("transfer_id, deleted_at")
    .eq("id", idValid.data)
    .maybeSingle();
  if (galatAmbil) return gagal(pesanGalatDb(galatAmbil));
  if (!trx || trx.deleted_at) return gagal("Transaksi tidak ditemukan atau sudah dihapus.");

  if (trx.transfer_id) {
    const { error } = await supabase.rpc("hapus_transfer", { p_transfer_id: trx.transfer_id });
    if (error) return gagal(pesanGalatDb(error));
    revalidasiKas();
    return { ok: true, pesan: "Transfer dihapus (kedua sisi)." };
  }

  const { data: dihapus, error } = await supabase
    .from("transaksi")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", idValid.data)
    .is("deleted_at", null)
    .select("id");
  if (error) return gagal(pesanGalatDb(error));
  if (!dihapus?.length) return gagal("Transaksi tidak ditemukan atau sudah dihapus.");

  revalidasiKas();
  return { ok: true, pesan: "Transaksi dihapus." };
}

/** Signed URL bukti nota, berlaku 1 jam. Hanya untuk pengurus. */
export async function ambilUrlBukti(id: unknown): Promise<HasilAksi<{ url: string; pdf: boolean }>> {
  const idValid = skemaId.safeParse(id);
  if (!idValid.success) return galatValidasi(idValid.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { data: trx, error } = await sesi.supabase
    .from("transaksi")
    .select("bukti_path")
    .eq("id", idValid.data)
    .maybeSingle();
  if (error) return gagal(pesanGalatDb(error));
  if (!trx?.bukti_path) return gagal("Transaksi ini tidak punya bukti.");

  const { data, error: galatUrl } = await sesi.supabase.storage
    .from(BUCKET_BUKTI)
    .createSignedUrl(trx.bukti_path, MASA_BERLAKU_URL_BUKTI);
  if (galatUrl || !data) return gagal("Bukti tidak bisa dibuka. File mungkin sudah tidak ada.");

  return { ok: true, data: { url: data.signedUrl, pdf: trx.bukti_path.endsWith(".pdf") } };
}
