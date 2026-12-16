/** Menu halaman publik, dipakai header (client) dan footer (server). */
export const MENU_PUBLIK = [
  { href: "/", label: "Beranda" },
  { href: "/#jadwal", label: "Jadwal Salat" },
  { href: "/#keuangan", label: "Keuangan" },
  { href: "/#pencatatan", label: "Pencatatan" },
  { href: "/laporan", label: "Laporan Bulanan" },
  { href: "/kurban", label: "Kurban" },
] as const;
