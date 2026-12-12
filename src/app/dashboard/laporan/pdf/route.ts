import type { NextRequest } from "next/server";

import { buatPdfLaporan } from "@/lib/laporan/pdf";
import { TIPE_PDF } from "@/lib/laporan/respons";
import { unduhLaporanPengurus } from "@/lib/laporan/rute-pengurus";

export function GET(request: NextRequest) {
  return unduhLaporanPengurus(request, "pdf", TIPE_PDF, buatPdfLaporan);
}
