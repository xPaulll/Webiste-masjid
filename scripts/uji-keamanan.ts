/**
 * Uji keamanan dari sudut pandang PENGUNJUNG ANONIM (tanpa login).
 *
 *   npm run uji:keamanan
 *
 * Yang dicek:
 * 1. anon tidak bisa membaca/menulis tabel & view (transaksi, profiles, audit_log, dst.)
 * 2. anon tidak bisa melihat/mengunduh isi bucket bukti-nota
 * 3. anon hanya dapat data lewat RPC publik_*, dan kolomnya hanya kolom aman
 * 4. RPC khusus pengurus (buat_transfer, dll.) ditolak untuk anon
 * 5. Pendaftaran publik (signup) dimatikan di Supabase Auth
 * 6. Halaman /dashboard (dan unduhan laporan pengurus) mengarahkan ke /login
 *    → butuh server jalan: `npm run dev` atau `npm run start` (UJI_BASE_URL, default http://localhost:3000)
 *
 * Skrip ini hanya membaca. Percobaan tulis selalu menargetkan id yang tidak ada,
 * jadi tidak ada data yang bisa berubah walaupun ada hak akses yang bocor.
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import type { Database } from "../src/types/database.types";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const BASE_URL = (process.env.UJI_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

if (!URL_SUPABASE || !ANON) {
  console.error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local");
  process.exit(2);
}

const anon = createClient<Database>(URL_SUPABASE, ANON, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let lulus = 0;
let gagal = 0;
let lewati = 0;

function cek(nama: string, ok: boolean, detail = "") {
  if (ok) lulus++;
  else gagal++;
  console.log(`${ok ? "  ✓" : "  ✗"} ${nama}${detail ? `  — ${detail}` : ""}`);
}

function skip(nama: string, alasan: string) {
  lewati++;
  console.log(`  - ${nama}  — dilewati: ${alasan}`);
}

const NOL = "00000000-0000-0000-0000-000000000000";
const KOLOM_AMAN_TRANSAKSI = ["jenis", "kategori", "keterangan", "nominal", "pos_kas", "tanggal"];

async function ujiTabel() {
  console.log("\n1. Akses langsung tabel/view oleh anon (harus ditolak)");
  const tabel = ["transaksi", "profiles", "audit_log", "pos_kas", "kategori", "v_saldo_pos"] as const;
  for (const t of tabel) {
    const { data, error } = await (t === "v_saldo_pos" ? anon.from(t) : anon.from(t)).select("*").limit(1);
    const ditolak = Boolean(error) || (data?.length ?? 0) === 0;
    cek(`select ${t}`, ditolak, error ? `${error.code} ${error.message}` : `data: ${data?.length ?? 0} baris`);
  }

  // Kolom sensitif tidak boleh bocor walau lewat select kolom tertentu.
  const { data: d1, error: e1 } = await anon.from("transaksi").select("nama_donatur, bukti_path, created_by").limit(1);
  cek("select kolom sensitif transaksi", Boolean(e1) || (d1?.length ?? 0) === 0, e1?.code ?? "");

  const { error: eIns } = await anon.from("transaksi").insert({
    jenis: "masuk",
    nominal: 1,
    pos_kas_id: NOL,
    kategori_id: NOL,
  });
  cek("insert transaksi", eIns?.code === "42501", eIns?.code ?? "TIDAK DITOLAK");

  // Percobaan tulis memakai id yang tidak ada: kalau hak akses ternyata bocor pun,
  // tidak ada baris yang berubah. Yang dinilai hanya: Postgres menolak (42501).
  const { error: eUpd } = await anon.from("pengaturan").update({ nama_masjid: "uji" }).eq("id", NOL);
  cek("update pengaturan", eUpd?.code === "42501", eUpd?.code ?? "TIDAK DITOLAK");

  const { error: eAudit } = await anon.from("audit_log").delete().eq("id", NOL);
  cek("delete audit_log", eAudit?.code === "42501", eAudit?.code ?? "TIDAK DITOLAK");
}

async function ujiStorage() {
  console.log("\n2. Bucket bukti-nota (privat, harus tertutup untuk anon)");
  const { data: daftar, error: eList } = await anon.storage.from("bukti-nota").list("", { limit: 10 });
  cek("list isi bucket", Boolean(eList) || (daftar?.length ?? 0) === 0, eList?.message ?? `${daftar?.length ?? 0} item`);

  const { data: buckets } = await anon.storage.listBuckets();
  cek("bucket tidak terlihat lewat listBuckets", !(buckets ?? []).some((b) => b.id === "bukti-nota"));

  const contoh = "00000000-0000-0000-0000-000000000000/2026/01/00000000-0000-0000-0000-000000000000.jpg";
  const { error: eSigned } = await anon.storage.from("bukti-nota").createSignedUrl(contoh, 60);
  cek("buat signed URL", Boolean(eSigned), eSigned?.message ?? "TIDAK DITOLAK");

  const res = await fetch(`${URL_SUPABASE}/storage/v1/object/public/bukti-nota/${contoh}`);
  cek("akses lewat URL publik", res.status >= 400, `HTTP ${res.status}`);
}

async function ujiRpc() {
  console.log("\n3. RPC publik (boleh untuk anon, kolom aman saja)");
  const { data: trx, error: eTrx } = await anon.rpc("publik_transaksi", { p_batas: 5 });
  cek("publik_transaksi bisa dipanggil", !eTrx, eTrx?.message ?? `${trx?.length ?? 0} baris`);
  if (trx && trx.length > 0) {
    const kolom = Object.keys(trx[0]).sort();
    cek(
      "publik_transaksi hanya kolom aman",
      JSON.stringify(kolom) === JSON.stringify(KOLOM_AMAN_TRANSAKSI),
      kolom.join(", "),
    );
  } else {
    skip("publik_transaksi hanya kolom aman", "belum ada transaksi untuk diperiksa");
  }

  for (const [nama, panggil] of [
    ["publik_saldo_pos", () => anon.rpc("publik_saldo_pos")],
    ["publik_ringkasan_bulanan", () => anon.rpc("publik_ringkasan_bulanan", { p_jumlah_bulan: 12 })],
    [
      "publik_ringkasan_periode",
      () => anon.rpc("publik_ringkasan_periode", { p_dari: "2026-01-01", p_sampai: "2026-12-31" }),
    ],
    ["publik_pengaturan", () => anon.rpc("publik_pengaturan")],
  ] as const) {
    const { error } = await panggil();
    cek(`${nama} bisa dipanggil`, !error, error?.message ?? "");
  }

  const { data: pos } = await anon.rpc("publik_saldo_pos");
  if (pos && pos.length > 0) {
    const kolom = Object.keys(pos[0]).sort().join(", ");
    cek("publik_saldo_pos tanpa kolom sensitif", kolom === "aktif, id, nama, saldo", kolom);
  }

  console.log("\n4. RPC khusus pengurus (harus ditolak untuk anon)");
  const { error: eTf } = await anon.rpc("buat_transfer", {
    p_pos_asal: NOL,
    p_pos_tujuan: NOL,
    p_nominal: 1,
    p_tanggal: "2026-01-01",
    p_keterangan: "",
  });
  cek("buat_transfer", Boolean(eTf), eTf?.code ?? "TIDAK DITOLAK");
  const { error: eHt } = await anon.rpc("hapus_transfer", { p_transfer_id: NOL });
  cek("hapus_transfer", Boolean(eHt), eHt?.code ?? "TIDAK DITOLAK");
  const { error: eRk } = await anon.rpc("ringkasan_per_kategori", { p_dari: "2026-01-01", p_sampai: "2026-12-31" });
  cek("ringkasan_per_kategori", Boolean(eRk), eRk?.code ?? "TIDAK DITOLAK");
}

async function ujiAuth() {
  console.log("\n5. Supabase Auth");
  try {
    const res = await fetch(`${URL_SUPABASE}/auth/v1/settings`, { headers: { apikey: ANON! } });
    const s = (await res.json()) as { disable_signup?: boolean };
    cek(
      "pendaftaran publik (signup) dimatikan",
      s.disable_signup === true,
      s.disable_signup ? "" : "MASIH AKTIF → Dashboard: Authentication → Sign In / Providers → matikan 'Allow new users to sign up'",
    );
  } catch (e) {
    cek("pendaftaran publik (signup) dimatikan", false, `tidak bisa membaca setting: ${String(e)}`);
  }
}

async function ujiHttp() {
  console.log(`\n6. Proteksi halaman pengurus (${BASE_URL})`);
  try {
    await fetch(BASE_URL, { redirect: "manual", signal: AbortSignal.timeout(15000) });
  } catch {
    skip("redirect /dashboard → /login", `server ${BASE_URL} tidak bisa dihubungi (jalankan npm run dev)`);
    return;
  }

  for (const path of [
    "/dashboard",
    "/dashboard/transaksi",
    "/dashboard/audit",
    "/dashboard/laporan/pdf?bulan=2026-01",
    "/dashboard/laporan/excel?bulan=2026-01",
  ]) {
    const res = await fetch(`${BASE_URL}${path}`, { redirect: "manual", signal: AbortSignal.timeout(30000) });
    const lokasi = res.headers.get("location") ?? "";
    cek(
      `${path} tanpa login → /login`,
      res.status >= 300 && res.status < 400 && new URL(lokasi, BASE_URL).pathname === "/login",
      `HTTP ${res.status} ${lokasi}`,
    );
  }

  const publik = await fetch(`${BASE_URL}/`, { signal: AbortSignal.timeout(30000) });
  cek("halaman publik / tetap bisa dibuka", publik.ok, `HTTP ${publik.status}`);
}

function ujiBundle() {
  console.log("\n7. Service role key tidak ada di bundle client");
  const dir = join(".next", "static");
  if (!existsSync(dir)) {
    skip("scan .next/static", "belum ada hasil build (jalankan npm run build)");
    return;
  }
  const rahasia = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const pola = [rahasia, "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean) as string[];
  const bocor: string[] = [];
  const telusuri = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) telusuri(p);
      else if (/\.(js|css|html|json)$/.test(f)) {
        const isi = readFileSync(p, "utf8");
        if (pola.some((x) => isi.includes(x))) bocor.push(p);
      }
    }
  };
  telusuri(dir);
  cek("tidak ada service role key di .next/static", bocor.length === 0, bocor.join(", "));
}

async function main() {
  console.log(`Uji keamanan anon → ${URL_SUPABASE}`);
  await ujiTabel();
  await ujiStorage();
  await ujiRpc();
  await ujiAuth();
  await ujiHttp();
  ujiBundle();

  console.log(`\nHasil: ${lulus} lulus, ${gagal} gagal, ${lewati} dilewati`);
  process.exit(gagal > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
