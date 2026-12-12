import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database.types";

/**
 * Me-refresh sesi Supabase di setiap request dan melindungi /dashboard/*.
 * Dipanggil dari src/proxy.ts (pengganti middleware.ts di Next.js 16).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Jangan taruh kode apa pun di antara createServerClient dan getClaims().
  // getClaims() memverifikasi JWT, bukan sekadar membaca cookie.
  const { data } = await supabase.auth.getClaims();
  const sudahLogin = Boolean(data?.claims?.sub);

  const { pathname, search } = request.nextUrl;

  if (!sudahLogin && (pathname === "/dashboard" || pathname.startsWith("/dashboard/"))) {
    const tujuan = request.nextUrl.clone();
    tujuan.pathname = "/login";
    tujuan.search = "";
    tujuan.searchParams.set("next", pathname + search);
    return salinCookie(response, NextResponse.redirect(tujuan));
  }

  if (sudahLogin && pathname === "/login") {
    const tujuan = request.nextUrl.clone();
    tujuan.pathname = "/dashboard";
    tujuan.search = "";
    return salinCookie(response, NextResponse.redirect(tujuan));
  }

  return response;
}

/** Bawa cookie sesi yang baru di-refresh ke response redirect. */
function salinCookie(dari: NextResponse, ke: NextResponse) {
  dari.cookies.getAll().forEach((cookie) => ke.cookies.set(cookie));
  const cacheControl = dari.headers.get("Cache-Control");
  if (cacheControl) ke.headers.set("Cache-Control", cacheControl);
  return ke;
}
