"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { skemaLogin, type InputLogin } from "@/lib/validasi/auth";

import { masuk } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [pending, startTransition] = useTransition();
  const [lihatPassword, setLihatPassword] = useState(false);

  const form = useForm<InputLogin>({
    resolver: zodResolver(skemaLogin),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(nilai: InputLogin) {
    startTransition(async () => {
      const hasil = await masuk(nilai, next);
      // Kalau sukses, server melakukan redirect dan baris di bawah tidak dijalankan.
      if (hasil && !hasil.ok) {
        toast.error(hasil.pesan);
        form.setValue("password", "");
        form.setFocus("password");
      }
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                placeholder="bendahara@contoh.id"
                className="h-11 text-base"
                aria-invalid={fieldState.invalid}
                disabled={pending}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <div className="relative">
                <Input
                  {...field}
                  id="password"
                  type={lihatPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="h-11 pr-11 text-base"
                  aria-invalid={fieldState.invalid}
                  disabled={pending}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-1/2 right-1.5 -translate-y-1/2"
                  onClick={() => setLihatPassword((v) => !v)}
                  aria-label={lihatPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {lihatPassword ? <EyeOffIcon /> : <EyeIcon />}
                </Button>
              </div>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" />}
          {pending ? "Memproses..." : "Masuk"}
        </Button>
      </FieldGroup>
    </form>
  );
}
