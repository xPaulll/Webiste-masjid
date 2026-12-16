"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { clientPengurus } from "@/lib/auth";
import { revalidasiKas } from "@/lib/revalidasi";

const skema = z.object({
  tanggal: z.iso.date(),
  nama_imam: z.string().trim().min(1).max(100),
  catatan: z.string().trim().max(300),
});

export async function simpanJadwalImam(formData: FormData) {
  const input = skema.safeParse({
    tanggal: formData.get("tanggal"),
    nama_imam: formData.get("nama_imam"),
    catatan: formData.get("catatan") ?? "",
  });
  if (!input.success) redirect("/dashboard/jadwal-imam?status=invalid");
  const sesi = await clientPengurus();
  if (!sesi) redirect("/login");

  const { error } = await sesi.supabase.from("jadwal_imam").upsert({
    ...input.data,
    updated_at: new Date().toISOString(),
    updated_by: sesi.userId,
  }, { onConflict: "tanggal" });
  if (error) redirect("/dashboard/jadwal-imam?status=gagal");
  revalidasiKas();
  redirect("/dashboard/jadwal-imam?status=tersimpan");
}
