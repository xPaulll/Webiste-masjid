import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

export type Pengurus = {
  id: string;
  email: string;
  nama: string;
  jabatan: string | null;
};

/**
 * Data Access Layer: pengurus yang sedang login.
 * Memverifikasi JWT (getClaims), bukan hanya membaca cookie.
 * Redirect ke /login kalau belum login. Di-cache per request.
 */
export const getPengurus = cache(async (): Promise<Pengurus> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) redirect("/login");

  const email = typeof data.claims.email === "string" ? data.claims.email : "";
  const { data: profil } = await supabase
    .from("profiles")
    .select("nama_lengkap, jabatan")
    .eq("id", id)
    .maybeSingle();

  return {
    id,
    email,
    nama: profil?.nama_lengkap || email.split("@")[0] || "Pengurus",
    jabatan: profil?.jabatan ?? null,
  };
});

/**
 * Untuk Server Actions: pastikan pemanggil sudah login, kembalikan client-nya.
 * Tidak redirect, supaya action bisa mengembalikan pesan galat ke client.
 */
export async function clientPengurus() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;
  return { supabase, userId };
}
