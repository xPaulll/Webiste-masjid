import { Fraunces } from "next/font/google";

/** Huruf judul halaman publik. Dipakai juga di Sheet (portal) lewat .variable. */
export const fontDisplay = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  display: "swap",
});
