"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { type ReactNode, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { PilihJenis } from "@/components/pilih-jenis";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { skemaKategori, type InputKategori, type Jenis } from "@/lib/validasi/master";

import { tambahKategori, ubahKategori } from "./actions";

export function DialogKategori({
  trigger,
  awal,
  jenisAwal = "masuk",
}: {
  trigger: ReactNode;
  awal?: { id: string } & InputKategori;
  jenisAwal?: Jenis;
}) {
  const [buka, setBuka] = useState(false);
  const [pending, startTransition] = useTransition();

  const form = useForm<InputKategori>({
    resolver: zodResolver(skemaKategori),
    defaultValues: { nama: awal?.nama ?? "", jenis: awal?.jenis ?? jenisAwal },
  });

  function onSubmit(nilai: InputKategori) {
    startTransition(async () => {
      const hasil = awal ? await ubahKategori(awal.id, nilai) : await tambahKategori(nilai);
      if (hasil.ok) {
        toast.success(hasil.pesan);
        setBuka(false);
      } else {
        toast.error(hasil.pesan);
      }
    });
  }

  return (
    <Dialog
      open={buka}
      onOpenChange={(v) => {
        if (pending) return;
        setBuka(v);
        if (v) form.reset({ nama: awal?.nama ?? "", jenis: awal?.jenis ?? jenisAwal });
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{awal ? "Ubah Kategori" : "Tambah Kategori"}</DialogTitle>
          <DialogDescription>Kategori dipakai untuk mengelompokkan transaksi di laporan.</DialogDescription>
        </DialogHeader>

        <form id="form-kategori" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Controller
              name="jenis"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Jenis</FieldLabel>
                  <PilihJenis value={field.value} onChange={field.onChange} />
                  {awal && (
                    <FieldDescription>
                      Jenis tidak bisa diubah kalau kategori sudah dipakai transaksi.
                    </FieldDescription>
                  )}
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="nama"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="kategori-nama">Nama kategori</FieldLabel>
                  <Input {...field} id="kategori-nama" placeholder="Contoh: Infaq Idul Fitri" aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button type="submit" form="form-kategori" disabled={pending} className="w-full sm:w-auto">
            {pending && <Loader2Icon className="animate-spin" />}
            {awal ? "Simpan perubahan" : "Tambah"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
