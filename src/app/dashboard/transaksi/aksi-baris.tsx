"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";

import { Konfirmasi } from "@/components/konfirmasi";
import { Button } from "@/components/ui/button";
import { formatRupiah, formatTanggal } from "@/lib/format";

import { hapusTransaksi } from "./actions";
import { LihatBukti } from "./lihat-bukti";

export function AksiBarisTransaksi({
  id,
  adaBukti,
  transfer,
  ringkasan,
}: {
  id: string;
  adaBukti: boolean;
  transfer: boolean;
  ringkasan: { tanggal: string; nominal: number; keterangan: string };
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      {adaBukti && <LihatBukti transaksiId={id} variant="ghost" label="Bukti" />}
      {!transfer && (
        <Button asChild variant="ghost" size="icon-sm" aria-label="Ubah transaksi">
          <Link href={`/dashboard/transaksi/${id}/edit`}>
            <PencilIcon />
          </Link>
        </Button>
      )}
      <Konfirmasi
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label="Hapus transaksi">
            <Trash2Icon />
          </Button>
        }
        judul={transfer ? "Hapus transfer ini?" : "Hapus transaksi ini?"}
        deskripsi={
          <>
            {formatTanggal(ringkasan.tanggal)} · {formatRupiah(ringkasan.nominal)}
            {ringkasan.keterangan && <> · {ringkasan.keterangan}</>}
            <span className="mt-2 block">
              {transfer
                ? "Kedua sisi transfer (keluar dan masuk) akan dihapus bersamaan. "
                : ""}
              Data tidak hilang permanen dan tetap tercatat di riwayat perubahan.
            </span>
          </>
        }
        labelAksi="Hapus"
        destruktif
        aksi={() => hapusTransaksi(id)}
      />
    </div>
  );
}
