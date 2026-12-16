import { NextResponse, type NextRequest } from "next/server";

import { clientPengurus } from "@/lib/auth";
import {
  googleDriveOAuthSiap,
  googleDriveRedirectUri,
  simpanKoneksiGoogleDrive,
} from "@/lib/google-drive-connection";

export const runtime = "nodejs";
const NAMA_COOKIE = "oauth_google_drive_state";

function kembali(request: NextRequest, status: string) {
  const response = NextResponse.redirect(new URL(`/dashboard/cadangan?drive=${status}`, request.url));
  response.cookies.delete(NAMA_COOKIE);
  return response;
}

export async function GET(request: NextRequest) {
  const sesi = await clientPengurus();
  if (!sesi) return kembali(request, "login-required");
  if (!googleDriveOAuthSiap()) return kembali(request, "needs-setup");

  const query = request.nextUrl.searchParams;
  if (query.get("error")) return kembali(request, "cancelled");
  const code = query.get("code");
  const state = query.get("state");
  const stateCookie = request.cookies.get(NAMA_COOKIE)?.value;
  if (!code || !state || !stateCookie || state !== stateCookie) return kembali(request, "invalid-state");

  const redirectUri = googleDriveRedirectUri(request.url);
  let tokenResponse: Response;
  try {
    tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_OAUTH_CLIENT_ID!,
        client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
  } catch {
    return kembali(request, "failed");
  }
  if (!tokenResponse.ok) return kembali(request, "failed");
  const token = await tokenResponse.json() as { access_token?: string; refresh_token?: string };
  if (!token.access_token) return kembali(request, "failed");

  let profileResponse: Response;
  try {
    profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${token.access_token}` },
      cache: "no-store",
    });
  } catch {
    return kembali(request, "failed");
  }
  if (!profileResponse.ok) return kembali(request, "failed");
  const profile = await profileResponse.json() as { email?: string; email_verified?: boolean };
  if (!profile.email || profile.email_verified !== true) return kembali(request, "failed");

  try {
    await simpanKoneksiGoogleDrive({ email: profile.email, refreshToken: token.refresh_token ?? "", userId: sesi.userId });
    return kembali(request, "connected");
  } catch {
    return kembali(request, "failed");
  }
}
