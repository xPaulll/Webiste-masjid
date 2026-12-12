import { ArrowLeftRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getOpsiKategori, getOpsiPos } from "@/lib/data/master";
import { createClient } from "@/lib/supabase/server";
import { skemaId } from "@/lib/validasi/master";

import { FormTransaksiPengurus } from "../../form-transaksi";

export const metadata: Metadata = { title: "Ubah Transaksi" };

export default async function EditTransaksiPage({ params }: PageProps<"/dashboard/transaksi/[id]/edit">) {
  const { id } = await params;
  const idValid = skemaId.safeParse(id);
  if (!idValid.success) notFound();

  const supabase = await createClient();
  const [{ data: trx }, opsiPos, opsiKategori] = await Promise.all([
    supabase
      .from("transaksi")
      .select("id, jenis, pos_kas_id, kategori_id, tanggal, nominal, keterangan, nama_donatur, bukti_path, transfer_id, deleted_at")
      .eq("id", idValid.data)
      .maybeSingle(),
    getOpsiPos(),
    getOpsiKategori(),
  ]);

  if (!trx || trx.deleted_at) notFound();

  if (trx.transfer_id) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader judul="Ubah Transaksi" />
        <EmptyState
          icon={ArrowLeftRightIcon}
          judul="Transaksi transfer tidak bisa diubah"
          deskripsi="Supaya kedua sisi transfer tetap seimbang, hapus transfer ini dari daftar transaksi lalu buat transfer baru."
          aksi={
            <Button asChild variant="outline">
              <Link href="/dashboard/transaksi">Kembali ke daftar</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader judul="Ubah Transaksi" deskripsi="Setiap perubahan tercatat di riwayat perubahan." />
      <Card>
        <CardContent>
          <FormTransaksiPengurus
            opsiPos={opsiPos}
            opsiKategori={opsiKategori}
            awal={{
              id: trx.id,
              jenis: trx.jenis,
              pos_kas_id: trx.pos_kas_id,
              kategori_id: trx.kategori_id,
              tanggal: trx.tanggal,
              nominal: Number(trx.nominal),
              keterangan: trx.keterangan,
              nama_donatur: trx.nama_donatur ?? "",
              bukti_path: trx.bukti_path,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
