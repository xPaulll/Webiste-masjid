import { format, startOfWeek, subDays } from "date-fns";
import { TZDate } from "@date-fns/tz";
import { NextResponse, type NextRequest } from "next/server";

import { clientPengurus } from "@/lib/auth";
import { simpanLaporanDrive } from "@/lib/cadangan-drive";
import { formatRupiah, ZONA_WAKTU } from "@/lib/format";
import { buatPdfLaporan } from "@/lib/laporan/pdf";
import { getDataLaporan } from "@/lib/laporan/data";
import { createPublicClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

function mingguTerakhir() {
  const sekarang = TZDate.tz(ZONA_WAKTU);
  const seninIni = startOfWeek(sekarang, { weekStartsOn: 1 });
  const seninLalu = subDays(seninIni, 7);
  const mingguLalu = subDays(seninIni, 1);
  return { dari: format(seninLalu, "yyyy-MM-dd"), sampai: format(mingguLalu, "yyyy-MM-dd") };
}

function kutipCsv(teks: string | number) {
  return `"${String(teks).replaceAll('"', '""')}"`;
}

async function jalankanCadangan() {
  const periode = mingguTerakhir();
  const params = new URLSearchParams(periode);
  const data = await getDataLaporan(createPublicClient(), params);
  const pdf = await buatPdfLaporan(data);
  const bulan = periode.dari.slice(0, 7);
  const mingguBulan = Math.ceil(Number(periode.dari.slice(8, 10)) / 7);
  const csv = [
    ["Tanggal", "Jenis", "Kategori", "Pos kas", "Nominal", "Keterangan"].map(kutipCsv).join(","),
    ...data.transaksi.map((t) => [t.tanggal, t.jenis, t.kategori, t.pos_kas, t.nominal, t.keterangan].map(kutipCsv).join(",")),
    ["", "", "", "Total pemasukan", data.ringkasan.masuk, ""].map(kutipCsv).join(","),
    ["", "", "", "Total pengeluaran", data.ringkasan.keluar, ""].map(kutipCsv).join(","),
    ["", "", "", "Saldo akhir", data.ringkasan.saldoAkhir, ""].map(kutipCsv).join(","),
  ].join("\r\n");
  const disimpan = await simpanLaporanDrive({
    pdf,
    csv,
    namaMasjid: data.masjid.nama,
    bulan,
    minggu: `Minggu ke-${mingguBulan}`,
    rentang: `${periode.dari}_${periode.sampai}`,
  });
  return { periode, files: disimpan.file, folderId: disimpan.folderId, totalMasuk: formatRupiah(data.ringkasan.masuk), totalKeluar: formatRupiah(data.ringkasan.keluar) };
}

export async function GET(request: NextRequest) {
  const rahasia = process.env.CRON_SECRET;
  const header = request.headers.get("authorization");
  if (!rahasia || header !== `Bearer ${rahasia}`) return NextResponse.json({ pesan: "Akses ditolak." }, { status: 401 });
  try {
    return NextResponse.json({ ok: true, ...(await jalankanCadangan()) });
  } catch {
    return NextResponse.json({ ok: false, pesan: "Cadangan mingguan gagal. Periksa konfigurasi Google Drive dan log Vercel." }, { status: 503 });
  }
}

export async function POST() {
  const sesi = await clientPengurus();
  if (!sesi) return NextResponse.json({ pesan: "Sesi berakhir. Silakan masuk lagi." }, { status: 401 });
  try {
    return NextResponse.json({ ok: true, ...(await jalankanCadangan()) });
  } catch {
    return NextResponse.json({ ok: false, pesan: "Cadangan gagal. Pastikan integrasi Google Drive sudah disiapkan." }, { status: 503 });
  }
}
