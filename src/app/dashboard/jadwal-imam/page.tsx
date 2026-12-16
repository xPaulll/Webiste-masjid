import { CalendarDaysIcon, UserRoundIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTanggal, hariIni } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

import { simpanJadwalImam } from "./actions";

export const metadata: Metadata = { title: "Jadwal Imam" };

type Jadwal = { tanggal: string; nama_imam: string; catatan: string };

export default async function JadwalImamPage({ searchParams }: PageProps<"/dashboard/jadwal-imam">) {
  const sp = await searchParams;
  const tanggal = typeof sp.tanggal === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.tanggal) ? sp.tanggal : hariIni();
  const supabase = await createClient();
  const { data, error } = await supabase.from("jadwal_imam").select("tanggal, nama_imam, catatan").gte("tanggal", hariIni()).order("tanggal").limit(35);
  if (error) throw new Error(`Gagal memuat jadwal imam: ${error.message}`);
  const jadwal = ((data ?? []) as Jadwal[]).find((item) => item.tanggal === tanggal);
  const status = typeof sp.status === "string" ? sp.status : "";

  return (
    <>
      <PageHeader judul="Jadwal Imam" deskripsi="Atur imam harian. Nama imam untuk hari ini tampil di halaman publik." />
      {status === "tersimpan" && <p role="status" className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">Jadwal imam berhasil disimpan.</p>}
      {status === "gagal" && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm">Jadwal belum tersimpan. Coba lagi.</p>}
      {status === "invalid" && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm">Periksa tanggal, nama imam, dan panjang catatan.</p>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
        <Card>
          <CardHeader><CardTitle>{jadwal ? "Ubah jadwal imam" : "Tambah jadwal imam"}</CardTitle></CardHeader>
          <CardContent>
            <form action={simpanJadwalImam} className="grid gap-4">
              <label className="grid gap-1.5 text-sm font-medium">Tanggal
                <input name="tanggal" type="date" required defaultValue={tanggal} className="h-10 rounded-md border bg-background px-3" />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">Nama imam
                <input name="nama_imam" required maxLength={100} defaultValue={jadwal?.nama_imam ?? ""} placeholder="Nama imam" className="h-10 rounded-md border bg-background px-3" />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">Catatan (opsional)
                <textarea name="catatan" maxLength={300} defaultValue={jadwal?.catatan ?? ""} placeholder="Contoh: imam salat Jumat" rows={3} className="rounded-md border bg-background px-3 py-2" />
              </label>
              <Button type="submit" className="w-fit"><CalendarDaysIcon /> Simpan jadwal</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><UserRoundIcon className="size-5" /> Jadwal mendatang</CardTitle></CardHeader>
          <CardContent>
            {data?.length ? <ul className="divide-y">{(data as Jadwal[]).map((item) => (
              <li key={item.tanggal} className="py-3 first:pt-0 last:pb-0">
                <Link href={`/dashboard/jadwal-imam?tanggal=${item.tanggal}`} className="block rounded-md hover:text-primary">
                  <span className="text-xs text-muted-foreground">{formatTanggal(item.tanggal)}</span>
                  <span className="block font-medium">{item.nama_imam}</span>
                  {item.catatan && <span className="block text-xs text-muted-foreground">{item.catatan}</span>}
                </Link>
              </li>
            ))}</ul> : <p className="text-sm text-muted-foreground">Belum ada jadwal. Tambahkan nama imam di samping.</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
