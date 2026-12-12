import { z } from "zod";

export const skemaLogin = z.object({
  email: z.email("Format email tidak valid").trim().toLowerCase().max(254),
  password: z.string().min(1, "Password wajib diisi").max(200),
});

export type InputLogin = z.infer<typeof skemaLogin>;

/** Hanya izinkan redirect ke dalam /dashboard (cegah open redirect). */
export function tujuanAman(next: unknown): string {
  if (typeof next !== "string") return "/dashboard";
  if (!next.startsWith("/dashboard")) return "/dashboard";
  if (next.startsWith("//") || next.includes("\\")) return "/dashboard";
  return next;
}
