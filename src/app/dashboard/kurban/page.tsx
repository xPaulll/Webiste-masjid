import { HeartHandshakeIcon } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah, hariIni } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

import { arsipkanPesertaKurban, tambahPesertaKurban, ubahPembayaranKurban } from "./actions";

export const metadata: Metadata = { title: "Kurban" };

type PesertaKurban = {
  id: string;
  tahun: number;
  nama: string;
  jenis_hewan: string;
  jumlah_bagian: number;
  nominal_total: number;
  sudah_dibayar: number;
  catatan: string;
};

export default async function KurbanAdminPage({ searchParams }: PageProps<"/dashboard/kurban">) {
  const sp = await searchParams;
  const tahunNow = Number(hariIni().slice(0, 4));
  const tahun = typeof sp.tahun === "string" && /^20\d{2}$/.test(sp.tahun) ? Number(sp.tahun) : tahunNow;
  const status = typeof sp.status === "string" ? sp.status : "";
  const supabase = await createClient();
  const { data, error } = await supabase.from("kurban_peserta").select("id, tahun, nama, jenis_hewan, jumlah_bagian, nominal_total, sudah_dibayar, catatan").eq("tahun", tahun).eq("aktif", true).order("created_at", { ascending: false });
  if (error) throw new Error(`Gagal memuat peserta kurban: ${error.message}`);
  const peserta = (data ?? []) as PesertaKurban[];
  const target = peserta.reduce((sum, item) => sum + Number(item.nominal_total), 0);
  const terkumpul = peserta.reduce((sum, item) => sum + Number(item.sudah_dibayar), 0);
  const sisa = Math.max(0, target - terkumpul);

  return (
    <>
      <PageHeader judul="Kurban" deskripsi={`Pendaftaran, bagian hewan, dan pembayaran peserta tahun ${tahun}. Nama peserta tidak ditampilkan di halaman publik.`} />
      {status && <p role="status" className="mb-4 rounded-lg border bg-muted/40 p-3 text-sm">{status === "tersimpan" ? "Data kurban berhasil disimpan." : status === "diarsipkan" ? "Peserta dipindahkan ke arsip." : status === "gagal" ? "Data belum tersimpan. Coba lagi." : "Periksa kembali isian data."}</p>}

      <div className="grid gap-3 sm:grid-cols-3">
        <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Peserta aktif</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{peserta.length}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Dana terkumpul</CardTitle></CardHeader><CardContent className="text-xl font-semibold">{formatRupiah(terkumpul)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm text-muted-foreground">Sisa dari target</CardTitle></CardHeader><CardContent className="text-xl font-semibold">{formatRupiah(sisa)}</CardContent></Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(20rem,0.7fr)_minmax(0,1.3fr)]">
        <Card>
          <CardHeader><CardTitle>Tambah peserta</CardTitle></CardHeader>
          <CardContent>
            <form action={tambahPesertaKurban} className="grid gap-3">
              <label className="grid gap-1 text-sm font-medium">Tahun<input type="number" name="tahun" min="2000" max="2200" defaultValue={tahun} required className="h-10 rounded-md border bg-background px-3" /></label>
              <label className="grid gap-1 text-sm font-medium">Nama peserta<input name="nama" required maxLength={120} className="h-10 rounded-md border bg-background px-3" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm font-medium">Jenis hewan<select name="jenis_hewan" className="h-10 rounded-md border bg-background px-3"><option value="sapi">Sapi</option><option value="kambing">Kambing</option><option value="domba">Domba</option></select></label>
                <label className="grid gap-1 text-sm font-medium">Jumlah bagian<input type="number" name="jumlah_bagian" min="1" max="100" defaultValue="1" required className="h-10 rounded-md border bg-background px-3" /></label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm font-medium">Total iuran<input type="number" name="nominal_total" min="0" step="1" defaultValue="0" required className="h-10 rounded-md border bg-background px-3" /></label>
                <label className="grid gap-1 text-sm font-medium">Sudah dibayar<input type="number" name="sudah_dibayar" min="0" step="1" defaultValue="0" required className="h-10 rounded-md border bg-background px-3" /></label>
              </div>
              <label className="grid gap-1 text-sm font-medium">Catatan<textarea name="catatan" maxLength={300} rows={2} className="rounded-md border bg-background px-3 py-2" /></label>
              <Button type="submit" className="w-fit"><HeartHandshakeIcon /> Simpan peserta</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Daftar peserta {tahun}</CardTitle></CardHeader>
          <CardContent>
            {peserta.length ? <div className="overflow-x-auto"><table className="w-full min-w-[42rem] text-left text-sm">
              <thead className="border-b text-xs text-muted-foreground"><tr><th className="py-2 pr-3">Peserta</th><th className="py-2 pr-3">Hewan / bagian</th><th className="py-2 pr-3">Pembayaran</th><th className="py-2">Aksi</th></tr></thead>
              <tbody className="divide-y">{peserta.map((item) => <tr key={item.id}>
                <td className="py-3 pr-3"><span className="font-medium">{item.nama}</span>{item.catatan && <span className="block text-xs text-muted-foreground">{item.catatan}</span>}</td>
                <td className="py-3 pr-3 capitalize">{item.jenis_hewan}<span className="block text-xs text-muted-foreground">{item.jumlah_bagian} bagian</span></td>
                <td className="py-3 pr-3"><form action={ubahPembayaranKurban} className="flex items-center gap-2"><input type="hidden" name="id" value={item.id} /><input type="number" name="sudah_dibayar" min="0" max={item.nominal_total} defaultValue={item.sudah_dibayar} aria-label={`Pembayaran ${item.nama}`} className="h-9 w-32 rounded-md border bg-background px-2" /><Button size="sm" variant="outline">Simpan</Button></form><span className="mt-1 block text-xs text-muted-foreground">dari {formatRupiah(item.nominal_total)}</span></td>
                <td className="py-3"><form action={arsipkanPesertaKurban}><input type="hidden" name="id" value={item.id} /><Button size="sm" variant="ghost" type="submit">Arsipkan</Button></form></td>
              </tr>)}</tbody>
            </table></div> : <EmptyState icon={HeartHandshakeIcon} judul="Belum ada peserta kurban" deskripsi="Tambahkan peserta pertama untuk mulai mencatat hewan, bagian, dan pembayaran." />}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
