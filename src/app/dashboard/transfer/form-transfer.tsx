"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDownIcon, Loader2Icon } from "lucide-react";
import { useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { InputRupiah } from "@/components/input-rupiah";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah, hariIni } from "@/lib/format";
import { skemaTransfer, type InputTransfer } from "@/lib/validasi/transaksi";

import { buatTransfer } from "./actions";

type PosSaldo = { id: string; nama: string; saldo: number };

export function FormTransfer({ daftarPos }: { daftarPos: PosSaldo[] }) {
  const [pending, startTransition] = useTransition();

  const form = useForm<InputTransfer>({
    resolver: zodResolver(skemaTransfer),
    defaultValues: {
      pos_asal: "",
      pos_tujuan: "",
      nominal: undefined,
      tanggal: hariIni(),
      keterangan: "",
    },
  });

  const posAsal = useWatch({ control: form.control, name: "pos_asal" });
  const saldoAsal = daftarPos.find((p) => p.id === posAsal)?.saldo;

  function onSubmit(nilai: InputTransfer) {
    if (saldoAsal !== undefined && nilai.nominal > saldoAsal) {
      form.setError("nominal", { message: `Melebihi saldo pos asal (${formatRupiah(saldoAsal)})` });
      return;
    }
    startTransition(async () => {
      const hasil = await buatTransfer(nilai);
      if (hasil.ok) {
        toast.success(hasil.pesan);
        form.reset({ pos_asal: "", pos_tujuan: "", nominal: undefined, tanggal: hariIni(), keterangan: "" });
      } else {
        toast.error(hasil.pesan);
      }
    });
  }

  const pilihPos = (id: string, value: string, onChange: (v: string) => void, kecuali?: string, invalid?: boolean) => (
    <Select value={value} onValueChange={onChange} disabled={pending}>
      <SelectTrigger id={id} className="h-11 w-full" aria-invalid={invalid}>
        <SelectValue placeholder="Pilih pos kas" />
      </SelectTrigger>
      <SelectContent>
        {daftarPos
          .filter((p) => p.id !== kecuali)
          .map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.nama} · {formatRupiah(p.saldo)}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <Controller
          name="pos_asal"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="pos-asal">Dari pos</FieldLabel>
              {pilihPos("pos-asal", field.value, (v) => {
                field.onChange(v);
                if (form.getValues("pos_tujuan") === v) form.setValue("pos_tujuan", "");
              }, undefined, fieldState.invalid)}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <div className="-my-2 flex justify-center" aria-hidden>
          <ArrowDownIcon className="size-5 text-muted-foreground" />
        </div>

        <Controller
          name="pos_tujuan"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="pos-tujuan">Ke pos</FieldLabel>
              {pilihPos("pos-tujuan", field.value, field.onChange, posAsal, fieldState.invalid)}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="nominal"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="nominal-transfer">Nominal</FieldLabel>
              <InputRupiah
                id="nominal-transfer"
                name={field.name}
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="0"
                disabled={pending}
                className="h-12 text-xl font-semibold md:text-xl"
                aria-invalid={fieldState.invalid}
              />
              {saldoAsal !== undefined && (
                <FieldDescription>Saldo tersedia: {formatRupiah(saldoAsal)}</FieldDescription>
              )}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="tanggal"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="tanggal-transfer">Tanggal</FieldLabel>
              <Input {...field} id="tanggal-transfer" type="date" max={hariIni()} className="h-11" disabled={pending} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="keterangan"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="keterangan-transfer">Keterangan (opsional)</FieldLabel>
              <Textarea {...field} id="keterangan-transfer" rows={2} disabled={pending} placeholder="Contoh: Subsidi kegiatan TPA" aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit" size="lg" className="h-12 text-base" disabled={pending}>
        {pending && <Loader2Icon className="animate-spin" />}
        {pending ? "Memproses..." : "Transfer"}
      </Button>
    </form>
  );
}
