"use server";

import { gagal, galatValidasi, pesanGalatDb, type HasilAksi } from "@/lib/aksi";
import { clientPengurus } from "@/lib/auth";
import { revalidasiKas } from "@/lib/revalidasi";
import { skemaId, skemaKategori } from "@/lib/validasi/master";

const BELUM_LOGIN = "Sesi berakhir. Silakan masuk lagi.";

export async function tambahKategori(input: unknown): Promise<HasilAksi> {
  const hasil = skemaKategori.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { error } = await sesi.supabase.from("kategori").insert(hasil.data);
  if (error) return gagal(pesanGalatDb(error));

  revalidasiKas();
  return { ok: true, pesan: `Kategori "${hasil.data.nama}" ditambahkan.` };
}

export async function ubahKategori(id: unknown, input: unknown): Promise<HasilAksi> {
  const idValid = skemaId.safeParse(id);
  if (!idValid.success) return galatValidasi(idValid.error);
  const hasil = skemaKategori.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { data, error } = await sesi.supabase
    .from("kategori")
    .update(hasil.data)
    .eq("id", idValid.data)
    .eq("sistem", false)
    .select("id");
  if (error) return gagal(pesanGalatDb(error));
  if (!data?.length) return gagal("Kategori tidak ditemukan.");

  revalidasiKas();
  return { ok: true, pesan: "Kategori diperbarui." };
}

export async function aturAktifKategori(id: unknown, aktif: unknown): Promise<HasilAksi> {
  const idValid = skemaId.safeParse(id);
  if (!idValid.success) return galatValidasi(idValid.error);
  if (typeof aktif !== "boolean") return gagal("Status tidak valid.");

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { data, error } = await sesi.supabase
    .from("kategori")
    .update({ aktif })
    .eq("id", idValid.data)
    .eq("sistem", false)
    .select("id");
  if (error) return gagal(pesanGalatDb(error));
  if (!data?.length) return gagal("Kategori tidak ditemukan.");

  revalidasiKas();
  return { ok: true, pesan: aktif ? "Kategori diaktifkan." : "Kategori dinonaktifkan." };
}
