"use server";

import { gagal, galatValidasi, pesanGalatDb, type HasilAksi } from "@/lib/aksi";
import { clientPengurus } from "@/lib/auth";
import { revalidasiKas } from "@/lib/revalidasi";
import { BUCKET_ASET, skemaKataSandi, skemaLogo, skemaPengaturan, skemaProfil } from "@/lib/validasi/pengaturan";

const BELUM_LOGIN = "Sesi berakhir. Silakan masuk lagi.";

export async function simpanPengaturan(input: unknown): Promise<HasilAksi> {
  const hasil = skemaPengaturan.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { data, error } = await sesi.supabase.from("pengaturan").update(hasil.data).eq("satu_baris", true).select("id");
  if (error) return gagal(pesanGalatDb(error));
  if (!data?.length) return gagal("Data pengaturan tidak ditemukan.");

  revalidasiKas();
  return { ok: true, pesan: "Identitas masjid disimpan." };
}

/**
 * Ganti (atau hapus, kalau null) logo masjid. File baru sudah diunggah langsung
 * dari browser ke bucket aset-publik; di sini path-nya divalidasi, dicek ada,
 * disimpan, lalu file logo lama dibersihkan.
 */
export async function gantiLogo(path: unknown): Promise<HasilAksi> {
  const hasil = skemaLogo.safeParse(path);
  if (!hasil.success) return galatValidasi(hasil.error);
  const logoBaru = hasil.data;

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);
  const { supabase } = sesi;

  if (logoBaru) {
    const nama = logoBaru.slice("logo/".length);
    const { data: ada } = await supabase.storage.from(BUCKET_ASET).list("logo", { search: nama, limit: 1 });
    if (!ada?.some((f) => f.name === nama)) return gagal("File logo belum terunggah. Coba lagi.");
  }

  const { data: lama, error: galatBaca } = await supabase
    .from("pengaturan")
    .select("logo_path")
    .eq("satu_baris", true)
    .single();
  if (galatBaca) return gagal(pesanGalatDb(galatBaca));

  const { error } = await supabase.from("pengaturan").update({ logo_path: logoBaru }).eq("satu_baris", true);
  if (error) return gagal(pesanGalatDb(error));

  if (lama.logo_path && lama.logo_path !== logoBaru) {
    await supabase.storage.from(BUCKET_ASET).remove([lama.logo_path]);
  }

  revalidasiKas();
  return { ok: true, pesan: logoBaru ? "Logo diperbarui." : "Logo dihapus." };
}

export async function simpanProfil(input: unknown): Promise<HasilAksi> {
  const hasil = skemaProfil.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { data, error } = await sesi.supabase
    .from("profiles")
    .update({ nama_lengkap: hasil.data.nama_lengkap, jabatan: hasil.data.jabatan || null })
    .eq("id", sesi.userId)
    .select("id");
  if (error) return gagal(pesanGalatDb(error));
  if (!data?.length) return gagal("Profil tidak ditemukan.");

  revalidasiKas();
  return { ok: true, pesan: "Profil disimpan." };
}

export async function gantiKataSandi(input: unknown): Promise<HasilAksi> {
  const hasil = skemaKataSandi.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { error } = await sesi.supabase.auth.updateUser({ password: hasil.data.sandi });
  if (error) {
    if (error.code === "same_password") return gagal("Kata sandi baru sama dengan yang lama.");
    if (error.code === "weak_password") return gagal("Kata sandi terlalu lemah. Gunakan kombinasi yang lebih panjang.");
    if (error.code === "reauthentication_needed") return gagal("Demi keamanan, keluar lalu masuk lagi sebelum mengganti kata sandi.");
    return gagal("Gagal mengganti kata sandi. Coba lagi.");
  }
  return { ok: true, pesan: "Kata sandi diganti." };
}
