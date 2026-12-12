import { PencilIcon, PlusIcon, PowerIcon, PowerOffIcon, TagsIcon } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { Konfirmasi } from "@/components/konfirmasi";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getOpsiKategori, type OpsiKategori } from "@/lib/data/master";
import { JENIS, LABEL_JENIS, type Jenis } from "@/lib/validasi/master";

import { aturAktifKategori } from "./actions";
import { DialogKategori } from "./form-kategori";

export const metadata: Metadata = { title: "Kategori" };

export default async function KategoriPage() {
  const semua = await getOpsiKategori();

  return (
    <>
      <PageHeader
        judul="Kategori"
        deskripsi="Kelompok pemasukan dan pengeluaran. Kategori nonaktif tidak muncul di form."
        aksi={
          <DialogKategori
            trigger={
              <Button>
                <PlusIcon /> Tambah Kategori
              </Button>
            }
          />
        }
      />

      <Tabs defaultValue="masuk">
        <TabsList className="w-full sm:w-auto">
          {JENIS.map((j) => (
            <TabsTrigger key={j} value={j} className="flex-1 sm:flex-none">
              {LABEL_JENIS[j]} ({semua.filter((k) => k.jenis === j).length})
            </TabsTrigger>
          ))}
        </TabsList>
        {JENIS.map((j) => (
          <TabsContent key={j} value={j} className="mt-3">
            <DaftarKategori jenis={j} daftar={semua.filter((k) => k.jenis === j)} />
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}

function DaftarKategori({ jenis, daftar }: { jenis: Jenis; daftar: OpsiKategori[] }) {
  if (daftar.length === 0) {
    return (
      <EmptyState
        icon={TagsIcon}
        judul={`Belum ada kategori ${LABEL_JENIS[jenis].toLowerCase()}`}
        aksi={
          <DialogKategori
            jenisAwal={jenis}
            trigger={
              <Button variant="outline">
                <PlusIcon /> Tambah
              </Button>
            }
          />
        }
      />
    );
  }

  return (
    <Card className="py-0">
      <CardContent className="divide-y px-0">
        {daftar.map((k) => (
          <div key={k.id} className="flex items-center gap-2 px-4 py-3">
            <span className={k.aktif ? "flex-1 truncate" : "flex-1 truncate text-muted-foreground"}>{k.nama}</span>
            {!k.aktif && <Badge variant="secondary">Nonaktif</Badge>}
            <DialogKategori
              awal={{ id: k.id, nama: k.nama, jenis: k.jenis }}
              trigger={
                <Button variant="ghost" size="icon" aria-label={`Ubah ${k.nama}`}>
                  <PencilIcon />
                </Button>
              }
            />
            {k.aktif ? (
              <Konfirmasi
                trigger={
                  <Button variant="ghost" size="icon" aria-label={`Nonaktifkan ${k.nama}`}>
                    <PowerOffIcon />
                  </Button>
                }
                judul={`Nonaktifkan "${k.nama}"?`}
                deskripsi="Kategori tidak muncul lagi di form transaksi baru. Transaksi lama tetap memakai kategori ini."
                labelAksi="Nonaktifkan"
                destruktif
                aksi={aturAktifKategori.bind(null, k.id, false)}
              />
            ) : (
              <Konfirmasi
                trigger={
                  <Button variant="ghost" size="icon" aria-label={`Aktifkan ${k.nama}`}>
                    <PowerIcon />
                  </Button>
                }
                judul={`Aktifkan "${k.nama}"?`}
                deskripsi="Kategori akan muncul lagi di form transaksi."
                labelAksi="Aktifkan"
                aksi={aturAktifKategori.bind(null, k.id, true)}
              />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
