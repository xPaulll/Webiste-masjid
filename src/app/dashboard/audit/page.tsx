import { HistoryIcon, SearchXIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Paginasi } from "@/components/paginasi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AKSI_AUDIT, getDaftarAudit, skemaFilterAudit, TABEL_AUDIT, type BarisAudit } from "@/lib/data/audit";
import { formatWaktu } from "@/lib/format";

import { formatNilai, labelField, perubahan, ringkasanRekaman } from "./format-audit";

export const metadata: Metadata = { title: "Riwayat Perubahan" };

const KELAS_INPUT =
  "h-9 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

const WARNA_AKSI = {
  insert: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  update: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  delete: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
} as const;

export default async function AuditPage({ searchParams }: PageProps<"/dashboard/audit">) {
  const sp = await searchParams;
  const filter = skemaFilterAudit.parse(sp);
  const { baris, total, jumlahHalaman, namaReferensi } = await getDaftarAudit(filter);
  const adaFilter = Boolean(filter.tabel || filter.aksi);

  function urlHalaman(hal: number) {
    const p = new URLSearchParams();
    if (filter.tabel) p.set("tabel", filter.tabel);
    if (filter.aksi) p.set("aksi", filter.aksi);
    if (hal > 1) p.set("hal", String(hal));
    const qs = p.toString();
    return qs ? `/dashboard/audit?${qs}` : "/dashboard/audit";
  }

  return (
    <>
      <PageHeader
        judul="Riwayat Perubahan"
        deskripsi={`${total.toLocaleString("id-ID")} catatan${adaFilter ? " sesuai filter" : ""}. Catatan tidak bisa diubah atau dihapus.`}
      />

      <form action="/dashboard/audit" method="get" className="mb-4 grid grid-cols-2 items-end gap-3 sm:flex">
        <label className="flex flex-col gap-1.5 text-sm font-medium sm:w-44">
          Data
          <select name="tabel" defaultValue={filter.tabel ?? ""} className={KELAS_INPUT}>
            <option value="">Semua data</option>
            {Object.entries(TABEL_AUDIT).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium sm:w-44">
          Aksi
          <select name="aksi" defaultValue={filter.aksi ?? ""} className={KELAS_INPUT}>
            <option value="">Semua aksi</option>
            {Object.entries(AKSI_AUDIT).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" size="lg" variant="outline">
          Terapkan
        </Button>
        {adaFilter && (
          <Button asChild size="lg" variant="ghost">
            <Link href="/dashboard/audit">Reset</Link>
          </Button>
        )}
      </form>

      {baris.length === 0 ? (
        <EmptyState
          icon={adaFilter ? SearchXIcon : HistoryIcon}
          judul={adaFilter ? "Tidak ada catatan yang cocok" : "Belum ada perubahan"}
          deskripsi={adaFilter ? "Coba ubah filter." : "Setiap perubahan data kas akan tercatat di sini."}
        />
      ) : (
        <>
          <ol className="flex flex-col gap-2">
            {baris.map((a) => (
              <li key={a.id}>
                <ItemAudit a={a} nama={namaReferensi} />
              </li>
            ))}
          </ol>
          <Paginasi hal={filter.hal} jumlahHalaman={jumlahHalaman} href={urlHalaman} />
        </>
      )}
    </>
  );
}

function ItemAudit({ a, nama }: { a: BarisAudit; nama: Record<string, string> }) {
  const daftar = perubahan(a);
  const label = TABEL_AUDIT[a.tabel as keyof typeof TABEL_AUDIT] ?? a.tabel;

  return (
    <Card className="gap-2 py-3">
      <CardContent className="flex flex-col gap-2 px-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${WARNA_AKSI[a.aksi]}`}>
            {AKSI_AUDIT[a.aksi]}
          </span>
          <span className="text-sm font-medium">{label}</span>
          {(a.baru?.transfer_id ?? a.lama?.transfer_id) ? <Badge variant="secondary">Transfer</Badge> : null}
          <span className="ml-auto text-xs text-muted-foreground">{formatWaktu(a.waktu)}</span>
        </div>
        <p className="text-sm">{ringkasanRekaman(a, nama)}</p>
        <p className="text-xs text-muted-foreground">oleh {a.pengguna}</p>

        {daftar.length > 0 && (
          <details className="group text-sm">
            <summary className="cursor-pointer text-xs font-medium text-primary select-none">
              {a.aksi === "update" ? `Lihat ${daftar.length} perubahan` : "Lihat detail"}
            </summary>
            <dl className="mt-2 grid grid-cols-[minmax(6rem,auto)_1fr] gap-x-3 gap-y-1.5 rounded-lg bg-muted/50 p-3">
              {daftar.map((d) => (
                <div key={d.field} className="contents">
                  <dt className="text-muted-foreground">{labelField(d.field)}</dt>
                  <dd className="min-w-0 break-words">
                    {a.aksi === "update" ? (
                      <>
                        <span className="text-muted-foreground line-through">
                          {formatNilai(d.field, d.lama, nama)}
                        </span>{" "}
                        → <span className="font-medium">{formatNilai(d.field, d.baru, nama)}</span>
                      </>
                    ) : (
                      formatNilai(d.field, a.aksi === "delete" ? d.lama : d.baru, nama)
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
