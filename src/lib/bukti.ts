/** Aturan file bukti nota (dipakai di client dan server). */

export const BUCKET_BUKTI = "bukti-nota";
export const MAKS_UKURAN_BUKTI = 5 * 1024 * 1024; // 5 MB
export const MASA_BERLAKU_URL_BUKTI = 60 * 60; // 1 jam

export const MIME_BUKTI = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
} as const;

export type MimeBukti = keyof typeof MIME_BUKTI;
export type EkstensiBukti = (typeof MIME_BUKTI)[MimeBukti];

export const ACCEPT_BUKTI = Object.keys(MIME_BUKTI).join(",");

export const POLA_PATH_BUKTI =
  /^[0-9a-f-]{36}\/[0-9]{4}\/(0[1-9]|1[0-2])\/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$/;

export function mimeDidukung(mime: string): mime is MimeBukti {
  return mime in MIME_BUKTI;
}

/** {pos_kas_id}/{tahun}/{bulan}/{transaksi_id}.{ext} — tahun/bulan dari tanggal transaksi. */
export function buatPathBukti(posKasId: string, tanggal: string, transaksiId: string, ext: EkstensiBukti) {
  const [tahun, bulan] = tanggal.split("-");
  return `${posKasId}/${tahun}/${bulan}/${transaksiId}.${ext}`;
}

/** Path valid dan memang milik transaksi ini. */
export function pathBuktiValid(path: string, transaksiId: string): boolean {
  return POLA_PATH_BUKTI.test(path) && path.split("/")[3]?.startsWith(`${transaksiId}.`) === true;
}

export function adalahPdf(path: string | null | undefined): boolean {
  return Boolean(path?.endsWith(".pdf"));
}
