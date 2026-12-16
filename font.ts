import localFont from "next/font/local";

/** Huruf judul halaman publik. Dipakai juga di Sheet (portal) lewat .variable. */
export const fontDisplay = localFont({
  src: "../../assets/fonts/fraunces-latin.woff2",
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});
