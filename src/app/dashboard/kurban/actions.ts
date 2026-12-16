"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { clientPengurus } from "@/lib/auth";
import { revalidasiKas } from "@/lib/revalidasi";

const nominal = z.number().int().min(0).max(9_999_999_999_999);
const skemaPeserta = z.object({
  tahun: z.number().int().min(2000).max(2200),
  nama: z.string().trim().min(1).max(120),
  jenis_hewan: z.enum(["sapi", "kambing", "domba"]),
  jumlah_bagian: z.number().int().min(1).max(100),
  nominal_total: nominal,
  sudah_dibayar: nominal,
  catatan: z.string().trim().max(300),
}).refine((v) => v.sudah_dibayar <= v.nominal_total, { message: "Pembayaran melebihi total iuran", path: ["sudah_dibayar"] });

function angka(formData: FormData, nama: string) {
  const nilai = formData.get(nama);
  return typeof nilai === "string" && nilai.trim() !== "" ? Number(nilai) : NaN;
}

export async function tambahPesertaKurban(formData: FormData) {
  const input = skemaPeserta.safeParse({
    tahun: angka(formData, "tahun"),
    nama: formData.get("nama"),
    jenis_hewan: formData.get("jenis_hewan"),
    jumlah_bagian: angka(formData, "jumlah_bagian"),
    nominal_total: angka(formData, "nominal_total"),
    sudah_dibayar: angka(formData, "sudah_dibayar"),
    catatan: formData.get("catatan") ?? "",
  });
  if (!input.success) redirect("/dashboard/kurban?status=invalid");
  const sesi = await clientPengurus();
  if (!sesi) redirect("/login");

  const { error } = await sesi.supabase.from("kurban_peserta").insert({ ...input.data, created_by: sesi.userId });
  if (error) redirect("/dashboard/kurban?status=gagal");
  revalidasiKas();
  redirect(`/dashboard/kurban?tahun=${input.data.tahun}&status=tersimpan`);
}

export async function ubahPembayaranKurban(formData: FormData) {
  const id = z.uuid().safeParse(formData.get("id"));
  const dibayar = nominal.safeParse(angka(formData, "sudah_dibayar"));
  if (!id.success || !dibayar.success) redirect("/dashboard/kurban?status=invalid");
  const sesi = await clientPengurus();
  if (!sesi) redirect("/login");

  const { data: peserta, error: bacaError } = await sesi.supabase.from("kurban_peserta").select("id, nominal_total, tahun").eq("id", id.data).single();
  if (bacaError || !peserta || dibayar.data > peserta.nominal_total) redirect("/dashboard/kurban?status=invalid");
  const { error } = await sesi.supabase.from("kurban_peserta").update({ sudah_dibayar: dibayar.data, updated_at: new Date().toISOString() }).eq("id", id.data);
  if (error) redirect("/dashboard/kurban?status=gagal");
  revalidasiKas();
  redirect(`/dashboard/kurban?tahun=${peserta.tahun}&status=tersimpan`);
}

export async function arsipkanPesertaKurban(formData: FormData) {
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) redirect("/dashboard/kurban?status=invalid");
  const sesi = await clientPengurus();
  if (!sesi) redirect("/login");
  const { error } = await sesi.supabase.from("kurban_peserta").update({ aktif: false, updated_at: new Date().toISOString() }).eq("id", id.data);
  if (error) redirect("/dashboard/kurban?status=gagal");
  revalidasiKas();
  redirect("/dashboard/kurban?status=diarsipkan");
}
