"use client";

import { ExternalLinkIcon, FileTextIcon, Loader2Icon, PaperclipIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { ambilUrlBukti } from "./actions";

/** Tombol untuk melihat bukti nota lewat signed URL (berlaku 1 jam). */
export function LihatBukti({
  transaksiId,
  label = "Bukti",
  variant = "outline",
}: {
  transaksiId: string;
  label?: string;
  variant?: "outline" | "ghost";
}) {
  const [pending, startTransition] = useTransition();
  const [bukti, setBukti] = useState<{ url: string; pdf: boolean } | null>(null);

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const hasil = await ambilUrlBukti(transaksiId);
            if (hasil.ok && hasil.data) setBukti(hasil.data);
            else if (!hasil.ok) toast.error(hasil.pesan);
          })
        }
      >
        {pending ? <Loader2Icon className="animate-spin" /> : <PaperclipIcon />}
        {label}
      </Button>

      <Dialog open={Boolean(bukti)} onOpenChange={(v) => !v && setBukti(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Bukti Nota</DialogTitle>
            <DialogDescription>Tautan ini hanya berlaku 1 jam.</DialogDescription>
          </DialogHeader>
          {bukti &&
            (bukti.pdf ? (
              <div className="flex flex-col items-center gap-3 py-6">
                <FileTextIcon className="size-12 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Bukti berupa file PDF.</p>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- signed URL privat, tidak lewat optimizer
              <img
                src={bukti.url}
                alt="Bukti nota"
                className="max-h-[65dvh] w-full rounded-lg bg-muted object-contain"
              />
            ))}
          {bukti && (
            <Button asChild variant="outline">
              <a href={bukti.url} target="_blank" rel="noopener noreferrer">
                <ExternalLinkIcon /> Buka di tab baru
              </a>
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
