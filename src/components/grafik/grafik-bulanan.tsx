"use client";

import { parseISO } from "date-fns";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatRupiah } from "@/lib/format";

export type TitikGrafik = { bulan: string; masuk: number; keluar: number };

const config = {
  masuk: { label: "Pemasukan", color: "var(--chart-masuk)" },
  keluar: { label: "Pengeluaran", color: "var(--chart-keluar)" },
} satisfies ChartConfig;

const ringkas = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });
const labelBulan = (iso: string) => format(parseISO(iso), "MMM", { locale: localeId });
const labelBulanPanjang = (iso: string) => format(parseISO(iso), "MMMM yyyy", { locale: localeId });

/** Pemasukan vs pengeluaran per bulan: bar berpasangan, satu sumbu, tooltip + tabel. */
export function GrafikBulanan({ data }: { data: TitikGrafik[] }) {
  const kosong = data.every((d) => d.masuk === 0 && d.keluar === 0);

  return (
    <div className="flex flex-col gap-3">
      {kosong ? (
        <p className="flex h-56 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
          Belum ada transaksi dalam 12 bulan terakhir.
        </p>
      ) : (
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <BarChart data={data} barGap={2} barCategoryGap="20%" margin={{ left: 0, right: 4, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="bulan" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={labelBulan} interval="preserveStartEnd" minTickGap={8} />
            <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={(v: number) => ringkas.format(v)} />
            <ChartTooltip
              cursor={{ fillOpacity: 0.4 }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => {
                    const bulan = payload?.[0]?.payload?.bulan as string | undefined;
                    return bulan ? labelBulanPanjang(bulan) : "";
                  }}
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span
                          className="size-2.5 rounded-[2px]"
                          style={{ background: `var(--color-${String(name)})` }}
                        />
                        {config[name as keyof typeof config]?.label}
                      </span>
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {formatRupiah(Number(value))}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend
              content={<ChartLegendContent />}
              itemSorter={(item) => (item.dataKey === "masuk" ? 0 : 1)}
            />
            <Bar dataKey="masuk" fill="var(--color-masuk)" radius={[4, 4, 0, 0]} maxBarSize={18} />
            <Bar dataKey="keluar" fill="var(--color-keluar)" radius={[4, 4, 0, 0]} maxBarSize={18} />
          </BarChart>
        </ChartContainer>
      )}

      <details className="group text-sm">
        <summary className="cursor-pointer text-muted-foreground select-none hover:text-foreground">
          Lihat sebagai tabel
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th className="py-1.5 pr-3 font-medium">Bulan</th>
                <th className="py-1.5 pr-3 text-right font-medium">Pemasukan</th>
                <th className="py-1.5 text-right font-medium">Pengeluaran</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.bulan} className="border-b last:border-0">
                  <td className="py-1.5 pr-3">{labelBulanPanjang(d.bulan)}</td>
                  <td className="py-1.5 pr-3 text-right tabular-nums">{formatRupiah(d.masuk)}</td>
                  <td className="py-1.5 text-right tabular-nums">{formatRupiah(d.keluar)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
