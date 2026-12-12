import "server-only";

import ExcelJS from "exceljs";

import { formatWaktu } from "@/lib/format";
import type { DataLaporan } from "@/lib/laporan/data";

const FORMAT_RUPIAH = '"Rp" #,##0;[Red]-"Rp" #,##0';
const ISI_KEPALA: ExcelJS.Fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF1F5" } };
const GARIS: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFBBBBBB" } },
  bottom: { style: "thin", color: { argb: "FFBBBBBB" } },
  left: { style: "thin", color: { argb: "FFBBBBBB" } },
  right: { style: "thin", color: { argb: "FFBBBBBB" } },
};

/** "2026-12-08" → Date UTC tengah malam, supaya Excel menampilkan tanggal yang sama. */
function keTanggal(t: string): Date {
  return new Date(`${t}T00:00:00Z`);
}

export async function buatExcelLaporan(data: DataLaporan): Promise<Buffer> {
  const { masjid, periode, pos, ringkasan, transaksi } = data;
  const wb = new ExcelJS.Workbook();
  wb.creator = masjid.nama;
  wb.created = new Date(data.dibuatPada);

  // ---------- Sheet Ringkasan ----------
  const r = wb.addWorksheet("Ringkasan", { views: [{ showGridLines: false }] });
  r.columns = [{ width: 28 }, { width: 22 }];
  r.addRow([masjid.nama]).font = { bold: true, size: 14 };
  if (masjid.alamat) r.addRow([masjid.alamat]).font = { color: { argb: "FF555555" } };
  r.addRow([]);
  r.addRow(["LAPORAN KAS MASJID"]).font = { bold: true, size: 12 };
  r.addRow(["Periode", periode.label]);
  r.addRow(["Pos kas", pos?.nama ?? "Semua pos kas"]);
  r.addRow(["Dicetak", formatWaktu(data.dibuatPada)]);
  r.addRow([]);

  const kepala = r.addRow(["Uraian", "Jumlah"]);
  kepala.eachCell((c) => {
    c.font = { bold: true };
    c.fill = ISI_KEPALA;
    c.border = GARIS;
  });
  const isi: [string, number][] = [
    ["Saldo awal", ringkasan.saldoAwal],
    ["Total pemasukan", ringkasan.masuk],
    ["Total pengeluaran", ringkasan.keluar],
    ["Saldo akhir", ringkasan.saldoAkhir],
  ];
  isi.forEach(([label, nilai], i) => {
    const row = r.addRow([label, nilai]);
    row.getCell(2).numFmt = FORMAT_RUPIAH;
    row.eachCell((c) => (c.border = GARIS));
    if (i === isi.length - 1) row.font = { bold: true };
  });
  r.getColumn(2).alignment = { horizontal: "right" };

  if (!pos) {
    r.addRow([]);
    r.addRow(["Untuk semua pos kas, transfer antar pos tidak dihitung sebagai pemasukan/pengeluaran."]).font = {
      italic: true,
      color: { argb: "FF555555" },
    };
  }
  if (data.terpotong) {
    r.addRow([`Rincian dibatasi ${transaksi.length} transaksi pertama.`]).font = { italic: true };
  }

  r.addRow([]);
  r.addRow([]);
  r.addRow(["Ketua DKM", "Bendahara"]);
  r.addRow([]);
  r.addRow([]);
  r.addRow([masjid.namaKetua || "(....................)", masjid.namaBendahara || "(....................)"]).font = {
    bold: true,
  };

  // ---------- Sheet Rincian ----------
  const d = wb.addWorksheet("Rincian", { views: [{ state: "frozen", ySplit: 1 }] });
  d.columns = [
    { header: "No", key: "no", width: 6 },
    { header: "Tanggal", key: "tanggal", width: 13, style: { numFmt: "dd/mm/yyyy" } },
    { header: "Jenis", key: "jenis", width: 13 },
    { header: "Pos kas", key: "pos", width: 20 },
    { header: "Kategori", key: "kategori", width: 24 },
    { header: "Keterangan", key: "keterangan", width: 44 },
    { header: "Pemasukan", key: "masuk", width: 18, style: { numFmt: FORMAT_RUPIAH } },
    { header: "Pengeluaran", key: "keluar", width: 18, style: { numFmt: FORMAT_RUPIAH } },
  ];
  d.getRow(1).eachCell((c) => {
    c.font = { bold: true };
    c.fill = ISI_KEPALA;
    c.border = GARIS;
  });

  transaksi.forEach((t, i) => {
    d.addRow({
      no: i + 1,
      tanggal: keTanggal(t.tanggal),
      jenis: t.jenis === "masuk" ? "Pemasukan" : "Pengeluaran",
      pos: t.pos_kas,
      kategori: t.kategori,
      keterangan: t.keterangan,
      masuk: t.jenis === "masuk" ? t.nominal : null,
      keluar: t.jenis === "keluar" ? t.nominal : null,
    });
  });

  const akhir = transaksi.length + 1;
  const total = d.addRow({
    keterangan: "Total",
    masuk: { formula: `SUM(G2:G${akhir})`, result: ringkasan.masuk },
    keluar: { formula: `SUM(H2:H${akhir})`, result: ringkasan.keluar },
  });
  total.font = { bold: true };
  total.getCell("keterangan").alignment = { horizontal: "right" };

  if (transaksi.length > 0) {
    d.autoFilter = { from: "A1", to: `H${akhir}` };
  }

  const buffer = await wb.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
