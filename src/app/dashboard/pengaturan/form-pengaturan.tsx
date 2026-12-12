"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import imageCompression from "browser-image-compression";
import { ImageUpIcon, Loader2Icon, Trash2Icon } from "lucide-react";
import { useRef, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { LogoMasjid } from "@/components/logo-masjid";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import {
  BUCKET_ASET,
  skemaKataSandi,
  skemaPengaturan,
  skemaProfil,
  type InputKataSandi,
  type InputPengaturan,
  type InputProfil,
} from "@/lib/validasi/pengaturan";

import { gantiKataSandi, gantiLogo, simpanPengaturan, simpanProfil } from "./actions";

export function FormIdentitas({ awal }: { awal: InputPengaturan }) {
  const [pending, startTransition] = useTransition();
  const form = useForm<InputPengaturan>({ resolver: zodResolver(skemaPengaturan), defaultValues: awal });

  function onSubmit(nilai: InputPengaturan) {
    startTransition(async () => {
      const hasil = await simpanPengaturan(nilai);
      if (hasil.ok) {
        toast.success(hasil.pesan);
        form.reset(nilai);
      } else toast.error(hasil.pesan);
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="nama_masjid"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="nama-masjid">Nama masjid</FieldLabel>
              <Input {...field} id="nama-masjid" aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="alamat"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="alamat-masjid">Alamat</FieldLabel>
              <Textarea {...field} id="alamat-masjid" rows={2} aria-invalid={fieldState.invalid} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="nama_ketua"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="nama-ketua">Nama Ketua DKM</FieldLabel>
                <Input {...field} id="nama-ketua" aria-invalid={fieldState.invalid} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="nama_bendahara"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="nama-bendahara">Nama Bendahara</FieldLabel>
                <Input {...field} id="nama-bendahara" aria-invalid={fieldState.invalid} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>
        <FieldDescription>Nama Ketua DKM dan Bendahara muncul di kolom tanda tangan laporan PDF.</FieldDescription>
        <Button type="submit" disabled={pending || !form.formState.isDirty} className="self-start">
          {pending && <Loader2Icon className="animate-spin" />} Simpan identitas
        </Button>
      </FieldGroup>
    </form>
  );
}

export function FormLogo({ logoUrl, nama }: { logoUrl: string | null; nama: string }) {
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Logo harus JPG, PNG, atau WEBP.");
      return;
    }

    startTransition(async () => {
      try {
        // Kecilkan & simpan sebagai PNG/JPG (format yang didukung PDF).
        const tipe = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
        const kecil = await imageCompression(file, {
          maxWidthOrHeight: 512,
          maxSizeMB: 0.5,
          fileType: tipe,
          useWebWorker: true,
        });
        if (kecil.size > 1024 * 1024) {
          toast.error("Logo terlalu besar setelah dikompres (maks 1 MB).");
          return;
        }
        const path = `logo/${crypto.randomUUID()}.${tipe === "image/jpeg" ? "jpg" : "png"}`;
        const supabase = createClient();
        const { error } = await supabase.storage
          .from(BUCKET_ASET)
          .upload(path, kecil, { contentType: tipe, cacheControl: "31536000", upsert: false });
        if (error) {
          toast.error("Gagal mengunggah logo.");
          return;
        }
        const hasil = await gantiLogo(path);
        if (hasil.ok) toast.success(hasil.pesan);
        else {
          await supabase.storage.from(BUCKET_ASET).remove([path]);
          toast.error(hasil.pesan);
        }
      } catch {
        toast.error("Gagal memproses gambar logo.");
      }
    });
  }

  function hapus() {
    startTransition(async () => {
      const hasil = await gantiLogo(null);
      if (hasil.ok) toast.success(hasil.pesan);
      else toast.error(hasil.pesan);
    });
  }

  return (
    <div className="flex items-center gap-4">
      <LogoMasjid logoUrl={logoUrl} nama={nama} className="size-16" tampilkanKosong />
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={pending} onClick={() => input.current?.click()}>
            {pending ? <Loader2Icon className="animate-spin" /> : <ImageUpIcon />}
            {logoUrl ? "Ganti logo" : "Unggah logo"}
          </Button>
          {logoUrl && (
            <Button type="button" variant="ghost" disabled={pending} onClick={hapus}>
              <Trash2Icon /> Hapus
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">JPG/PNG/WEBP, otomatis diperkecil. Tampil di halaman publik & kop PDF.</p>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pilih} />
    </div>
  );
}

export function FormProfil({ awal, email }: { awal: InputProfil; email: string }) {
  const [pending, startTransition] = useTransition();
  const form = useForm<InputProfil>({ resolver: zodResolver(skemaProfil), defaultValues: awal });

  function onSubmit(nilai: InputProfil) {
    startTransition(async () => {
      const hasil = await simpanProfil(nilai);
      if (hasil.ok) {
        toast.success(hasil.pesan);
        form.reset(nilai);
      } else toast.error(hasil.pesan);
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email-saya">Email</FieldLabel>
          <Input id="email-saya" value={email} readOnly disabled />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="nama_lengkap"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="nama-saya">Nama lengkap</FieldLabel>
                <Input {...field} id="nama-saya" autoComplete="name" aria-invalid={fieldState.invalid} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="jabatan"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="jabatan-saya">Jabatan (opsional)</FieldLabel>
                <Input {...field} id="jabatan-saya" placeholder="Contoh: Bendahara" aria-invalid={fieldState.invalid} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>
        <Button type="submit" disabled={pending || !form.formState.isDirty} className="self-start">
          {pending && <Loader2Icon className="animate-spin" />} Simpan profil
        </Button>
      </FieldGroup>
    </form>
  );
}

export function FormKataSandi() {
  const [pending, startTransition] = useTransition();
  const form = useForm<InputKataSandi>({
    resolver: zodResolver(skemaKataSandi),
    defaultValues: { sandi: "", ulangi: "" },
  });

  function onSubmit(nilai: InputKataSandi) {
    startTransition(async () => {
      const hasil = await gantiKataSandi(nilai);
      if (hasil.ok) {
        toast.success(hasil.pesan);
        form.reset();
      } else toast.error(hasil.pesan);
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="sandi"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="sandi-baru">Kata sandi baru</FieldLabel>
                <Input {...field} id="sandi-baru" type="password" autoComplete="new-password" aria-invalid={fieldState.invalid} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="ulangi"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="sandi-ulangi">Ulangi kata sandi</FieldLabel>
                <Input {...field} id="sandi-ulangi" type="password" autoComplete="new-password" aria-invalid={fieldState.invalid} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>
        <Button type="submit" disabled={pending} className="self-start">
          {pending && <Loader2Icon className="animate-spin" />} Ganti kata sandi
        </Button>
      </FieldGroup>
    </form>
  );
}
