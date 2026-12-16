import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database.types";

const ID_KONEKSI = 1;
const PREFIX_TOKEN = "v1";

function clientAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

function kunciEnkripsi(): Buffer {
  const raw = process.env.GOOGLE_TOKEN_ENCRYPTION_KEY;
  if (!raw) throw new Error("Kunci enkripsi token Google belum dikonfigurasi.");
  const key = /^[a-f0-9]{64}$/i.test(raw) ? Buffer.from(raw, "hex") : Buffer.from(raw, "base64");
  if (key.length !== 32) throw new Error("Kunci enkripsi token Google harus 32 byte.");
  return key;
}

function enkripsiToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", kunciEnkripsi(), iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return [PREFIX_TOKEN, iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), ciphertext.toString("base64url")].join(".");
}

function bukaToken(value: string): string {
  const [versi, ivRaw, tagRaw, ciphertextRaw] = value.split(".");
  if (versi !== PREFIX_TOKEN || !ivRaw || !tagRaw || !ciphertextRaw) throw new Error("Format token Google tidak dikenal.");
  const decipher = createDecipheriv("aes-256-gcm", kunciEnkripsi(), Buffer.from(ivRaw, "base64url"));
  decipher.setAuthTag(Buffer.from(tagRaw, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextRaw, "base64url")), decipher.final()]).toString("utf8");
}

export function googleDriveOAuthSiap() {
  return Boolean(
    process.env.GOOGLE_OAUTH_CLIENT_ID &&
    process.env.GOOGLE_OAUTH_CLIENT_SECRET &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    process.env.GOOGLE_TOKEN_ENCRYPTION_KEY,
  );
}

export function googleDriveRedirectUri(requestUrl: string) {
  return process.env.GOOGLE_OAUTH_REDIRECT_URI || new URL("/api/integrasi/google-drive/callback", requestUrl).toString();
}

export async function bacaKoneksiGoogleDrive(): Promise<{ email: string; folderId: string | null; updatedAt: string } | null> {
  const admin = clientAdmin();
  if (!admin) return null;
  const { data, error } = await admin
    .from("google_drive_connection")
    .select("google_email, root_folder_id, updated_at")
    .eq("id", ID_KONEKSI)
    .maybeSingle();
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") return null;
    throw new Error("Status sambungan Google Drive gagal dibaca.");
  }
  if (!data) return null;
  return { email: data.google_email, folderId: data.root_folder_id, updatedAt: data.updated_at };
}

export async function simpanKoneksiGoogleDrive(args: {
  email: string;
  refreshToken: string;
  userId: string;
}) {
  const admin = clientAdmin();
  if (!admin) throw new Error("Penyimpanan aman Google Drive belum dikonfigurasi.");
  let refreshToken = args.refreshToken;
  let rootFolderId: string | null = null;
  let emailLama: string | null = null;
  let tokenLama: string | null = null;
  const { data: existing } = await admin.from("google_drive_connection").select("google_email, refresh_token_encrypted, root_folder_id").eq("id", ID_KONEKSI).maybeSingle();
  if (existing) {
    emailLama = existing.google_email;
    tokenLama = existing.refresh_token_encrypted;
    if (existing.google_email === args.email) rootFolderId = existing.root_folder_id;
  }
  if (!refreshToken) {
    if (!tokenLama || emailLama !== args.email) throw new Error("Google tidak memberikan token penyegaran. Putuskan akun lalu coba hubungkan kembali.");
    refreshToken = bukaToken(tokenLama);
  }
  if (tokenLama && emailLama && emailLama !== args.email) {
    try {
      await fetch("https://oauth2.googleapis.com/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ token: bukaToken(tokenLama) }),
        cache: "no-store",
      });
    } catch {
      // Token lama tetap dihapus lokal meskipun endpoint revoke sementara gagal.
    }
  }
  const { error } = await admin.from("google_drive_connection").upsert({
    id: ID_KONEKSI,
    google_email: args.email,
    refresh_token_encrypted: enkripsiToken(refreshToken),
    root_folder_id: rootFolderId,
    connected_by: args.userId,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error("Sambungan Google Drive tidak dapat disimpan dengan aman.");
}

export async function simpanFolderUtamaGoogleDrive(folderId: string) {
  const admin = clientAdmin();
  if (!admin) throw new Error("Penyimpanan aman Google Drive belum dikonfigurasi.");
  const { error } = await admin.from("google_drive_connection").update({ root_folder_id: folderId, updated_at: new Date().toISOString() }).eq("id", ID_KONEKSI);
  if (error) throw new Error("Folder utama Google Drive tidak dapat disimpan.");
}

export async function putuskanGoogleDrive() {
  const admin = clientAdmin();
  if (!admin) throw new Error("Penyimpanan aman Google Drive belum dikonfigurasi.");
  const { data: current } = await admin.from("google_drive_connection").select("refresh_token_encrypted").eq("id", ID_KONEKSI).maybeSingle();
  if (current?.refresh_token_encrypted) {
    try {
      await fetch("https://oauth2.googleapis.com/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ token: bukaToken(current.refresh_token_encrypted) }),
        cache: "no-store",
      });
    } catch {
      // Sambungan lokal tetap dihapus; file cadangan Google tidak dihapus.
    }
  }
  const { error } = await admin.from("google_drive_connection").delete().eq("id", ID_KONEKSI);
  if (error) throw new Error("Sambungan Google Drive tidak dapat diputus.");
}

export async function tokenGoogleDriveTerhubung(): Promise<{ accessToken: string; folderId: string | null } | null> {
  const admin = clientAdmin();
  if (!admin) return null;
  const { data, error } = await admin
    .from("google_drive_connection")
    .select("refresh_token_encrypted, root_folder_id")
    .eq("id", ID_KONEKSI)
    .maybeSingle();
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") return null;
    throw new Error("Sambungan Google Drive gagal dibaca.");
  }
  if (!data) return null;
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Kredensial OAuth Google belum dikonfigurasi.");
  const refreshToken = bukaToken(data.refresh_token_encrypted);
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Google Drive perlu dihubungkan kembali oleh pengurus.");
  const token = await response.json() as { access_token?: string };
  if (!token.access_token) throw new Error("Google tidak memberikan token akses Drive.");
  return { accessToken: token.access_token, folderId: data.root_folder_id };
}

export async function ringkasanKoneksiGoogleDrive() {
  const adminSiap = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.GOOGLE_TOKEN_ENCRYPTION_KEY);
  const koneksi = adminSiap ? await bacaKoneksiGoogleDrive() : null;
  return { konfigurasiSiap: googleDriveOAuthSiap(), tersambung: Boolean(koneksi), email: koneksi?.email ?? null };
}
