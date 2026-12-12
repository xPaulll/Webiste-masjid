import type { BarisAudit, Rekaman } from "@/lib/data/audit";
import { formatRupiah, formatTanggal, formatWaktu } from "@/lib/format";
import { LABEL_JENIS, type Jenis } from "@/lib/validasi/master";
import type { Json } from "@/types/database.types";

/** Kolom teknis yang tidak perlu ditampilkan ke pengurus. */
const DISEMBUNYIKAN = new Set(["id", "created_at", "updated_at", "created_by", "satu_baris", "transfer_id"]);

const LABEL_FIELD: Record<string, string> = {
  tanggal: "Tanggal",
  jenis: "Jenis",
  nominal: "Nominal",
  pos_kas_id: "Pos kas",
  kategori_id: "Kategori",
  keterangan: "Keterangan",
  nama_donatur: "Nama donatur",
  bukti_path: "Bukti nota",
  deleted_at: "Dihapus pada",
  nama: "Nama",
  deskripsi: "Deskripsi",
  saldo_awal: "Saldo awal",
  aktif: "Status",
  sistem: "Kategori sistem",
  nama_masjid: "Nama masjid",
  alamat: "Alamat",
  logo_path: "Logo",
  nama_ketua: "Ketua DKM",
  nama_bendahara: "Bendahara",
};

export function labelField(field: string): string {
  return LABEL_FIELD[field] ?? field;
}

function kosong(v: Json | undefined): boolean {
  return v === null || v === undefined || v === "";
}

export function formatNilai(field: string, v: Json | undefined, nama: Record<string, string>): string {
  if (field === "bukti_path" || field === "logo_path") return kosong(v) ? "Tidak ada" : "Ada";
  if (kosong(v)) return "-";
  switch (field) {
    case "nominal":
    case "saldo_awal":
      return formatRupiah(Number(v));
    case "tanggal":
      return formatTanggal(String(v));
    case "deleted_at":
      return formatWaktu(String(v));
    case "pos_kas_id":
    case "kategori_id":
      return nama[String(v)] ?? "(data tidak ditemukan)";
    case "jenis":
      return LABEL_JENIS[v as Jenis] ?? String(v);
    case "aktif":
      return v ? "Aktif" : "Nonaktif";
    case "sistem":
      return v ? "Ya" : "Tidak";
    default:
      return typeof v === "object" ? JSON.stringify(v) : String(v);
  }
}

export type Perubahan = { field: string; lama: Json | undefined; baru: Json | undefined };

/** Daftar field yang relevan: yang berubah (update) atau isi rekaman (insert/delete). */
export function perubahan(a: BarisAudit): Perubahan[] {
  const lama: Rekaman = a.lama ?? {};
  const baru: Rekaman = a.baru ?? {};

  if (a.aksi === "update") {
    const kunci = new Set([...Object.keys(lama), ...Object.keys(baru)]);
    return [...kunci]
      .filter((k) => !DISEMBUNYIKAN.has(k) && JSON.stringify(lama[k] ?? null) !== JSON.stringify(baru[k] ?? null))
      .map((k) => ({ field: k, lama: lama[k], baru: baru[k] }));
  }

  const sumber = a.aksi === "delete" ? lama : baru;
  return Object.keys(sumber)
    .filter((k) => !DISEMBUNYIKAN.has(k) && k !== "deleted_at" && !kosong(sumber[k]))
    .map((k) => ({ field: k, lama: lama[k], baru: baru[k] }));
}

/** Satu kalimat ringkas tentang rekaman yang berubah. */
export function ringkasanRekaman(a: BarisAudit, nama: Record<string, string>): string {
  const r: Rekaman = (a.aksi === "delete" ? a.lama : a.baru) ?? a.lama ?? {};

  switch (a.tabel) {
    case "transaksi": {
      const bagian = [
        `${formatNilai("jenis", r.jenis, nama)} ${formatNilai("nominal", r.nominal, nama)}`,
        formatNilai("kategori_id", r.kategori_id, nama),
        formatNilai("pos_kas_id", r.pos_kas_id, nama),
        formatNilai("tanggal", r.tanggal, nama),
      ];
      return bagian.join(" · ");
    }
    case "pos_kas":
    case "kategori": {
      const teks = `"${String(r.nama ?? "")}"`;
      if (a.aksi === "update" && a.lama?.aktif !== a.baru?.aktif) {
        return `${teks} ${a.baru?.aktif ? "diaktifkan" : "dinonaktifkan"}`;
      }
      return teks;
    }
    case "pengaturan":
      return "Identitas masjid";
    default:
      return a.recordId;
  }
}
