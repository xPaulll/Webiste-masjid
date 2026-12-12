// Variabel NEXT_PUBLIC_* harus dirujuk secara literal supaya di-inline saat build.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function wajib(nama: string, nilai: string | undefined): string {
  if (!nilai) {
    throw new Error(`Environment variable ${nama} belum diisi. Lihat .env.example.`);
  }
  return nilai;
}

export function getSupabaseEnv() {
  return {
    url: wajib("NEXT_PUBLIC_SUPABASE_URL", supabaseUrl),
    anonKey: wajib("NEXT_PUBLIC_SUPABASE_ANON_KEY", supabaseAnonKey),
  };
}

export const envMasjid = {
  nama: process.env.NEXT_PUBLIC_NAMA_MASJID ?? "",
  alamat: process.env.NEXT_PUBLIC_ALAMAT_MASJID ?? "",
};
