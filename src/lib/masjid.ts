import "server-only";

import { cache } from "react";

import { envMasjid, getSupabaseEnv } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";

export type IdentitasMasjid = {
  nama: string;
  alamat: string;
  logoUrl: string | null;
  namaKetua: string;
  namaBendahara: string;
};

/** Identitas masjid dari tabel pengaturan, dengan env var sebagai fallback. */
export const getIdentitasMasjid = cache(async (): Promise<IdentitasMasjid> => {
  const supabase = createPublicClient();
  const { data } = await supabase.rpc("publik_pengaturan").maybeSingle();

  const logoUrl = data?.logo_path
    ? `${getSupabaseEnv().url}/storage/v1/object/public/aset-publik/${data.logo_path}`
    : null;

  return {
    nama: data?.nama_masjid || envMasjid.nama || "Masjid",
    alamat: data?.alamat || envMasjid.alamat || "",
    logoUrl,
    namaKetua: data?.nama_ketua ?? "",
    namaBendahara: data?.nama_bendahara ?? "",
  };
});
