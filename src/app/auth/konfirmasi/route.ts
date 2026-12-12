import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { tujuanAman } from "@/lib/validasi/auth";

const TIPE_DIDUKUNG: EmailOtpType[] = ["recovery", "invite", "magiclink", "email"];

/**
 * Tujuan tautan email Supabase (reset kata sandi / undangan).
 * Template email harus mengarah ke:
 *   {{ .SiteURL }}/auth/konfirmasi?token_hash={{ .TokenHash }}&type=recovery
 * Token diverifikasi di server, sesi disimpan di cookie, lalu pengguna
 * diarahkan ke Pengaturan untuk membuat kata sandi baru.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const tipe = searchParams.get("type") as EmailOtpType | null;

  const keLogin = new URL("/login", request.url);
  keLogin.searchParams.set("galat", "tautan");

  if (!tokenHash || !tipe || !TIPE_DIDUKUNG.includes(tipe)) {
    return NextResponse.redirect(keLogin);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: tipe, token_hash: tokenHash });
  if (error) return NextResponse.redirect(keLogin);

  const bawaan = tipe === "recovery" || tipe === "invite" ? "/dashboard/pengaturan?sandi=baru" : "/dashboard";
  const tujuan = tujuanAman(searchParams.get("next") ?? bawaan);
  return NextResponse.redirect(new URL(tujuan, request.url));
}
