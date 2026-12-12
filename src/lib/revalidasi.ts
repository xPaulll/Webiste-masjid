import "server-only";

import { revalidatePath } from "next/cache";

/** Segarkan semua halaman yang menampilkan data kas (dashboard + publik). */
export function revalidasiKas() {
  revalidatePath("/", "layout");
}
