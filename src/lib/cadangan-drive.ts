import "server-only";

import { createSign } from "node:crypto";

import { simpanFolderUtamaGoogleDrive, tokenGoogleDriveTerhubung } from "@/lib/google-drive-connection";

type AkunLayanan = { client_email: string; private_key: string };
type FileDrive = { id: string; name: string; webViewLink?: string };

function bacaAkunLayanan(): AkunLayanan {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("Akun Google Drive belum dikonfigurasi.");
  try {
    const parsed = JSON.parse(raw) as Partial<AkunLayanan>;
    if (typeof parsed.client_email !== "string" || typeof parsed.private_key !== "string") throw new Error();
    return { client_email: parsed.client_email, private_key: parsed.private_key.replace(/\\n/g, "\n") };
  } catch {
    throw new Error("Konfigurasi akun Google Drive tidak valid.");
  }
}

function base64url(teks: string | Buffer) {
  return Buffer.from(teks).toString("base64url");
}

async function tokenGoogleLegacy() {
  const akun = bacaAkunLayanan();
  const sekarang = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const klaim = base64url(JSON.stringify({
    iss: akun.client_email,
    scope: "https://www.googleapis.com/auth/drive",
    aud: "https://oauth2.googleapis.com/token",
    iat: sekarang,
    exp: sekarang + 3600,
  }));
  const tanpaTandaTangan = `${header}.${klaim}`;
  const signer = createSign("RSA-SHA256");
  signer.update(tanpaTandaTangan);
  const jwt = `${tanpaTandaTangan}.${signer.sign(akun.private_key, "base64url")}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Google menolak autentikasi cadangan Drive.");
  const body = await response.json() as { access_token?: string };
  if (!body.access_token) throw new Error("Google tidak memberikan token akses Drive.");
  return body.access_token;
}

async function driveFetch(path: string, token: string, init?: RequestInit) {
  const url = path.startsWith("https://") ? path : `https://www.googleapis.com/drive/v3/${path}`;
  const response = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...init?.headers },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Permintaan Google Drive gagal (${response.status}).`);
  return response;
}

async function cariAtauBuatFolder(nama: string, parentId: string, token: string): Promise<string> {
  const aman = nama.replaceAll("'", "\\'");
  const q = `'${parentId}' in parents and name = '${aman}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const query = new URLSearchParams({ q, fields: "files(id,name)", pageSize: "10", supportsAllDrives: "true", includeItemsFromAllDrives: "true" });
  const daftar = await driveFetch(`files?${query}`, token).then((r) => r.json()) as { files?: FileDrive[] };
  const ada = daftar.files?.[0];
  if (ada) return ada.id;

  const response = await driveFetch("files?supportsAllDrives=true&fields=id,name", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nama, mimeType: "application/vnd.google-apps.folder", parents: [parentId] }),
  });
  const dibuat = await response.json() as FileDrive;
  if (!dibuat.id) throw new Error("Folder cadangan Drive gagal dibuat.");
  return dibuat.id;
}

async function buatFolderUtama(nama: string, token: string): Promise<string> {
  const response = await driveFetch("files?supportsAllDrives=true&fields=id,name", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nama, mimeType: "application/vnd.google-apps.folder" }),
  });
  const folder = await response.json() as FileDrive;
  if (!folder.id) throw new Error("Folder utama Google Drive gagal dibuat.");
  await simpanFolderUtamaGoogleDrive(folder.id);
  return folder.id;
}

async function tokenGoogleDrive() {
  const tersambung = await tokenGoogleDriveTerhubung();
  if (tersambung) return { ...tersambung, akunTerhubung: true };
  return { accessToken: await tokenGoogleLegacy(), folderId: null, akunTerhubung: false };
}

export async function simpanLaporanDrive(args: {
  pdf: Buffer;
  csv: string;
  namaMasjid: string;
  bulan: string;
  minggu: string;
  rentang: string;
}) {
  const koneksi = await tokenGoogleDrive();
  const token = koneksi.accessToken;
  const rootId = process.env.GOOGLE_DRIVE_BACKUP_FOLDER_ID;
  if (!koneksi.folderId && !koneksi.akunTerhubung && !rootId) throw new Error("Hubungkan akun Google Drive atau konfigurasi folder cadangan.");
  const folderMasjid = koneksi.folderId
    ?? (koneksi.akunTerhubung ? await buatFolderUtama(args.namaMasjid, token) : await cariAtauBuatFolder(args.namaMasjid, rootId!, token));
  const folderBulan = await cariAtauBuatFolder(args.bulan, folderMasjid, token);
  const folderMinggu = await cariAtauBuatFolder(`${args.minggu} (${args.rentang})`, folderBulan, token);
  const hasil: FileDrive[] = [];

  for (const file of [
    { name: `laporan-kas-${args.rentang}.pdf`, mimeType: "application/pdf", data: args.pdf },
    { name: `rincian-transaksi-${args.rentang}.csv`, mimeType: "text/csv; charset=utf-8", data: Buffer.from(`\uFEFF${args.csv}`, "utf8") },
  ]) {
    const boundary = `masjid-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const metadata = JSON.stringify({ name: file.name, mimeType: file.mimeType.split(";")[0], parents: [folderMinggu] });
    const body = Buffer.concat([
      Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`),
      Buffer.from(`--${boundary}\r\nContent-Type: ${file.mimeType}\r\n\r\n`),
      file.data,
      Buffer.from(`\r\n--${boundary}--`),
    ]);
    const qFile = `'${folderMinggu}' in parents and name = '${file.name}' and trashed = false`;
    const fileQuery = new URLSearchParams({ q: qFile, fields: "files(id,name)", pageSize: "5" });
    const found = await driveFetch(`files?${fileQuery}`, token).then((r) => r.json()) as { files?: FileDrive[] };
    const targetId = found.files?.[0]?.id;
    const endpoint = targetId
      ? `https://www.googleapis.com/upload/drive/v3/files/${targetId}?uploadType=multipart&supportsAllDrives=true&fields=id,name,webViewLink`
      : "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,name,webViewLink";
    const response = await driveFetch(endpoint, token, {
      method: targetId ? "PATCH" : "POST",
      headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
      body,
    });
    hasil.push(await response.json() as FileDrive);
  }
  return { folderId: folderMinggu, file: hasil.map(({ name, webViewLink }) => ({ name, webViewLink })) };
}

export function cadanganDriveSiap() {
  return Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON && process.env.GOOGLE_DRIVE_BACKUP_FOLDER_ID);
}
