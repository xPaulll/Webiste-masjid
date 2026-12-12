import { z } from "zod";

import { hariIni } from "@/lib/format";

import { skemaJenis, skemaNominal } from "./master";

export const skemaTanggal = z.iso
  .date("Tanggal tidak valid")
  .refine((t) => t >= "2000-01-01", "Tanggal terlalu lama")
  .refine((t) => t <= hariIni(), "Tanggal tidak boleh di masa depan");

/** Nilai form transaksi (client). File bukti ditangani terpisah. */
export const skemaFormTransaksi = z.object({
  jenis: skemaJenis,
  pos_kas_id: z.uuid("Pilih pos kas"),
  kategori_id: z.uuid("Pilih kategori"),
  tanggal: skemaTanggal,
  nominal: skemaNominal,
  keterangan: z.string().trim().max(500, "Maksimal 500 karakter"),
  nama_donatur: z.string().trim().max(100, "Maksimal 100 karakter"),
});
export type FormTransaksi = z.infer<typeof skemaFormTransaksi>;

/** Payload yang dikirim ke Server Action. */
export const skemaSimpanTransaksi = skemaFormTransaksi.extend({
  id: z.uuid("ID transaksi tidak valid"),
  // undefined = bukti tidak berubah (edit); null = hapus bukti; string = path baru.
  bukti_path: z.string().max(200).nullable().optional(),
});
export type SimpanTransaksi = z.infer<typeof skemaSimpanTransaksi>;

export const skemaTransfer = z
  .object({
    pos_asal: z.uuid("Pilih pos asal"),
    pos_tujuan: z.uuid("Pilih pos tujuan"),
    nominal: skemaNominal,
    tanggal: skemaTanggal,
    keterangan: z.string().trim().max(400, "Maksimal 400 karakter"),
  })
  .refine((v) => v.pos_asal !== v.pos_tujuan, {
    message: "Pos asal dan tujuan tidak boleh sama",
    path: ["pos_tujuan"],
  });
export type InputTransfer = z.infer<typeof skemaTransfer>;

/** Filter daftar transaksi dari searchParams. Nilai tidak valid diabaikan. */
const opsional = <T extends z.ZodType>(s: T) => s.optional().catch(undefined);

export const skemaFilterTransaksi = z.object({
  dari: opsional(z.iso.date()),
  sampai: opsional(z.iso.date()),
  pos: opsional(z.uuid()),
  kategori: opsional(z.uuid()),
  jenis: opsional(skemaJenis),
  q: opsional(z.string().trim().max(100)),
  hal: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export type FilterTransaksi = z.infer<typeof skemaFilterTransaksi>;

export const UKURAN_HALAMAN = 20;
