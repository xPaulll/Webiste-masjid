"use client";

import { Loader2Icon } from "lucide-react";
import { type ReactNode, useState, useTransition } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { HasilAksi } from "@/lib/aksi";

/** Dialog konfirmasi yang menjalankan Server Action lalu menampilkan toast. */
export function Konfirmasi({
  trigger,
  judul,
  deskripsi,
  labelAksi,
  destruktif = false,
  aksi,
  onSelesai,
}: {
  trigger: ReactNode;
  judul: string;
  deskripsi: ReactNode;
  labelAksi: string;
  destruktif?: boolean;
  aksi: () => Promise<HasilAksi<unknown>>;
  onSelesai?: () => void;
}) {
  const [buka, setBuka] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog open={buka} onOpenChange={(v) => !pending && setBuka(v)}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{judul}</AlertDialogTitle>
          <AlertDialogDescription>{deskripsi}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
          <Button
            variant={destruktif ? "destructive" : "default"}
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const hasil = await aksi();
                if (hasil.ok) {
                  toast.success(hasil.pesan ?? "Berhasil.");
                  setBuka(false);
                  onSelesai?.();
                } else {
                  toast.error(hasil.pesan);
                }
              })
            }
          >
            {pending && <Loader2Icon className="animate-spin" />}
            {labelAksi}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
