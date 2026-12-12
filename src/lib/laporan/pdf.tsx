import "server-only";

import { Document, Image, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { TransaksiPublik } from "@/lib/data/ringkasan";
import { formatRupiah, formatTanggal, formatTanggalPendek, formatWaktu } from "@/lib/format";
import type { DataLaporan } from "@/lib/laporan/data";
import type { Jenis } from "@/lib/validasi/master";

type Logo = { data: Buffer; format: "png" | "jpg" };

// Font bawaan PDF (Helvetica) memakai WinAnsi; ganti spasi khusus agar aman.
const rp = (n: number) => formatRupiah(n).replace(/ /g, " ");

const s = StyleSheet.create({
  page: { paddingTop: 32, paddingBottom: 48, paddingHorizontal: 36, fontSize: 9, fontFamily: "Helvetica", color: "#111" },
  kop: { flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 8 },
  logo: { width: 48, height: 48, objectFit: "contain" },
  kopTeks: { flex: 1 },
  namaMasjid: { fontSize: 16, fontFamily: "Helvetica-Bold" },
  alamat: { fontSize: 9, color: "#444", marginTop: 2 },
  garisTebal: { borderBottomWidth: 2, borderBottomColor: "#111", marginBottom: 1.5 },
  garisTipis: { borderBottomWidth: 0.5, borderBottomColor: "#111", marginBottom: 14 },
  judul: { fontSize: 12, fontFamily: "Helvetica-Bold", textAlign: "center" },
  subjudul: { fontSize: 9, textAlign: "center", marginTop: 3, color: "#333" },
  seksi: { marginTop: 16 },
  judulSeksi: { fontSize: 10, fontFamily: "Helvetica-Bold", marginBottom: 5 },
  tabel: { borderWidth: 0.5, borderColor: "#999" },
  baris: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#ccc" },
  barisAkhir: { flexDirection: "row" },
  kepala: { flexDirection: "row", backgroundColor: "#eef1f5", borderBottomWidth: 0.5, borderBottomColor: "#999" },
  total: { flexDirection: "row", backgroundColor: "#f5f5f5", borderTopWidth: 0.5, borderTopColor: "#999" },
  sel: { paddingVertical: 4, paddingHorizontal: 5 },
  tebal: { fontFamily: "Helvetica-Bold" },
  kanan: { textAlign: "right" },
  kecil: { fontSize: 8, color: "#555" },
  catatan: { fontSize: 8, color: "#555", marginTop: 6 },
  ttdWadah: { flexDirection: "row", marginTop: 28 },
  ttdKolom: { flex: 1, alignItems: "center" },
  ttdRuang: { height: 56 },
  ttdNama: { fontFamily: "Helvetica-Bold", borderBottomWidth: 0.5, borderBottomColor: "#111", minWidth: 140, textAlign: "center", paddingBottom: 2 },
  footer: { position: "absolute", bottom: 20, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: "#777" },
});

const LEBAR = { no: "6%", tanggal: "13%", kategori: "21%", pos: "16%", nominal: "18%" } as const;

function TabelRingkasan({ data }: { data: DataLaporan }) {
  const r = data.ringkasan;
  const baris: [string, number, boolean?][] = [
    ["Saldo awal", r.saldoAwal],
    ["Total pemasukan", r.masuk],
    ["Total pengeluaran", r.keluar],
    ["Saldo akhir", r.saldoAkhir, true],
  ];
  return (
    <View style={[s.tabel, { width: "60%" }]}>
      {baris.map(([label, nilai, tebal], i) => (
        <View key={label} style={i === baris.length - 1 ? s.total : s.baris}>
          <Text style={[s.sel, { width: "55%" }, tebal ? s.tebal : {}]}>{label}</Text>
          <Text style={[s.sel, s.kanan, { width: "45%" }, tebal ? s.tebal : {}]}>{rp(nilai)}</Text>
        </View>
      ))}
    </View>
  );
}

function TabelRincian({ jenis, transaksi, tampilkanPos }: { jenis: Jenis; transaksi: TransaksiPublik[]; tampilkanPos: boolean }) {
  const baris = transaksi.filter((t) => t.jenis === jenis);
  const total = baris.reduce((a, t) => a + t.nominal, 0);
  const lebarKet = tampilkanPos ? "26%" : "42%";

  return (
    <View style={s.seksi}>
      <Text style={s.judulSeksi}>{jenis === "masuk" ? "Rincian Pemasukan" : "Rincian Pengeluaran"}</Text>
      <View style={s.tabel}>
        <View style={s.kepala}>
          <Text style={[s.sel, s.tebal, { width: LEBAR.no }]}>No</Text>
          <Text style={[s.sel, s.tebal, { width: LEBAR.tanggal }]}>Tanggal</Text>
          <Text style={[s.sel, s.tebal, { width: LEBAR.kategori }]}>Kategori</Text>
          <Text style={[s.sel, s.tebal, { width: lebarKet }]}>Keterangan</Text>
          {tampilkanPos && <Text style={[s.sel, s.tebal, { width: LEBAR.pos }]}>Pos kas</Text>}
          <Text style={[s.sel, s.tebal, s.kanan, { width: LEBAR.nominal }]}>Nominal</Text>
        </View>
        {baris.length === 0 ? (
          <View style={s.barisAkhir}>
            <Text style={[s.sel, s.kecil, { width: "100%", textAlign: "center" }]}>Tidak ada transaksi.</Text>
          </View>
        ) : (
          baris.map((t, i) => (
            <View key={i} style={s.baris} wrap={false}>
              <Text style={[s.sel, { width: LEBAR.no }]}>{i + 1}</Text>
              <Text style={[s.sel, { width: LEBAR.tanggal }]}>{formatTanggalPendek(t.tanggal)}</Text>
              <Text style={[s.sel, { width: LEBAR.kategori }]}>{t.kategori}</Text>
              <Text style={[s.sel, { width: lebarKet }]}>{t.keterangan || "-"}</Text>
              {tampilkanPos && <Text style={[s.sel, { width: LEBAR.pos }]}>{t.pos_kas}</Text>}
              <Text style={[s.sel, s.kanan, { width: LEBAR.nominal }]}>{rp(t.nominal)}</Text>
            </View>
          ))
        )}
        <View style={s.total} wrap={false}>
          <Text style={[s.sel, s.tebal, { flex: 1 }]}>
            Total {jenis === "masuk" ? "pemasukan" : "pengeluaran"} ({baris.length} transaksi)
          </Text>
          <Text style={[s.sel, s.tebal, s.kanan, { width: LEBAR.nominal }]}>{rp(total)}</Text>
        </View>
      </View>
    </View>
  );
}

function DokumenLaporan({ data, logo }: { data: DataLaporan; logo: Logo | null }) {
  const { masjid, periode, pos } = data;
  const tampilkanPos = !pos;

  return (
    <Document title={`Laporan Kas ${masjid.nama} - ${periode.label}`} author={masjid.nama} language="id">
      <Page size="A4" style={s.page}>
        <View style={s.kop}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- Image react-pdf, bukan <img> HTML */}
          {logo && <Image src={logo} style={s.logo} />}
          <View style={s.kopTeks}>
            <Text style={s.namaMasjid}>{masjid.nama}</Text>
            {masjid.alamat ? <Text style={s.alamat}>{masjid.alamat}</Text> : null}
          </View>
        </View>
        <View style={s.garisTebal} />
        <View style={s.garisTipis} />

        <Text style={s.judul}>LAPORAN KAS MASJID</Text>
        <Text style={s.subjudul}>
          Periode {periode.label} · {pos ? pos.nama : "Semua pos kas"}
        </Text>

        <View style={s.seksi}>
          <Text style={s.judulSeksi}>Ringkasan</Text>
          <TabelRingkasan data={data} />
          {tampilkanPos && (
            <Text style={s.catatan}>
              Untuk semua pos kas, pemindahan dana antar pos (transfer) tidak dihitung sebagai pemasukan atau pengeluaran.
            </Text>
          )}
        </View>

        <TabelRincian jenis="masuk" transaksi={data.transaksi} tampilkanPos={tampilkanPos} />
        <TabelRincian jenis="keluar" transaksi={data.transaksi} tampilkanPos={tampilkanPos} />

        {data.terpotong && (
          <Text style={s.catatan}>
            Catatan: rincian dibatasi {data.transaksi.length} transaksi pertama. Perkecil periode untuk rincian lengkap.
          </Text>
        )}

        <View wrap={false}>
          <Text style={[s.kanan, { marginTop: 24 }]}>{formatTanggal(data.dibuatPada.slice(0, 10))}</Text>
          <View style={s.ttdWadah}>
            {[
              ["Ketua DKM", masjid.namaKetua],
              ["Bendahara", masjid.namaBendahara],
            ].map(([jabatan, nama]) => (
              <View key={jabatan} style={s.ttdKolom}>
                <Text>{jabatan}</Text>
                <View style={s.ttdRuang} />
                <Text style={s.ttdNama}>{nama || " "}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.footer} fixed>
          <Text>
            {masjid.nama} · dicetak {formatWaktu(data.dibuatPada).replace(/ /g, " ")}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `Halaman ${pageNumber} dari ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

/** Ambil logo dari Storage publik. react-pdf hanya mendukung PNG & JPG. */
async function ambilLogo(url: string | null): Promise<Logo | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (!res.ok) return null;
    const tipe = res.headers.get("content-type") ?? "";
    const format = tipe.includes("png") ? "png" : tipe.includes("jpeg") || tipe.includes("jpg") ? "jpg" : null;
    if (!format) return null;
    return { data: Buffer.from(await res.arrayBuffer()), format };
  } catch {
    return null;
  }
}

export async function buatPdfLaporan(data: DataLaporan): Promise<Buffer> {
  const logo = await ambilLogo(data.masjid.logoUrl);
  return renderToBuffer(<DokumenLaporan data={data} logo={logo} />);
}
