import { PlusIcon, WalletIcon } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getPosKasSaldo } from "@/lib/data/master";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

import { AksiPosKas } from "./aksi-pos-kas";
import { DialogPosKas } from "./form-pos-kas";

export const metadata: Metadata = { title: "Pos Kas" };

export default async function PosKasPage() {
  const daftar = await getPosKasSaldo();
  const totalAktif = daftar.filter((p) => p.aktif).reduce((s, p) => s + p.saldo, 0);

  const tombolTambah = (
    <Button>
      <PlusIcon /> Tambah Pos Kas
    </Button>
  );

  return (
    <>
      <PageHeader
        judul="Pos Kas"
        deskripsi={`Total saldo pos aktif: ${formatRupiah(totalAktif)}`}
        aksi={<DialogPosKas trigger={tombolTambah} />}
      />

      {daftar.length === 0 ? (
        <EmptyState
          icon={WalletIcon}
          judul="Belum ada pos kas"
          deskripsi="Tambahkan pos kas pertama, misalnya Kas Umum."
          aksi={<DialogPosKas trigger={tombolTambah} />}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {daftar.map((pos) => (
            <Card key={pos.id} className={cn(!pos.aktif && "opacity-70")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="truncate">{pos.nama}</span>
                  {!pos.aktif && <Badge variant="secondary">Nonaktif</Badge>}
                </CardTitle>
                {pos.deskripsi && <CardDescription className="line-clamp-2">{pos.deskripsi}</CardDescription>}
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Saldo saat ini</p>
                  <p
                    className={cn(
                      "text-2xl font-semibold tabular-nums",
                      pos.saldo < 0 && "text-destructive",
                    )}
                  >
                    {formatRupiah(pos.saldo)}
                  </p>
                </div>
                <dl className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Saldo awal</dt>
                    <dd className="font-medium tabular-nums">{formatRupiah(pos.saldo_awal)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Masuk</dt>
                    <dd className="font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                      {formatRupiah(pos.total_masuk)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Keluar</dt>
                    <dd className="font-medium text-rose-600 tabular-nums dark:text-rose-400">
                      {formatRupiah(pos.total_keluar)}
                    </dd>
                  </div>
                </dl>
              </CardContent>
              <CardFooter>
                <AksiPosKas
                  pos={{
                    id: pos.id,
                    aktif: pos.aktif,
                    nama: pos.nama,
                    deskripsi: pos.deskripsi ?? "",
                    saldo_awal: pos.saldo_awal,
                  }}
                  saldo={pos.saldo}
                />
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
