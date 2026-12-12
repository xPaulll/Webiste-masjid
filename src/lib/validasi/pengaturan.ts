import { z } from "zod";

export const BUCKET_ASET = "aset-publik";
export const POLA_PATH_LOGO = /^logo\/[0-9a-zA-Z_-]+\.(jpg|png)$/;

export const skemaPengaturan = z.object({
  nama_masjid: z.string().trim().min(1, "Nama masjid wajib diisi").max(150, "Maksimal 150 karakter"),
  alamat: z.string().trim().max(300, "Maksimal 300 karakter"),
  nama_ketua: z.string().trim().max(100, "Maksimal 100 karakter"),
  nama_bendahara: z.string().trim().max(100, "Maksimal 100 karakter"),
});
export type InputPengaturan = z.infer<typeof skemaPengaturan>;

export const skemaLogo = z.union([z.null(), z.string().regex(POLA_PATH_LOGO, "Path logo tidak valid")]);

export const skemaProfil = z.object({
  nama_lengkap: z.string().trim().min(1, "Nama wajib diisi").max(100, "Maksimal 100 karakter"),
  jabatan: z.string().trim().max(100, "Maksimal 100 karakter"),
});
export type InputProfil = z.infer<typeof skemaProfil>;

export const skemaKataSandi = z
  .object({
    sandi: z.string().min(8, "Minimal 8 karakter").max(72, "Maksimal 72 karakter"),
    ulangi: z.string(),
  })
  .refine((v) => v.sandi === v.ulangi, { message: "Kata sandi tidak sama", path: ["ulangi"] });
export type InputKataSandi = z.infer<typeof skemaKataSandi>;
