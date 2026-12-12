import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getOpsiKategori, getOpsiPos } from "@/lib/data/master";

import { FormTransaksiPengurus } from "../form-transaksi";

export const metadata: Metadata = { title: "Catat Transaksi" };

export default async function TransaksiBaruPage() {
  const [opsiPos, opsiKategori] = await Promise.all([getOpsiPos(), getOpsiKategori()]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader judul="Catat Transaksi" deskripsi="Pemasukan atau pengeluaran kas." />
      <Card>
        <CardContent>
          <FormTransaksiPengurus opsiPos={opsiPos} opsiKategori={opsiKategori} />
        </CardContent>
      </Card>
    </div>
  );
}
