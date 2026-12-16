import "server-only";

import { cache } from "react";

import { envMasjid, getSupabaseEnv } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";

export type IdentitasMasjid = {
  nama: string;
  alamat: string;
  logoUrl: string | null;
  namaKetua: string;
  namaBendahara: string;
  sambutanJudul: string;
  sambutanDeskripsi: string;
  pencatatanJudul: string;
  pencatatanDeskripsi: string;
  prinsipNotaJudul: string;
  prinsipNotaDeskripsi: string;
  prinsipAuditJudul: string;
  prinsipAuditDeskripsi: string;
  prinsipPrivasiJudul: string;
  prinsipPrivasiDeskripsi: string;
  prinsipLaporanJudul: string;
  prinsipLaporanDeskripsi: string;
  koordinat: string;
  tautanPeta: string;
};

/** Identitas masjid dari tabel pengaturan, dengan env var sebagai fallback. */
export const getIdentitasMasjid = cache(async (): Promise<IdentitasMasjid> => {
  const supabase = createPublicClient();
  const { data } = await supabase.rpc("publik_pengaturan").maybeSingle();

  const logoUrl = data?.logo_path
    ? `${getSupabaseEnv().url}/storage/v1/object/public/aset-publik/${data.logo_path}`
    : null;

  return {
    nama: data?.nama_masjid || envMasjid.nama || "Masjid",
    alamat: data?.alamat || envMasjid.alamat || "",
    logoUrl,
    namaKetua: data?.nama_ketua ?? "",
    namaBendahara: data?.nama_bendahara ?? "",
    sambutanJudul: data?.sambutan_judul || "Transparansi kas masjid",
    sambutanDeskripsi: data?.sambutan_deskripsi || "Infak yang Anda titipkan kami catat di sini. Anda bisa memeriksa saldo, pemasukan, dan pengeluaran masjid kapan saja, tanpa perlu akun.",
    pencatatanJudul: data?.pencatatan_judul || "Bendahara mencatat, jamaah bisa memeriksa",
    pencatatanDeskripsi: data?.pencatatan_deskripsi || "Bendahara mencatat uang masuk dan keluar lewat aplikasi ini. Begitu satu transaksi tersimpan, angka di halaman ini ikut berubah.",
    prinsipNotaJudul: data?.prinsip_nota_judul || "Nota ikut disimpan",
    prinsipNotaDeskripsi: data?.prinsip_nota_deskripsi || "Bendahara bisa melampirkan foto nota belanja ke transaksi, dan pengurus lain ikut memeriksanya.",
    prinsipAuditJudul: data?.prinsip_audit_judul || "Riwayat tidak bisa dihapus",
    prinsipAuditDeskripsi: data?.prinsip_audit_deskripsi || "Aplikasi mencatat siapa mengubah angka dan kapan. Pengurus sendiri tidak bisa menghapus catatan itu.",
    prinsipPrivasiJudul: data?.prinsip_privasi_judul || "Nama donatur dijaga",
    prinsipPrivasiDeskripsi: data?.prinsip_privasi_deskripsi || "Halaman ini hanya menampilkan tanggal, kategori, dan nominal. Nama penyumbang tetap di buku bendahara.",
    prinsipLaporanJudul: data?.prinsip_laporan_judul || "Laporan bisa diunduh",
    prinsipLaporanDeskripsi: data?.prinsip_laporan_deskripsi || "Anda bisa mengunduh PDF laporan tiap bulan, lengkap dengan saldo awal dan saldo akhir.",
    koordinat: data?.koordinat || process.env.KOORDINAT_MASJID || "",
    tautanPeta: data?.tautan_peta || process.env.TAUTAN_PETA_MASJID || "",
  };
});
