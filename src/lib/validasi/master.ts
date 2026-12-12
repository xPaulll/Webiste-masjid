import { z } from "zod";

export const JENIS = ["masuk", "keluar"] as const;
export const skemaJenis = z.enum(JENIS, { error: "Pilih jenis transaksi" });
export type Jenis = z.infer<typeof skemaJenis>;

export const LABEL_JENIS: Record<Jenis, string> = { masuk: "Pemasukan", keluar: "Pengeluaran" };

/** Nominal Rupiah: bilangan bulat positif, maksimal 13 digit (sesuai numeric(15,2)). */
export const skemaNominal = z
  .number({ error: "Nominal wajib diisi" })
  .int("Nominal harus bilangan bulat")
  .positive("Nominal harus lebih dari 0")
  .max(9_999_999_999_999, "Nominal terlalu besar");

export const skemaPosKas = z.object({
  nama: z.string().trim().min(1, "Nama pos kas wajib diisi").max(100, "Maksimal 100 karakter"),
  deskripsi: z.string().trim().max(500, "Maksimal 500 karakter"),
  saldo_awal: z
    .number({ error: "Saldo awal wajib diisi" })
    .int("Saldo awal harus bilangan bulat")
    .min(0, "Saldo awal tidak boleh negatif")
    .max(9_999_999_999_999, "Saldo awal terlalu besar"),
});
export type InputPosKas = z.infer<typeof skemaPosKas>;

export const skemaKategori = z.object({
  nama: z.string().trim().min(1, "Nama kategori wajib diisi").max(100, "Maksimal 100 karakter"),
  jenis: skemaJenis,
});
export type InputKategori = z.infer<typeof skemaKategori>;

export const skemaId = z.uuid("ID tidak valid");
