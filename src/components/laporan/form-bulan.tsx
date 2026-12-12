import { SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { hariIni } from "@/lib/format";

const KELAS_INPUT =
  "h-9 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

/** Form GET sederhana (tanpa JavaScript) untuk memilih bulan dan pos kas. */
export function FormBulan({
  action,
  bulan,
  pos,
  opsiPos,
}: {
  action: string;
  bulan: string;
  pos: string;
  opsiPos: { id: string; nama: string }[];
}) {
  return (
    <form action={action} method="get" className="grid grid-cols-2 items-end gap-3 sm:flex">
      <label className="flex flex-col gap-1.5 text-sm font-medium sm:w-44">
        Bulan
        <input
          type="month"
          name="bulan"
          defaultValue={bulan}
          min="2000-01"
          max={hariIni().slice(0, 7)}
          required
          className={KELAS_INPUT}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium sm:w-56">
        Pos kas
        <select name="pos" defaultValue={pos} className={KELAS_INPUT}>
          <option value="">Semua pos kas</option>
          {opsiPos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nama}
            </option>
          ))}
        </select>
      </label>
      <Button type="submit" size="lg" className="col-span-2 sm:col-span-1">
        <SearchIcon /> Tampilkan
      </Button>
    </form>
  );
}
