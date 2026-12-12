"use server";

import { gagal, galatValidasi, pesanGalatDb, type HasilAksi } from "@/lib/aksi";
import { clientPengurus } from "@/lib/auth";
import { revalidasiKas } from "@/lib/revalidasi";
import { skemaId, skemaPosKas } from "@/lib/validasi/master";

const BELUM_LOGIN = "Sesi berakhir. Silakan masuk lagi.";

export async function tambahPosKas(input: unknown): Promise<HasilAksi> {
  const hasil = skemaPosKas.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { error } = await sesi.supabase.from("pos_kas").insert({
    nama: hasil.data.nama,
    deskripsi: hasil.data.deskripsi || null,
    saldo_awal: hasil.data.saldo_awal,
  });
  if (error) return gagal(pesanGalatDb(error));

  revalidasiKas();
  return { ok: true, pesan: `Pos kas "${hasil.data.nama}" ditambahkan.` };
}

export async function ubahPosKas(id: unknown, input: unknown): Promise<HasilAksi> {
  const idValid = skemaId.safeParse(id);
  if (!idValid.success) return galatValidasi(idValid.error);
  const hasil = skemaPosKas.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { data, error } = await sesi.supabase
    .from("pos_kas")
    .update({
      nama: hasil.data.nama,
      deskripsi: hasil.data.deskripsi || null,
      saldo_awal: hasil.data.saldo_awal,
    })
    .eq("id", idValid.data)
    .select("id");
  if (error) return gagal(pesanGalatDb(error));
  if (!data?.length) return gagal("Pos kas tidak ditemukan.");

  revalidasiKas();
  return { ok: true, pesan: "Pos kas diperbarui." };
}

export async function aturAktifPosKas(id: unknown, aktif: unknown): Promise<HasilAksi> {
  const idValid = skemaId.safeParse(id);
  if (!idValid.success) return galatValidasi(idValid.error);
  if (typeof aktif !== "boolean") return gagal("Status tidak valid.");

  const sesi = await clientPengurus();
  if (!sesi) return gagal(BELUM_LOGIN);

  const { data, error } = await sesi.supabase
    .from("pos_kas")
    .update({ aktif })
    .eq("id", idValid.data)
    .select("id");
  if (error) return gagal(pesanGalatDb(error));
  if (!data?.length) return gagal("Pos kas tidak ditemukan.");

  revalidasiKas();
  return { ok: true, pesan: aktif ? "Pos kas diaktifkan." : "Pos kas dinonaktifkan." };
}
