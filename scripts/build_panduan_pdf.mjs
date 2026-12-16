import React from "react";
import { Document, Page, Text, View, Link, StyleSheet, Font, renderToFile } from "@react-pdf/renderer";

const h = React.createElement;
const output = "/Users/mutianurkhalifa/Documents/Codex/2026-12-15/referenced-chatgpt-conversation-this-is-an/outputs/panduan-aplikasi-kas-masjid-al-qolam.pdf";
Font.register({ family: "Arial", src: "/System/Library/Fonts/Supplemental/Arial.ttf" });
Font.register({ family: "ArialBold", src: "/System/Library/Fonts/Supplemental/Arial Bold.ttf" });
const C = { green: "#173D31", gold: "#C59A42", ink: "#26332E", muted: "#63716A", pale: "#F6F8F6", mint: "#EAF1EC", line: "#D9E2DC" };
const s = StyleSheet.create({
  page: { paddingTop: 39, paddingBottom: 43, paddingHorizontal: 43, fontFamily: "Arial", fontSize: 9.3, lineHeight: 1.38, color: C.ink, backgroundColor: "#FFFFFF" },
  top: { position: "absolute", top: 0, left: 0, right: 0, height: 8, backgroundColor: C.green },
  foot: { position: "absolute", bottom: 20, left: 43, right: 43, borderTopWidth: 0.7, borderTopColor: C.line, paddingTop: 6, flexDirection: "row", justifyContent: "space-between", color: C.muted, fontSize: 7.5 },
  kicker: { fontFamily: "ArialBold", color: C.gold, fontSize: 9, marginBottom: 7 },
  title: { fontFamily: "ArialBold", color: C.green, fontSize: 25, lineHeight: 1.18, marginBottom: 7 },
  subtitle: { color: C.muted, fontSize: 11, lineHeight: 1.45, marginBottom: 15 },
  h1: { fontFamily: "ArialBold", color: C.green, fontSize: 17, lineHeight: 1.2, marginBottom: 8 },
  h2: { fontFamily: "ArialBold", color: C.green, fontSize: 10.5, marginTop: 8, marginBottom: 4 },
  p: { marginBottom: 5 },
  bullet: { flexDirection: "row", marginBottom: 4, paddingLeft: 2 },
  dot: { width: 12, color: C.gold, fontFamily: "ArialBold" },
  bulletText: { flex: 1 },
  card: { backgroundColor: C.pale, borderWidth: 0.7, borderColor: C.line, borderLeftWidth: 2.5, borderLeftColor: C.gold, padding: 9, marginBottom: 7 },
  cardHead: { fontFamily: "ArialBold", color: C.green, fontSize: 9.5, marginBottom: 3 },
  grid: { flexDirection: "row", gap: 8, marginTop: 5 },
  gridCard: { flex: 1, backgroundColor: C.pale, borderWidth: 0.7, borderColor: C.line, padding: 8 },
  info: { backgroundColor: C.mint, borderWidth: 0.7, borderColor: C.line, padding: 9, marginTop: 6, marginBottom: 8 },
  caution: { backgroundColor: "#FFF8E8", borderWidth: 0.7, borderColor: "#E7D5A8", padding: 9, marginTop: 8 },
  small: { color: C.muted, fontSize: 7.8, lineHeight: 1.3 },
  folder: { backgroundColor: C.mint, borderWidth: 0.7, borderColor: C.line, padding: 9, fontFamily: "ArialBold", color: C.green, fontSize: 8.3, lineHeight: 1.55, marginTop: 3 },
  stepRow: { flexDirection: "row", marginTop: 4 },
  step: { flex: 1, backgroundColor: C.pale, padding: 7, borderWidth: 0.6, borderColor: C.line },
  link: { color: C.green, textDecoration: "underline" },
});
const Top = () => h(View, { style: s.top });
const Foot = ({ n }) => h(View, { style: s.foot }, h(Text, null, "PANDUAN APLIKASI KAS MASJID AL QOLAM"), h(Text, null, String(n)));
const PageX = ({ n, children }) => h(Page, { size: "A4", style: s.page }, h(Top), children, h(Foot, { n }));
const H2 = (t) => h(Text, { style: s.h2 }, t);
const P = (t, style = s.p) => h(Text, { style }, t);
const B = (t) => h(View, { style: s.bullet }, h(Text, { style: s.dot }, "•"), h(Text, { style: s.bulletText }, t));
const Card = (title, body, style = s.card) => h(View, { style }, h(Text, { style: s.cardHead }, title), h(Text, null, body));

const pages = [
  h(PageX, { n: 1 },
    h(View, { style: { marginTop: 18 } }),
    h(Text, { style: s.kicker }, "PANDUAN SINGKAT | VERSI PENGEMBANGAN"),
    h(Text, { style: s.title }, "Aplikasi Kas\nMasjid Al Qolam"),
    P("Ringkasan isi, cara kerja, fitur yang sedang disiapkan, dan arah pengembangan aplikasi.", s.subtitle),
    h(View, { style: s.grid },
      Card("Situs publik", "website-masjid-main.vercel.app", s.gridCard),
      Card("Masuk pengurus", "Login menggunakan akun pengurus yang sudah terdaftar.", s.gridCard)),
    H2("Untuk apa aplikasi ini?"),
    P("Aplikasi membantu pengurus mencatat pemasukan dan pengeluaran, menjaga riwayat perubahan, serta membagikan ringkasan kas kepada jamaah. Pengurus mengelola data dari dashboard; jamaah melihat halaman publik tanpa akun."),
    H2("Bagian yang dapat dibuka jamaah"),
    h(View, { style: s.grid },
      Card("Beranda", "Saldo pos, arus kas, grafik, transaksi terbaru, jadwal salat, dan imam hari ini.", s.gridCard),
      Card("Laporan bulanan", "Pilih bulan dan pos kas, lihat rincian, lalu unduh PDF.", s.gridCard),
      Card("Program kurban", "Jumlah peserta, bagian, dana terkumpul, dan progres. Nama peserta privat.", s.gridCard)),
    H2("Fitur pengurus"),
    B("Mencatat transaksi masuk dan keluar, melampirkan nota, serta mengelola kategori dan pos kas."),
    B("Memindahkan dana antarpos, melihat laporan, dan mengunduh PDF atau Excel."),
    B("Mengelola identitas masjid, logo, profil pengurus, dan memeriksa riwayat perubahan.")),
  h(PageX, { n: 2 },
    h(Text, { style: s.h1 }, "Pengelolaan tanpa mengedit kode"),
    P("Bagian utama halaman depan dapat diperbarui dari Pengaturan di dashboard. Setelah disimpan, perubahan tampil di situs publik."),
    H2("Konten yang dapat diubah"),
    B("Nama dan alamat masjid, logo, tautan peta, serta koordinat jadwal salat."),
    B("Judul dan teks sambutan halaman depan."),
    B("Judul dan penjelasan cara pencatatan serta empat fitur utama."),
    B("Nama Ketua DKM dan Bendahara pada tanda tangan laporan."),
    H2("Jadwal salat dan imam"),
    P("Jadwal salat memakai lokasi Masjid Besar Al Qolam di Jl. Terusan No. 41, Cimahi Tengah. Koordinat dapat disesuaikan melalui Pengaturan. Pengurus mengatur imam harian berdasarkan tanggal; nama imam hari ini tampil di beranda."),
    H2("Data kurban"),
    P("Pengurus mencatat peserta, jenis hewan, jumlah bagian, iuran, pembayaran, dan catatan. Rincian hanya tampak bagi pengurus. Halaman publik menampilkan jumlah peserta/bagian, target dan dana terkumpul, serta persentase progres."),
    H2("Alur kerja pengurus"),
    h(View, { style: s.stepRow },
      Card("1. Masuk", "Login akun pengurus.", s.step), Card("2. Catat", "Transaksi, imam, atau peserta.", s.step),
      Card("3. Periksa", "Saldo, laporan, dan riwayat.", s.step), Card("4. Bagikan", "Laporan atau arsip Drive.", s.step))),
  h(PageX, { n: 3 },
    h(Text, { style: s.h1 }, "Cadangan mingguan ke Google Drive"),
    P("Setiap Senin sekitar pukul 00.10 WIB, aplikasi dapat mengarsipkan laporan pekan Senin sampai Minggu sebelumnya. Pengurus juga dapat menjalankan cadangan ulang dari menu Cadangan Drive."),
    h(Text, { style: s.folder }, "Masjid Al Qolam/\n  2026-12/\n    Minggu ke-2 (2026-12-07_2026-12-13)/\n      laporan-kas-2026-12-07_2026-12-13.pdf\n      rincian-transaksi-2026-12-07_2026-12-13.csv"),
    H2("Apa yang masuk ke Drive"),
    B("PDF laporan periode dan CSV rincian transaksi mingguan."),
    B("Folder bulan dan minggu dibuat otomatis; pengulangan memperbarui berkas bernama sama."),
    H2("Yang perlu disiapkan sekali"),
    B("Aktifkan Google Drive API dan buat OAuth Client ID tipe Web Application di Google Cloud."),
    B("Daftarkan alamat callback situs, lalu siapkan Client ID, Client Secret, service role key Supabase, dan kunci enkripsi token sebagai variabel rahasia di Vercel."),
    B("Terapkan migrasi database dan redeploy. Pengurus lalu memilih Hubungkan akun Google Drive di dashboard."),
    B("Aplikasi meminta akses terbatas untuk file cadangan yang dibuatnya; setelah terhubung, uji tombol Cadangkan pekan terakhir."),
    Card("Privasi dan batas cadangan", "Token Google disimpan terenkripsi. Memutus sambungan tidak menghapus file Drive. Arsip berisi laporan PDF/CSV, bukan salinan penuh Supabase; nama donatur dan rincian privat peserta kurban tidak dimasukkan. Service account lama tetap tersedia sebagai pilihan cadangan.", s.caution)),
  h(PageX, { n: 4 },
    h(Text, { style: s.h1 }, "Hal yang bisa dikembangkan"),
    P("Aplikasi dapat ditambah sesuai kebutuhan jamaah dan pengurus. Ide berikut belum termasuk fitur yang sedang disiapkan sekarang."),
    h(View, { style: s.grid },
      Card("Kegiatan dan pengumuman", "Kalender kajian, agenda Ramadan, pengumuman DKM, dan galeri.", s.gridCard),
      Card("Kampanye donasi", "Target kegiatan, progres donasi, periode, dan tautan pembayaran resmi.", s.gridCard)),
    h(View, { style: s.grid },
      Card("Kurban lanjutan", "Jadwal penyembelihan, pembagian daging, kuitansi, dan laporan kegiatan.", s.gridCard),
      Card("Notifikasi", "Pengingat jadwal imam atau laporan melalui kanal yang disiapkan.", s.gridCard)),
    h(View, { style: s.grid },
      Card("Laporan", "Filter tahunan, laporan per kegiatan, dan rekonsiliasi.", s.gridCard),
      Card("Akses pengurus", "Peran bendahara, ketua, dan admin dengan batas akses.", s.gridCard)),
    H2("Status fitur yang disiapkan"),
    P("Kode editor konten, jadwal imam, kurban, dan cadangan Drive sudah dibuat di proyek lokal. Agar tampil di situs production, migrasi perlu diterapkan di Supabase, kode baru diunggah ke GitHub dan dideploy di Vercel. Pengurus dapat menyambungkan akun Drive sendiri setelah OAuth Google disiapkan di Vercel."),
    H2("Data lokasi"),
    P("Jl. Terusan No. 41 RT 07/RW 03, Kelurahan Cimahi, Cimahi Tengah, Kota Cimahi, Jawa Barat. Koordinat: -6.8721731, 107.5466328."),
    P("Rujukan: ", s.small),
    h(Link, { src: "https://dkm.or.id/dkm/357518/masjid-besar-al-qolam-cimahi-tengah-81e117eec89600f3ed6b3afcc2fedb27", style: s.link }, "Profil Masjid Besar Al Qolam Cimahi Tengah"),
    P("Situs publik saat ini: ", s.small),
    h(Link, { src: "https://website-masjid-main.vercel.app", style: s.link }, "website-masjid-main.vercel.app"))
];

await renderToFile(h(Document, { title: "Panduan Aplikasi Kas Masjid Al Qolam", author: "Masjid Al Qolam" }, ...pages), output);
console.log(output);
