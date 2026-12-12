import type { NextRequest } from "next/server";

import { buatExcelLaporan } from "@/lib/laporan/excel";
import { TIPE_XLSX } from "@/lib/laporan/respons";
import { unduhLaporanPengurus } from "@/lib/laporan/rute-pengurus";

export function GET(request: NextRequest) {
  return unduhLaporanPengurus(request, "xlsx", TIPE_XLSX, buatExcelLaporan);
}
