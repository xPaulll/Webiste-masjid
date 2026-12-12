"use client";

import { PencilIcon, PowerIcon, PowerOffIcon } from "lucide-react";

import { Konfirmasi } from "@/components/konfirmasi";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import type { InputPosKas } from "@/lib/validasi/master";

import { aturAktifPosKas } from "./actions";
import { DialogPosKas } from "./form-pos-kas";

export function AksiPosKas({
  pos,
  saldo,
}: {
  pos: { id: string; aktif: boolean } & InputPosKas;
  saldo: number;
}) {
  return (
    <div className="flex gap-2">
      <DialogPosKas
        awal={pos}
        trigger={
          <Button variant="outline" size="sm">
            <PencilIcon /> Ubah
          </Button>
        }
      />
      {pos.aktif ? (
        <Konfirmasi
          trigger={
            <Button variant="ghost" size="sm">
              <PowerOffIcon /> Nonaktifkan
            </Button>
          }
          judul={`Nonaktifkan ${pos.nama}?`}
          deskripsi={
            <>
              Pos kas nonaktif tidak bisa dipakai untuk transaksi baru. Data lama tetap tersimpan dan
              bisa diaktifkan lagi kapan saja.
              {saldo !== 0 && (
                <span className="mt-2 block font-medium text-foreground">
                  Saldo pos ini masih {formatRupiah(saldo)}. Sebaiknya pindahkan dulu lewat menu Transfer.
                </span>
              )}
            </>
          }
          labelAksi="Nonaktifkan"
          destruktif
          aksi={() => aturAktifPosKas(pos.id, false)}
        />
      ) : (
        <Konfirmasi
          trigger={
            <Button variant="ghost" size="sm">
              <PowerIcon /> Aktifkan
            </Button>
          }
          judul={`Aktifkan ${pos.nama}?`}
          deskripsi="Pos kas akan bisa dipakai lagi untuk transaksi baru."
          labelAksi="Aktifkan"
          aksi={() => aturAktifPosKas(pos.id, true)}
        />
      )}
    </div>
  );
}
