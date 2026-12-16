import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

import { clientPengurus } from "@/lib/auth";
import { googleDriveOAuthSiap, googleDriveRedirectUri } from "@/lib/google-drive-connection";

export const runtime = "nodejs";
const NAMA_COOKIE = "oauth_google_drive_state";

export async function GET(request: NextRequest) {
  const sesi = await clientPengurus();
  if (!sesi) return NextResponse.redirect(new URL("/login", request.url));
  if (!googleDriveOAuthSiap()) return NextResponse.redirect(new URL("/dashboard/cadangan?drive=needs-setup", request.url));

  const state = randomBytes(32).toString("base64url");
  const redirectUri = googleDriveRedirectUri(request.url);
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_OAUTH_CLIENT_ID!,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email https://www.googleapis.com/auth/drive.file",
    access_type: "offline",
    prompt: "consent select_account",
    include_granted_scopes: "true",
    state,
  });
  const response = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  response.cookies.set(NAMA_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/integrasi/google-drive/callback",
    maxAge: 600,
  });
  return response;
}
