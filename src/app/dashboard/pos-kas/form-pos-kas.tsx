"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { type ReactNode, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { InputRupiah } from "@/components/input-rupiah";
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
import { Textarea } from "@/components/ui/textarea";
import { skemaPosKas, type InputPosKas } from "@/lib/validasi/master";

import { tambahPosKas, ubahPosKas } from "./actions";

export function DialogPosKas({
  trigger,
  awal,
}: {
  trigger: ReactNode;
  awal?: { id: string } & InputPosKas;
}) {
  const [buka, setBuka] = useState(false);
  const [pending, startTransition] = useTransition();
  const modeEdit = Boolean(awal);

  const form = useForm<InputPosKas>({
    resolver: zodResolver(skemaPosKas),
    defaultValues: {
      nama: awal?.nama ?? "",
      deskripsi: awal?.deskripsi ?? "",
      saldo_awal: awal?.saldo_awal ?? 0,
    },
  });

  function onSubmit(nilai: InputPosKas) {
    startTransition(async () => {
      const hasil = awal ? await ubahPosKas(awal.id, nilai) : await tambahPosKas(nilai);
      if (hasil.ok) {
        toast.success(hasil.pesan);
        setBuka(false);
        if (!modeEdit) form.reset();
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
        if (v) form.reset();
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{modeEdit ? "Ubah Pos Kas" : "Tambah Pos Kas"}</DialogTitle>
          <DialogDescription>
            Setiap pos kas punya saldo terpisah. Saldo dihitung otomatis dari transaksi.
          </DialogDescription>
        </DialogHeader>

        <form id="form-pos-kas" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Controller
              name="nama"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="pos-nama">Nama pos kas</FieldLabel>
                  <Input {...field} id="pos-nama" placeholder="Contoh: Kas Qurban" aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="deskripsi"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="pos-deskripsi">Deskripsi (opsional)</FieldLabel>
                  <Textarea {...field} id="pos-deskripsi" rows={2} aria-invalid={fieldState.invalid} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="saldo_awal"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="pos-saldo-awal">Saldo awal</FieldLabel>
                  <InputRupiah
                    id="pos-saldo-awal"
                    name={field.name}
                    value={field.value}
                    onChange={(v) => field.onChange(v ?? 0)}
                    onBlur={field.onBlur}
                    placeholder="0"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>Saldo sebelum transaksi pertama dicatat di aplikasi.</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button type="submit" form="form-pos-kas" disabled={pending} className="w-full sm:w-auto">
            {pending && <Loader2Icon className="animate-spin" />}
            {modeEdit ? "Simpan perubahan" : "Tambah"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
