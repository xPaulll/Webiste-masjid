"use server";

import { redirect } from "next/navigation";

import { gagal, galatValidasi, type HasilAksi } from "@/lib/aksi";
import { createClient } from "@/lib/supabase/server";
import { skemaLogin, tujuanAman } from "@/lib/validasi/auth";

export async function masuk(input: unknown, next?: unknown): Promise<HasilAksi> {
  const hasil = skemaLogin.safeParse(input);
  if (!hasil.success) return galatValidasi(hasil.error);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(hasil.data);

  if (error) {
    if (error.code === "invalid_credentials") return gagal("Email atau password salah.");
    if (error.code === "email_not_confirmed") {
      return gagal("Email belum dikonfirmasi. Hubungi admin.");
    }
    if (error.status === 429) return gagal("Terlalu banyak percobaan. Tunggu beberapa menit.");
    if (error.code === "user_banned") return gagal("Akun ini sudah dinonaktifkan.");
    return gagal("Gagal masuk. Coba lagi.");
  }

  redirect(tujuanAman(next));
}

export async function keluar() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
