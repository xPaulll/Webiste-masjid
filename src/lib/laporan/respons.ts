import "server-only";

import { NextResponse } from "next/server";

/** Response unduhan file dengan nama file yang aman dan tanpa cache. */
export function responsUnduhan(isi: Buffer, namaFile: string, tipe: string): Response {
  return new Response(new Uint8Array(isi), {
    headers: {
      "Content-Type": tipe,
      "Content-Disposition": `attachment; filename="${namaFile}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

export function responsGagal(pesan: string, status = 500): Response {
  return NextResponse.json({ pesan }, { status });
}

export const TIPE_PDF = "application/pdf";
export const TIPE_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
