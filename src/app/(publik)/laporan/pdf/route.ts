import type { NextRequest } from "next/server";

import { getDataLaporan, namaFileLaporan } from "@/lib/laporan/data";
import { buatPdfLaporan } from "@/lib/laporan/pdf";
import { responsGagal, responsUnduhan, TIPE_PDF } from "@/lib/laporan/respons";
import { createPublicClient } from "@/lib/supabase/server";

/** PDF laporan bulanan untuk jamaah. Hanya kolom publik (lewat RPC publik_*). */
export async function GET(request: NextRequest) {
  try {
    const sp = new URLSearchParams();
    for (const k of ["bulan", "pos"]) {
      const v = request.nextUrl.searchParams.get(k);
      if (v) sp.set(k, v);
    }
    const data = await getDataLaporan(createPublicClient(), sp);
    const pdf = await buatPdfLaporan(data);
    return responsUnduhan(pdf, namaFileLaporan(data, "pdf"), TIPE_PDF);
  } catch (e) {
    console.error("Gagal membuat PDF publik", e);
    return responsGagal("Gagal membuat PDF. Coba lagi nanti.");
  }
}
