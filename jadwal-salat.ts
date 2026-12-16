import "server-only";

import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from "adhan";

import { hariIni, ZONA_WAKTU } from "@/lib/format";

export type WaktuSalat = {
  kunci: "subuh" | "zuhur" | "asar" | "magrib" | "isya";
  nama: string;
  jam: string;
  berikutnya: boolean;
};

export type JadwalSalat = {
  waktu: WaktuSalat[];
  tanggalMasehi: string;
  tanggalHijriah: string;
  semuaLewat: boolean;
};

/** "-6.8841,107.5413" → Coordinates; null kalau kosong / tidak valid. */
function bacaKoordinat(teks: string | undefined): Coordinates | null {
  if (!teks) return null;
  const [lat, lng] = teks.split(",").map((x) => Number(x.trim()));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return new Coordinates(lat, lng);
}

/**
 * Tautan petunjuk arah ke masjid. Utamakan TAUTAN_PETA_MASJID (tautan
 * "Bagikan" dari Google Maps), cadangannya dari KOORDINAT_MASJID.
 */
export function getTautanPeta(koordinatTersimpan?: string, tautanTersimpan?: string): string | null {
  const tautan = (tautanTersimpan || process.env.TAUTAN_PETA_MASJID)?.trim();
  if (tautan) {
    try {
      const url = new URL(tautan);
      if (url.protocol === "https:") return url.toString();
    } catch {
      // abaikan, pakai koordinat
    }
  }
  const k = bacaKoordinat(koordinatTersimpan || process.env.KOORDINAT_MASJID);
  return k ? `https://www.google.com/maps/search/?api=1&query=${k.latitude},${k.longitude}` : null;
}

const formatJam = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: ZONA_WAKTU,
});

/**
 * Perkiraan jadwal salat hari ini (WIB) dengan parameter mirip Kemenag RI:
 * Subuh 20°, Isya 18°, Asar mazhab Syafi'i, ihtiyat +2 menit.
 * Koordinat diambil dari env KOORDINAT_MASJID ("lintang,bujur").
 */
export function getJadwalSalat(koordinatTersimpan?: string, sekarang = new Date()): JadwalSalat | null {
  const koordinat = bacaKoordinat(koordinatTersimpan || process.env.KOORDINAT_MASJID);
  if (!koordinat) return null;

  const params = CalculationMethod.Other();
  params.fajrAngle = 20;
  params.ishaAngle = 18;
  params.madhab = Madhab.Shafi;
  params.adjustments = { fajr: 2, sunrise: -2, dhuhr: 2, asr: 2, maghrib: 2, isha: 2 };

  // adhan membaca tahun/bulan/tanggal lokal dari Date; pakai tanggal WIB.
  const [y, m, d] = hariIni().split("-").map(Number);
  const tanggal = new Date(y, m - 1, d);
  const t = new PrayerTimes(koordinat, tanggal, params);
  const jumat = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: ZONA_WAKTU }).format(sekarang) === "Fri";

  const daftar = [
    { kunci: "subuh", nama: "Subuh", waktu: t.fajr },
    { kunci: "zuhur", nama: jumat ? "Jumat" : "Zuhur", waktu: t.dhuhr },
    { kunci: "asar", nama: "Asar", waktu: t.asr },
    { kunci: "magrib", nama: "Magrib", waktu: t.maghrib },
    { kunci: "isya", nama: "Isya", waktu: t.isha },
  ] as const;

  const indeksBerikut = daftar.findIndex((w) => w.waktu.getTime() > sekarang.getTime());

  return {
    waktu: daftar.map((w, i) => ({
      kunci: w.kunci,
      nama: w.nama,
      jam: formatJam.format(w.waktu).replace(".", ":"),
      berikutnya: i === indeksBerikut,
    })),
    tanggalMasehi: new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: ZONA_WAKTU,
    }).format(sekarang),
    tanggalHijriah: new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: ZONA_WAKTU,
    }).format(sekarang),
    semuaLewat: indeksBerikut === -1,
  };
}
