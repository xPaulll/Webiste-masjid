import { NextResponse, type NextRequest } from "next/server";

import { clientPengurus } from "@/lib/auth";
import { putuskanGoogleDrive } from "@/lib/google-drive-connection";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ pesan: "Permintaan tidak valid." }, { status: 403 });
  }
  const sesi = await clientPengurus();
  if (!sesi) return NextResponse.json({ pesan: "Sesi berakhir. Silakan masuk lagi." }, { status: 401 });
  try {
    await putuskanGoogleDrive();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ pesan: "Sambungan Google Drive tidak dapat diputus." }, { status: 503 });
  }
}
