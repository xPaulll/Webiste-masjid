"use client";

import { FilterIcon, SearchIcon, XIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { OpsiKategori, OpsiPos } from "@/lib/data/master";
import { LABEL_JENIS } from "@/lib/validasi/master";

const SEMUA = "semua";
const KUNCI_FILTER = ["dari", "sampai", "pos", "kategori", "jenis"] as const;

export function FilterTransaksiBar({
  opsiPos,
  opsiKategori,
}: {
  opsiPos: OpsiPos[];
  opsiKategori: OpsiKategori[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [buka, setBuka] = useState(false);
  const [cari, setCari] = useState(params.get("q") ?? "");
  const [draf, setDraf] = useState<Record<string, string>>({});

  function terapkan(ubah: Record<string, string | null>) {
    const baru = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(ubah)) {
      if (v && v !== SEMUA) baru.set(k, v);
      else baru.delete(k);
    }
    baru.delete("hal");
    const qs = baru.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  // Pencarian dengan jeda 400 ms.
  useEffect(() => {
    if (cari === (params.get("q") ?? "")) return;
    const t = setTimeout(() => terapkan({ q: cari.trim() || null }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya bereaksi pada teks pencarian
  }, [cari]);

  const jumlahFilter = KUNCI_FILTER.filter((k) => params.get(k)).length;

  return (
    <div className="mb-4 flex gap-2" data-pending={pending || undefined}>
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari keterangan..."
          className="h-10 pl-9"
          aria-label="Cari keterangan"
        />
      </div>

      <Sheet
        open={buka}
        onOpenChange={(v) => {
          setBuka(v);
          if (v) setDraf(Object.fromEntries(KUNCI_FILTER.map((k) => [k, params.get(k) ?? ""])));
        }}
      >
        <SheetTrigger asChild>
          <Button variant="outline" className="h-10">
            <FilterIcon />
            <span className="hidden sm:inline">Filter</span>
            {jumlahFilter > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{jumlahFilter}</span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-sm">
          <SheetHeader>
            <SheetTitle>Filter transaksi</SheetTitle>
            <SheetDescription>Saring berdasarkan tanggal, pos kas, kategori, atau jenis.</SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <FieldGroup>
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel htmlFor="f-dari">Dari tanggal</FieldLabel>
                  <Input
                    id="f-dari"
                    type="date"
                    value={draf.dari ?? ""}
                    onChange={(e) => setDraf((d) => ({ ...d, dari: e.target.value }))}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="f-sampai">Sampai</FieldLabel>
                  <Input
                    id="f-sampai"
                    type="date"
                    value={draf.sampai ?? ""}
                    onChange={(e) => setDraf((d) => ({ ...d, sampai: e.target.value }))}
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="f-jenis">Jenis</FieldLabel>
                <Select value={draf.jenis || SEMUA} onValueChange={(v) => setDraf((d) => ({ ...d, jenis: v }))}>
                  <SelectTrigger id="f-jenis" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SEMUA}>Semua jenis</SelectItem>
                    <SelectItem value="masuk">{LABEL_JENIS.masuk}</SelectItem>
                    <SelectItem value="keluar">{LABEL_JENIS.keluar}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="f-pos">Pos kas</FieldLabel>
                <Select value={draf.pos || SEMUA} onValueChange={(v) => setDraf((d) => ({ ...d, pos: v }))}>
                  <SelectTrigger id="f-pos" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SEMUA}>Semua pos kas</SelectItem>
                    {opsiPos.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nama}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="f-kategori">Kategori</FieldLabel>
                <Select value={draf.kategori || SEMUA} onValueChange={(v) => setDraf((d) => ({ ...d, kategori: v }))}>
                  <SelectTrigger id="f-kategori" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SEMUA}>Semua kategori</SelectItem>
                    {opsiKategori
                      .filter((k) => !draf.jenis || draf.jenis === SEMUA || k.jenis === draf.jenis)
                      .map((k) => (
                        <SelectItem key={k.id} value={k.id}>
                          {k.nama} ({LABEL_JENIS[k.jenis]})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
          </div>
          <SheetFooter className="flex-row">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                terapkan(Object.fromEntries(KUNCI_FILTER.map((k) => [k, null])));
                setBuka(false);
              }}
            >
              <XIcon /> Reset
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                terapkan(Object.fromEntries(KUNCI_FILTER.map((k) => [k, draf[k] || null])));
                setBuka(false);
              }}
            >
              Terapkan
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
