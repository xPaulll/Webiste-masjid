import {
  ArrowDownLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CameraIcon,
  DownloadIcon,
  EyeOffIcon,
  FileTextIcon,
  HistoryIcon,
  LandmarkIcon,
  UserRoundIcon,
  WalletIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import fotoMasjid from "@/assets/foto-masjid.png";
import { DaftarTransaksiPublik } from "@/components/daftar-transaksi-publik";
import { DaftarKategori, type BarisKategori } from "@/components/grafik/daftar-kategori";
import { GrafikBulanan } from "@/components/grafik/grafik-bulanan";
import { KartuJadwalSalat } from "@/components/publik/jadwal-salat";
import { BintangDelapan, Eyebrow, Pemisah, PolaGeometris } from "@/components/publik/ornamen";
import { Button } from "@/components/ui/button";
import {
  getRingkasanPeriode,
  getSaldoPos,
  getTransaksiPublik,
  getTrenBulanan,
  rentangBulan,
  type TransaksiPublik,
} from "@/lib/data/ringkasan";
import { formatBulan, formatRupiah, formatTanggal, hariIni } from "@/lib/format";
import { getJadwalSalat } from "@/lib/jadwal-salat";
import { getIdentitasMasjid } from "@/lib/masjid";
import { createPublicClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type { Jenis } from "@/lib/validasi/master";

function perKategori(data: TransaksiPublik[], jenis: Jenis): BarisKategori[] {
  const peta = new Map<string, BarisKategori>();
  for (const t of data) {
    if (t.jenis !== jenis) continue;
    const b = peta.get(t.kategori) ?? { nama: t.kategori, total: 0, jumlah: 0 };
    b.total += t.nominal;
    b.jumlah += 1;
    peta.set(t.kategori, b);
  }
  return [...peta.values()].sort((a, b) => b.total - a.total);
}

export default async function BerandaPublik() {
  await connection();
  const supabase = createPublicClient();
  const bulanIni = rentangBulan();

  const [masjid, saldoPos, tren, terbaru, ringkasanBulan, transaksiBulan, imamHariIni] = await Promise.all([
    getIdentitasMasjid(),
    getSaldoPos(supabase),
    getTrenBulanan(supabase, 12),
    getTransaksiPublik(supabase, { batas: 8 }),
    getRingkasanPeriode(supabase, bulanIni.dari, bulanIni.sampai),
    getTransaksiPublik(supabase, { dari: bulanIni.dari, sampai: bulanIni.sampai, batas: 5000 }),
    supabase.rpc("publik_imam_hari_ini").maybeSingle(),
  ]);
  const jadwal = getJadwalSalat(masjid.koordinat);

  const posTampil = saldoPos.filter((p) => p.aktif || p.saldo !== 0);
  const totalSaldo = saldoPos.reduce((s, p) => s + p.saldo, 0);
  const namaBulan = formatBulan(bulanIni.dari);
  const pengeluaranKategori = perKategori(transaksiBulan, "keluar");
  const pemasukanKategori = perKategori(transaksiBulan, "masuk");
  const prinsip = [
    { icon: CameraIcon, judul: masjid.prinsipNotaJudul, isi: masjid.prinsipNotaDeskripsi },
    { icon: HistoryIcon, judul: masjid.prinsipAuditJudul, isi: masjid.prinsipAuditDeskripsi },
    { icon: EyeOffIcon, judul: masjid.prinsipPrivasiJudul, isi: masjid.prinsipPrivasiDeskripsi },
    { icon: DownloadIcon, judul: masjid.prinsipLaporanJudul, isi: masjid.prinsipLaporanDeskripsi },
  ];

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_10%,color-mix(in_oklab,var(--emas)_18%,transparent),transparent_70%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-28 md:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:pb-36">
          <div className="flex flex-col gap-6">
            <Eyebrow>Transparansi kas masjid</Eyebrow>
            <h1 className="font-display text-4xl leading-[1.05] font-medium tracking-tight text-balance sm:text-5xl lg:text-6xl">
              <span className="block text-primary">{masjid.sambutanJudul}</span>
              <span className="block text-2xl font-normal text-muted-foreground sm:text-3xl">{masjid.nama}</span>
            </h1>
            <Pemisah />
            <p className="max-w-lg text-base leading-relaxed text-foreground/80 md:text-lg">
              {masjid.sambutanDeskripsi}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-11 px-5">
                <Link href="#keuangan">
                  <WalletIcon /> Lihat keuangan
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 bg-card px-5">
                <Link href="/laporan">
                  <FileTextIcon /> Laporan bulanan
                </Link>
              </Button>
            </div>
          </div>

          {/* Foto dalam bingkai lengkung */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div
              aria-hidden
              className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-[999px] rounded-b-3xl border border-emas/60"
            />
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-3xl bg-hijau-tua shadow-xl"
              style={{ position: "relative" }}
            >
              <Image
                src={fotoMasjid}
                alt={`Gedung ${masjid.nama} pada malam hari`}
                fill
                preload
                placeholder="blur"
                sizes="(min-width: 1024px) 460px, 90vw"
                className="object-cover object-[62%_50%]"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-hijau-tua/70 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-8 left-0 w-[min(18rem,85%)] rounded-2xl border bg-card/95 p-4 shadow-xl backdrop-blur sm:-left-6 md:p-5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <LandmarkIcon className="size-3.5 text-emas-teks" /> Saldo kas hari ini
              </p>
              <p className="mt-1 font-display text-2xl font-medium tabular-nums md:text-3xl">{formatRupiah(totalSaldo)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {posTampil.length} pos kas · per {formatTanggal(hariIni())}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-6xl flex-col gap-20 px-4 pb-20 md:gap-24">
        {/* ---------------- Jadwal salat ---------------- */}
        {jadwal && (
          <div className="relative z-10 -mt-16 lg:-mt-20">
            <KartuJadwalSalat jadwal={jadwal} />
            <div className="mt-3 flex items-start gap-3 rounded-2xl border bg-card p-4">
              <UserRoundIcon className="mt-0.5 size-5 shrink-0 text-emas-teks" aria-hidden />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Imam hari ini</p>
                <p className="font-medium">{imamHariIni.data?.nama_imam || "Belum diumumkan"}</p>
                {imamHariIni.data?.catatan && <p className="mt-0.5 text-sm text-muted-foreground">{imamHariIni.data.catatan}</p>}
              </div>
            </div>
          </div>
        )}

        {/* ---------------- Keuangan ---------------- */}
        <section id="keuangan" aria-labelledby="judul-keuangan" className="flex scroll-mt-28 flex-col gap-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <Eyebrow>Keuangan masjid</Eyebrow>
            <h2 id="judul-keuangan" className="font-display text-3xl font-medium tracking-tight md:text-4xl">
              Arus kas {namaBulan}
            </h2>
            <Pemisah rata="tengah" />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <AngkaUtama
              label="Pemasukan bulan ini"
              nilai={formatRupiah(ringkasanBulan.masuk)}
              icon={ArrowDownLeftIcon}
              warna="var(--chart-masuk)"
            />
            <AngkaUtama
              label="Pengeluaran bulan ini"
              nilai={formatRupiah(ringkasanBulan.keluar)}
              icon={ArrowUpRightIcon}
              warna="var(--chart-keluar)"
            />
            <AngkaUtama
              label="Saldo seluruh pos"
              nilai={formatRupiah(totalSaldo)}
              icon={LandmarkIcon}
              warna="var(--emas)"
              tegas
            />
          </div>

          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">Saldo per pos kas</h3>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {posTampil.map((p) => (
                <li key={p.id} className="rounded-xl border bg-card p-4">
                  <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                    <BintangDelapan className="size-3 shrink-0 text-emas" /> {p.nama}
                  </p>
                  <p className={cn("mt-1 font-display text-lg font-medium tabular-nums md:text-xl", p.saldo < 0 && "text-destructive")}>
                    {formatRupiah(p.saldo)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="font-display text-lg font-medium">Pemasukan dan pengeluaran</h3>
              <p className="mb-4 text-sm text-muted-foreground">12 bulan terakhir, gabungan semua pos kas.</p>
              <GrafikBulanan data={tren} />
            </div>
            <div className="flex flex-col gap-6 rounded-2xl border bg-card p-5">
              <div>
                <h3 className="font-display text-lg font-medium">Dana dipakai untuk</h3>
                <p className="mb-4 text-sm text-muted-foreground">Pengeluaran {namaBulan} per kategori.</p>
                <DaftarKategori jenis="keluar" data={pengeluaranKategori} />
              </div>
              <div className="border-t pt-5">
                <h3 className="font-display text-lg font-medium">Sumber dana</h3>
                <p className="mb-4 text-sm text-muted-foreground">Pemasukan {namaBulan} per kategori.</p>
                <DaftarKategori jenis="masuk" data={pemasukanKategori} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-medium">Transaksi terbaru</h3>
                <p className="text-sm text-muted-foreground">Delapan catatan terakhir dari bendahara.</p>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/laporan">
                  Semua <ArrowRightIcon />
                </Link>
              </Button>
            </div>
            <DaftarTransaksiPublik data={terbaru} kosong="Bendahara belum mencatat transaksi." />
          </div>
        </section>
      </div>

      {/* ---------------- Cara mencatat ---------------- */}
      <section id="pencatatan" aria-labelledby="judul-pencatatan" className="scroll-mt-20 border-y bg-card lg:bg-[linear-gradient(to_right,var(--hijau-tua)_50%,var(--card)_50%)]">
        <div className="mx-auto grid max-w-6xl lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative overflow-hidden bg-hijau-tua px-6 py-14 text-[#efe7d6] md:px-10 lg:pl-4">
            <PolaGeometris className="text-white/[0.05]" />
            <div className="relative flex max-w-md flex-col gap-5">
              <Eyebrow className="text-emas">Cara kami mencatat</Eyebrow>
              <h2 id="judul-pencatatan" className="font-display text-3xl leading-tight font-medium text-white md:text-4xl">
                {masjid.pencatatanJudul}
              </h2>
              <p className="leading-relaxed text-[#efe7d6]/85">
                {masjid.pencatatanDeskripsi}
              </p>
              <Button asChild size="lg" className="h-11 w-fit bg-emas px-5 text-[#13201a] hover:bg-emas/90">
                <Link href="/laporan">
                  Buka laporan bulanan <ArrowRightIcon />
                </Link>
              </Button>
            </div>
          </div>
          <ul className="grid bg-card sm:grid-cols-2">
            {prinsip.map((p) => (
              <li
                key={p.judul}
                className="flex gap-4 border-b px-6 py-8 last:border-b-0 sm:odd:border-r sm:[&:nth-child(n+3)]:border-b-0 md:px-8"
              >
                <p.icon className="mt-0.5 size-6 shrink-0 text-emas-teks" aria-hidden />
                <div>
                  <h3 className="font-display text-lg font-medium">{p.judul}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.isi}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- Ajakan laporan ---------------- */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-3xl border bg-[color-mix(in_oklab,var(--emas)_10%,var(--card))] p-8 md:flex-row md:items-center md:justify-between md:p-10">
          <BintangDelapan className="absolute -top-10 -right-10 size-48 text-emas/10" />
          <div className="relative max-w-xl">
            <h2 className="font-display text-2xl font-medium md:text-3xl">Laporan {namaBulan}</h2>
            <p className="mt-2 text-muted-foreground">
              Rincian pemasukan dan pengeluaran beserta saldo awal dan akhir. Cocok untuk dibagikan di grup jamaah atau
              ditempel di papan pengumuman.
            </p>
          </div>
          <div className="relative flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-11 px-5">
              <a href={`/laporan/pdf?bulan=${bulanIni.bulan}`} download>
                <DownloadIcon /> Unduh PDF
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 bg-card px-5">
              <Link href="/laporan">Pilih bulan lain</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

function AngkaUtama({
  label,
  nilai,
  icon: Icon,
  warna,
  tegas,
}: {
  label: string;
  nilai: string;
  icon: typeof WalletIcon;
  warna: string;
  tegas?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-4 rounded-2xl border bg-card p-5", tegas && "border-emas/50")}>
      <span
        className="flex size-11 shrink-0 items-center justify-center rounded-full"
        style={{ background: `color-mix(in oklab, ${warna} 14%, transparent)`, color: warna }}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="truncate font-display text-xl font-medium tabular-nums md:text-2xl">{nilai}</p>
      </div>
    </div>
  );
}
