import "server-only";

import type { NextRequest } from "next/server";

import { getDataLaporan, namaFileLaporan, type DataLaporan } from "@/lib/laporan/data";
import { responsGagal, responsUnduhan } from "@/lib/laporan/respons";
import { createClient } from "@/lib/supabase/server";

/**
 * Handler unduhan laporan untuk pengurus. Sesi dicek ulang di sini
 * (jangan hanya mengandalkan proxy), lalu data diambil dengan sesi pengguna.
 */
export async function unduhLaporanPengurus(
  request: NextRequest,
  ext: "pdf" | "xlsx",
  tipe: string,
  buat: (data: DataLaporan) => Promise<Buffer>,
): Promise<Response> {
  const supabase = await createClient();
  const { data: klaim } = await supabase.auth.getClaims();
  if (!klaim?.claims?.sub) return responsGagal("Silakan masuk terlebih dahulu.", 401);

  try {
    const data = await getDataLaporan(supabase, request.nextUrl.searchParams);
    const isi = await buat(data);
    return responsUnduhan(isi, namaFileLaporan(data, ext), tipe);
  } catch (e) {
    console.error(`Gagal membuat laporan ${ext}`, e);
    return responsGagal("Gagal membuat laporan. Coba lagi nanti.");
  }
}
