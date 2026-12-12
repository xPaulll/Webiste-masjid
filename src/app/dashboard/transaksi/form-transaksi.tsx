"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CameraIcon, FileTextIcon, Loader2Icon, PaperclipIcon, Trash2Icon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { InputRupiah } from "@/components/input-rupiah";
import { PilihJenis } from "@/components/pilih-jenis";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ACCEPT_BUKTI, buatPathBukti } from "@/lib/bukti";
import type { OpsiKategori, OpsiPos } from "@/lib/data/master";
import { hariIni } from "@/lib/format";
import { siapkanFileBukti, unggahBukti } from "@/lib/unggah-bukti";
import { cn } from "@/lib/utils";
import { skemaFormTransaksi, type FormTransaksi } from "@/lib/validasi/transaksi";

import { tambahTransaksi, ubahTransaksi } from "./actions";
import { LihatBukti } from "./lihat-bukti";

const KUNCI_POS_TERAKHIR = "kas-masjid:pos-terakhir";

export type NilaiAwalTransaksi = FormTransaksi & { id: string; bukti_path: string | null };

export function FormTransaksiPengurus({
  opsiPos,
  opsiKategori,
  awal,
}: {
  opsiPos: OpsiPos[];
  opsiKategori: OpsiKategori[];
  awal?: NilaiAwalTransaksi;
}) {
  const router = useRouter();
  const modeEdit = Boolean(awal);
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const [idTransaksi, setIdTransaksi] = useState(() => awal?.id ?? crypto.randomUUID());
  const [fileBaru, setFileBaru] = useState<File | null>(null);
  const [hapusBuktiLama, setHapusBuktiLama] = useState(false);
  const inputKamera = useRef<HTMLInputElement>(null);
  const inputFile = useRef<HTMLInputElement>(null);

  const form = useForm<FormTransaksi>({
    resolver: zodResolver(skemaFormTransaksi),
    defaultValues: awal
      ? {
          jenis: awal.jenis,
          pos_kas_id: awal.pos_kas_id,
          kategori_id: awal.kategori_id,
          tanggal: awal.tanggal,
          nominal: awal.nominal,
          keterangan: awal.keterangan,
          nama_donatur: awal.nama_donatur,
        }
      : {
          jenis: "masuk",
          pos_kas_id: "",
          kategori_id: "",
          tanggal: hariIni(),
          nominal: undefined,
          keterangan: "",
          nama_donatur: "",
        },
  });

  const jenis = useWatch({ control: form.control, name: "jenis" });

  // Pos kas: hanya yang aktif, plus pos lama transaksi ini (kalau sudah nonaktif).
  const posTersedia = opsiPos.filter((p) => p.aktif || p.id === awal?.pos_kas_id);
  const kategoriTersedia = opsiKategori.filter(
    (k) => k.jenis === jenis && (k.aktif || k.id === awal?.kategori_id),
  );

  // Form baru: pakai pos kas terakhir yang dipakai di perangkat ini.
  useEffect(() => {
    if (modeEdit) return;
    let tersimpan: string | null = null;
    try {
      tersimpan = window.localStorage.getItem(KUNCI_POS_TERAKHIR);
    } catch {
      // localStorage bisa diblokir (mode privat); abaikan.
    }
    const pilihan = opsiPos.find((p) => p.aktif && p.id === tersimpan) ?? opsiPos.find((p) => p.aktif);
    if (pilihan && !form.getValues("pos_kas_id")) form.setValue("pos_kas_id", pilihan.id);
  }, [modeEdit, opsiPos, form]);

  const previewUrl = useMemo(
    () => (fileBaru && fileBaru.type.startsWith("image/") ? URL.createObjectURL(fileBaru) : null),
    [fileBaru],
  );
  useEffect(() => () => void (previewUrl && URL.revokeObjectURL(previewUrl)), [previewUrl]);

  function pilihFile(file: File | undefined) {
    if (!file) return;
    setFileBaru(file);
    setHapusBuktiLama(false);
  }

  function onSubmit(nilai: FormTransaksi) {
    startTransition(async () => {
      // undefined = bukti tidak berubah (hanya saat edit).
      let buktiPath: string | null | undefined = modeEdit ? (hapusBuktiLama ? null : undefined) : null;

      if (fileBaru) {
        try {
          setStatus("Mengompres dan mengunggah bukti...");
          const siap = await siapkanFileBukti(fileBaru);
          const path = buatPathBukti(nilai.pos_kas_id, nilai.tanggal, idTransaksi, siap.ext);
          await unggahBukti(path, siap, path === awal?.bukti_path);
          buktiPath = path;
        } catch (e) {
          setStatus(null);
          toast.error(e instanceof Error ? e.message : "Upload bukti gagal.");
          return;
        }
      }

      setStatus("Menyimpan...");
      const payload = { ...nilai, id: idTransaksi, bukti_path: buktiPath };
      const hasil = modeEdit ? await ubahTransaksi(payload) : await tambahTransaksi(payload);
      setStatus(null);

      if (!hasil.ok) {
        toast.error(hasil.pesan);
        return;
      }

      try {
        window.localStorage.setItem(KUNCI_POS_TERAKHIR, nilai.pos_kas_id);
      } catch {
        // abaikan
      }

      if (modeEdit) {
        toast.success(hasil.pesan);
        router.push("/dashboard/transaksi");
        return;
      }

      toast.success(hasil.pesan, {
        action: { label: "Lihat daftar", onClick: () => router.push("/dashboard/transaksi") },
      });
      // Siap input berikutnya: jenis, pos, dan tanggal dipertahankan.
      form.reset({
        jenis: nilai.jenis,
        pos_kas_id: nilai.pos_kas_id,
        tanggal: nilai.tanggal,
        kategori_id: "",
        nominal: undefined,
        keterangan: "",
        nama_donatur: "",
      });
      setFileBaru(null);
      setIdTransaksi(crypto.randomUUID());
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const adaBuktiLama = Boolean(awal?.bukti_path) && !hapusBuktiLama && !fileBaru;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <Controller
          name="jenis"
          control={form.control}
          render={({ field }) => (
            <PilihJenis
              value={field.value}
              disabled={pending}
              onChange={(j) => {
                field.onChange(j);
                const kat = opsiKategori.find((k) => k.id === form.getValues("kategori_id"));
                if (kat && kat.jenis !== j) form.setValue("kategori_id", "");
              }}
            />
          )}
        />

        <Controller
          name="nominal"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="nominal">Nominal</FieldLabel>
              <InputRupiah
                id="nominal"
                name={field.name}
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="0"
                autoFocus={!modeEdit}
                disabled={pending}
                className="h-14 text-2xl font-semibold md:text-2xl"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="kategori_id"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel id="label-kategori">Kategori</FieldLabel>
              {kategoriTersedia.length === 0 ? (
                <FieldDescription>
                  Belum ada kategori aktif.{" "}
                  <Link href="/dashboard/kategori" className="underline">
                    Tambah kategori
                  </Link>
                </FieldDescription>
              ) : (
                <div role="radiogroup" aria-labelledby="label-kategori" className="flex flex-wrap gap-2">
                  {kategoriTersedia.map((k) => {
                    const dipilih = field.value === k.id;
                    return (
                      <button
                        key={k.id}
                        type="button"
                        role="radio"
                        aria-checked={dipilih}
                        disabled={pending}
                        onClick={() => field.onChange(k.id)}
                        className={cn(
                          "rounded-full border px-3.5 py-2 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          dipilih
                            ? "border-primary bg-primary text-primary-foreground"
                            : "bg-background hover:bg-muted",
                        )}
                      >
                        {k.nama}
                      </button>
                    );
                  })}
                </div>
              )}
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="pos_kas_id"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="pos-kas">Pos kas</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={pending}>
                  <SelectTrigger id="pos-kas" className="h-11 w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Pilih pos kas" />
                  </SelectTrigger>
                  <SelectContent>
                    {posTersedia.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nama}
                        {!p.aktif && " (nonaktif)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="tanggal"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="tanggal">Tanggal</FieldLabel>
                <Input
                  {...field}
                  id="tanggal"
                  type="date"
                  max={hariIni()}
                  disabled={pending}
                  className="h-11"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>

        <Controller
          name="keterangan"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="keterangan">Keterangan</FieldLabel>
              <Textarea
                {...field}
                id="keterangan"
                rows={2}
                disabled={pending}
                placeholder={jenis === "masuk" ? "Contoh: Infaq Jumat pekan ke-2" : "Contoh: Bayar listrik bulan Desember"}
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>Keterangan tampil di halaman publik. Jangan tulis nama donatur di sini.</FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        {jenis === "masuk" && (
          <Controller
            name="nama_donatur"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="nama-donatur">Nama donatur (opsional)</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    {...field}
                    id="nama-donatur"
                    disabled={pending}
                    autoComplete="off"
                    className="h-11"
                    aria-invalid={fieldState.invalid}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 shrink-0"
                    disabled={pending}
                    onClick={() => form.setValue("nama_donatur", "Hamba Allah", { shouldDirty: true })}
                  >
                    Hamba Allah
                  </Button>
                </div>
                <FieldDescription>Hanya terlihat oleh pengurus.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        )}

        <Field>
          <FieldLabel>Bukti nota (opsional)</FieldLabel>
          <input
            ref={inputKamera}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              pilihFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <input
            ref={inputFile}
            type="file"
            accept={ACCEPT_BUKTI}
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              pilihFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          {fileBaru ? (
            <div className="flex items-center gap-3 rounded-lg border p-2">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- preview lokal (blob URL)
                <img src={previewUrl} alt="Pratinjau bukti" className="size-16 rounded-md object-cover" />
              ) : (
                <div className="flex size-16 items-center justify-center rounded-md bg-muted">
                  <FileTextIcon className="size-6 text-muted-foreground" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{fileBaru.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(fileBaru.size / 1024 / 1024).toFixed(2)} MB
                  {fileBaru.type.startsWith("image/") && " · akan dikompres"}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Batal pilih file"
                disabled={pending}
                onClick={() => setFileBaru(null)}
              >
                <XIcon />
              </Button>
            </div>
          ) : adaBuktiLama ? (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border p-2">
              <span className="flex-1 px-1 text-sm">Bukti sudah tersimpan.</span>
              <LihatBukti transaksiId={idTransaksi} label="Lihat" />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => setHapusBuktiLama(true)}
              >
                <Trash2Icon /> Hapus
              </Button>
            </div>
          ) : null}

          {!fileBaru && (
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11"
                disabled={pending}
                onClick={() => inputKamera.current?.click()}
              >
                <CameraIcon /> {adaBuktiLama ? "Ganti (foto)" : "Foto"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11"
                disabled={pending}
                onClick={() => inputFile.current?.click()}
              >
                <PaperclipIcon /> {adaBuktiLama ? "Ganti (file)" : "Pilih file"}
              </Button>
            </div>
          )}
          {hapusBuktiLama && (
            <FieldDescription>
              Bukti lama akan dihapus saat disimpan.{" "}
              <button type="button" className="underline" onClick={() => setHapusBuktiLama(false)}>
                Batalkan
              </button>
            </FieldDescription>
          )}
          <FieldDescription>JPG, PNG, WEBP, atau PDF. Maksimal 5 MB. Foto dikompres otomatis.</FieldDescription>
        </Field>
      </FieldGroup>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {modeEdit && (
          <Button type="button" variant="outline" size="lg" className="h-12" disabled={pending} onClick={() => router.back()}>
            Batal
          </Button>
        )}
        <Button type="submit" size="lg" className="h-12 text-base sm:min-w-40" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" />}
          {pending ? (status ?? "Menyimpan...") : modeEdit ? "Simpan perubahan" : "Simpan"}
        </Button>
      </div>
    </form>
  );
}
