import type { Metadata } from "next";
import { Suspense } from "react";
import Memuat from "../loading";
import Link from "next/link";
import { Glyph } from "@/components/ui";
import { Card, PageHeader, Tag } from "@/components/pasien-ui";
import { getPasien, getTontonan } from "@/lib/pasien";
import { kalenderTonton, statusTonton, tontonMinggu, type HariTonton } from "@/lib/pantau";
import {
  MINGGU,
  TONE,
  TOTAL_TONTON,
  formatHariPendek,
  formatHariTanggal,
  formatTanggal,
  formatTanggalPendek,
  selisihHari,
  tambahHari,
  targetMinggu,
  type Tone,
} from "@/lib/program";

/* 06 · Jadwal Menonton (Figma 12:393: Jadwal Sesi). */

const LAMA_PROGRAM = 28;

const POIN_MINGGU: [string, string][] = [
  ["Kenali isi 4 modul", "Mulai catatan harian"],
  ["Tonton ulang & praktik di rumah", "Catatan harian"],
  ["Ajak keluarga menonton bersama", "Catatan harian"],
  ["Perkuat kebiasaan baik", "Catatan harian"],
];

type StatusMinggu = "selesai" | "berjalan" | "akan-datang" | "kurang";

const STATUS_TAG: Record<StatusMinggu, { label: string; tone: Tone }> = {
  selesai: { label: "Selesai", tone: "teal" },
  berjalan: { label: "Berjalan", tone: "rose" },
  "akan-datang": { label: "Akan datang", tone: "violet" },
  kurang: { label: "Belum tercapai", tone: "amber" },
};

const fmtBulan = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...opts });

/** "6 – 12 Okt" atau "27 Okt – 2 Nov" */
function rentang(dari: string, ke: string) {
  return dari.slice(0, 7) === ke.slice(0, 7)
    ? `${Number(dari.slice(8))} – ${formatTanggalPendek(ke)}`
    : `${formatTanggalPendek(dari)} – ${formatTanggalPendek(ke)}`;
}

/** Geser bulan "YYYY-MM" sebanyak n. */
function geserBulan(bulan: string, n: number) {
  const d = new Date(`${bulan}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}

export const metadata: Metadata = { title: "Jadwal Menonton · Psikoedukasi" };

/* Isi halaman dimuat di dalam Suspense agar kerangka tampil seketika saat berpindah halaman. */
export default function JadwalPage(props: Parameters<typeof JadwalPageIsi>[0]) {
  return (
    <Suspense fallback={<Memuat />}>
      <JadwalPageIsi {...props} />
    </Suspense>
  );
}

async function JadwalPageIsi({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string | string[] }>;
}) {
  const [{ profil, hari, minggu }, tontonan, { bulan: bulanParam }] = await Promise.all([
    getPasien(),
    getTontonan(),
    searchParams,
  ]);
  const mulai = profil.mulai_program;
  const bulan =
    typeof bulanParam === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(bulanParam)
      ? bulanParam
      : hari.slice(0, 7);

  const tonton = statusTonton(tontonan, mulai, hari, minggu);
  const kalender = kalenderTonton(tontonan, mulai, hari);

  return (
    <>
      <PageHeader
        overline="Jadwal Menonton"
        title="Jadwal Program 4 Minggu"
        subtitle={`Satu video berisi 4 modul ditonton 2–3 kali setiap minggu: 3, 2, 2, lalu 3 kali (total ${TOTAL_TONTON} kali).`}
      />

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <KartuBerikutnya tonton={tonton} hari={hari} />

          <Linimasa mulai={mulai} hari={hari} tontonan={tontonan} />
        </div>

        <div className="flex flex-col gap-5 xl:w-[380px] xl:shrink-0">
          <Kalender
            bulan={bulan}
            bulanIni={hari.slice(0, 7)}
            hari={hari}
            mulai={mulai}
            tonton={kalender}
          />

          <DaftarMenonton tonton={kalender} hari={hari} minggu={minggu} />

          <aside className="flex flex-col gap-2 rounded-[22px] bg-violet-100 p-5">
            <Glyph name="users" size={22} className="text-violet-600" />
            <p className="t-h4">Ajak keluarga menonton bersama</p>
            <p className="t-caption text-ink-muted">
              Bagian Modul 4 dalam video membahas komunikasi dengan keluarga. Menonton bersama
              caregiver membantu menyamakan pemahaman tentang proses pengobatan.
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}

function KartuBerikutnya({
  tonton,
  hari,
}: {
  tonton: ReturnType<typeof statusTonton>;
  hari: string;
}) {
  if (tonton.selesaiProgram || (!tonton.berikutnya && !tonton.tontonHariIni)) {
    return (
      <section className="flex items-center gap-4 rounded-[24px] border-[1.5px] border-teal-100 bg-card p-5 sm:gap-6 sm:p-7">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-[18px] bg-teal-600 text-on-brand">
          <Glyph name="check-circle" size={28} />
        </span>
        <div className="flex flex-col gap-1">
          <p className="t-overline text-teal-600">
            {tonton.selesaiProgram ? "Program selesai" : "Target minggu ini tercapai"}
          </p>
          <p className="t-h3">Terima kasih sudah rutin menonton video</p>
          <p className="t-body text-ink-muted">
            Tetap lanjutkan praktik di rumah dan catatan harian Anda.
          </p>
        </div>
      </section>
    );
  }

  const tanggal = tonton.tontonHariIni ? hari : (tonton.berikutnya ?? hari);
  const sisa = selisihHari(hari, tanggal);
  const kapan = sisa > 1 ? `${sisa} hari lagi` : sisa === 1 ? "besok" : "hari ini";
  const bulanPendek = fmtBulan({ month: "short" }).format(new Date(tanggal + "T00:00:00Z"));

  return (
    <section className="flex items-center gap-4 rounded-[24px] border-[1.5px] border-rose-100 bg-card p-5 sm:gap-6 sm:p-7">
      <time
        dateTime={tanggal}
        className="flex w-20 shrink-0 flex-col items-center rounded-[20px] bg-rose-600 py-3.5 text-on-brand sm:w-24"
      >
        <span className="t-overline">{formatHariPendek(tanggal)}</span>
        <span className="t-stat">{Number(tanggal.slice(8))}</span>
        <span className="t-label-sm">{bulanPendek}</span>
      </time>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="t-overline text-rose-600">Jadwal menonton berikutnya · {kapan}</p>
        <h2 className="t-h3">{sisa === 0 ? "Tonton video hari ini" : formatHariTanggal(tanggal)}</h2>
        <p className="t-body text-ink-muted">
          Minggu ini {tonton.kali} dari {tonton.target} kali. Tonton video lengkap (4 modul, ±5 menit)
          kapan saja di hari itu. Satu hari dihitung satu kali menonton.
        </p>
      </div>
    </section>
  );
}

function Linimasa({
  mulai,
  hari,
  tontonan,
}: {
  mulai: string;
  hari: string;
  tontonan: Awaited<ReturnType<typeof getTontonan>>;
}) {
  const hariKe = selisihHari(mulai, hari);
  // Minggu yang sedang berjalan (0 bila program belum mulai, 5 bila sudah lewat).
  const sekarang = hariKe < 0 ? 0 : hariKe >= LAMA_PROGRAM ? 5 : Math.floor(hariKe / 7) + 1;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-3">
        <h2 className="t-h3">Linimasa program</h2>
        <p className="t-caption text-ink-muted">
          {rentang(mulai, tambahHari(mulai, LAMA_PROGRAM - 1))}
        </p>
      </div>

      <ol>
        {MINGGU.map((m, i) => {
          const dari = tambahHari(mulai, i * 7);
          const target = targetMinggu(m.no);
          const kali = tontonMinggu(tontonan, mulai, m.no);
          const status: StatusMinggu =
            kali >= target
              ? "selesai"
              : m.no === sekarang
                ? "berjalan"
                : m.no < sekarang
                  ? "kurang"
                  : "akan-datang";
          const poin = [
            m.no <= sekarang ? `Ditonton ${kali} dari ${target} kali` : `Tonton video ${target} kali`,
            ...POIN_MINGGU[i],
          ];
          const terakhir = i === MINGGU.length - 1;
          const tag = STATUS_TAG[status];

          return (
            <li key={m.no} className="flex gap-[18px]">
              <div className="flex flex-col items-center self-stretch" aria-hidden>
                <span
                  className={`t-label-sm flex size-9 shrink-0 items-center justify-center rounded-full ${
                    status === "selesai"
                      ? "bg-teal-600 text-on-brand"
                      : status === "berjalan"
                        ? "bg-rose-600 text-on-brand"
                        : "border-2 border-line bg-page text-ink-muted"
                  }`}
                >
                  {status === "selesai" ? <Glyph name="check-circle" size={20} /> : m.no}
                </span>
                {!terakhir && (
                  <span
                    className={`w-0.5 flex-1 ${status === "selesai" ? "bg-teal-600" : "bg-line"}`}
                  />
                )}
              </div>

              <div className={`flex min-w-0 flex-1 flex-col gap-1.5 ${terakhir ? "" : "pb-6"}`}>
                <p className="flex flex-wrap items-center gap-x-2.5">
                  <span className={`t-overline ${TONE[m.tone].text}`}>Minggu {m.no}</span>
                  <span className="t-caption text-ink-muted">
                    · {rentang(dari, tambahHari(dari, 6))}
                  </span>
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="t-h4">{m.judul}</h3>
                  <Tag tone={tag.tone}>{tag.label}</Tag>
                </div>
                <ul className="flex flex-wrap gap-x-4 gap-y-1">
                  {poin.map((p) => (
                    <li key={p} className="t-body flex items-center gap-1.5 text-ink-muted">
                      <span className={`size-1.5 shrink-0 rounded-full ${TONE[m.tone].solid}`} />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

const NAMA_HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function Kalender({
  bulan,
  bulanIni,
  hari,
  mulai,
  tonton,
}: {
  bulan: string;
  bulanIni: string;
  hari: string;
  mulai: string;
  tonton: HariTonton[];
}) {
  const pertama = `${bulan}-01`;
  const jumlahHari = selisihHari(pertama, `${geserBulan(bulan, 1)}-01`);
  // Minggu dimulai hari Senin.
  const geser = (new Date(pertama + "T00:00:00Z").getUTCDay() + 6) % 7;
  const sel: (string | null)[] = [
    ...Array.from({ length: geser }, () => null),
    ...Array.from({ length: jumlahHari }, (_, i) => tambahHari(pertama, i)),
  ];
  while (sel.length % 7) sel.push(null);

  const tahunSama = bulan.slice(0, 4) === hari.slice(0, 4);
  const judul = fmtBulan(tahunSama ? { month: "long" } : { month: "long", year: "numeric" }).format(
    new Date(pertama + "T00:00:00Z"),
  );
  const href = (b: string) => (b === bulanIni ? "/jadwal" : `/jadwal?bulan=${b}`);
  const tombol =
    "t-label flex size-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-rose-50 hover:text-rose-700";

  return (
    <Card as="section" className="flex flex-col gap-3 p-6!">
      <div className="flex items-center justify-between">
        <h2 className="t-h4 capitalize" aria-live="polite">
          {judul}
        </h2>
        <div className="flex items-center gap-1">
          <Link href={href(geserBulan(bulan, -1))} scroll={false} className={tombol} aria-label="Bulan sebelumnya">
            ‹
          </Link>
          <Link href={href(geserBulan(bulan, 1))} scroll={false} className={tombol} aria-label="Bulan berikutnya">
            ›
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-7 justify-items-center gap-y-2">
        {NAMA_HARI.map((h) => (
          <span key={h} className="t-caption flex h-6 w-9 items-center justify-center text-ink-muted sm:w-10">
            {h}
          </span>
        ))}
        {sel.map((t, i) => {
          if (!t) return <span key={`k${i}`} className="h-11 w-9 sm:h-12 sm:w-10" />;
          const s = tonton.find((x) => x.tanggal === t);
          const keProgram = selisihHari(mulai, t);
          const dalamProgram = keProgram >= 0 && keProgram < LAMA_PROGRAM;
          const hariIniKah = t === hari;

          let gaya = "t-caption text-ink-muted";
          let ket = "";
          if (s) {
            gaya = `t-label-sm text-on-brand ${
              s.status === "ditonton" ? "bg-teal-600" : s.status === "rencana" ? "bg-rose-600" : "bg-amber-600"
            }`;
            ket =
              s.status === "ditonton"
                ? "Sudah menonton video"
                : s.status === "rencana"
                  ? "Jadwal menonton video"
                  : "Jadwal menonton terlewat";
            if (hariIniKah) gaya += " ring-2 ring-rose-600 ring-offset-2";
          } else if (hariIniKah) {
            gaya = `t-label-sm border-2 border-rose-600 text-rose-700 ${dalamProgram ? "bg-rose-50" : ""}`;
          } else if (dalamProgram) {
            gaya = "t-caption bg-rose-50 text-ink";
            ket = "Hari pemantauan mandiri";
          }

          return (
            <time
              key={t}
              dateTime={t}
              title={ket || undefined}
              aria-current={hariIniKah ? "date" : undefined}
              className={`flex h-11 w-9 flex-col items-center justify-center gap-0.5 rounded-xl sm:h-12 sm:w-10 ${gaya}`}
            >
              <span aria-hidden className="leading-none">{Number(t.slice(8))}</span>
              {s && (
                <Glyph
                  name={s.status === "ditonton" ? "check-circle" : "play"}
                  size={11}
                  className="shrink-0"
                />
              )}
              <span className="sr-only">
                {[formatTanggal(t), hariIniKah ? "hari ini" : "", ket].filter(Boolean).join(", ")}
              </span>
            </time>
          );
        })}
      </div>

      <ul className="flex flex-col gap-2 pt-2">
        {[
          { warna: "bg-teal-600", label: "Sudah menonton video" },
          { warna: "bg-rose-600", label: "Jadwal menonton video" },
          { warna: "bg-amber-600", label: "Jadwal terlewat · bisa ditonton hari lain" },
          { warna: "bg-rose-50", label: "Hari pemantauan mandiri" },
          { warna: "border-2 border-rose-600", label: "Hari ini" },
        ].map((l) => (
          <li key={l.label} className="t-caption flex items-center gap-2.5 text-ink-muted">
            <span className={`size-3.5 shrink-0 rounded ${l.warna}`} />
            {l.label}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Daftar hari menonton per minggu, mis. daftar Senin: Senin, Rabu, Sabtu. */
function DaftarMenonton({ tonton, hari, minggu }: { tonton: HariTonton[]; hari: string; minggu: number }) {
  return (
    <Card as="section" className="flex flex-col gap-4 p-6!">
      <div className="flex flex-col gap-0.5">
        <h2 className="t-h4">Hari menonton video</h2>
        <p className="t-caption text-ink-muted">
          Satu hari dihitung satu kali menonton. Boleh ditonton di hari lain bila berhalangan.
        </p>
      </div>
      {MINGGU.map((m) => {
        const isi = tonton.filter((h) => h.minggu === m.no);
        const target = targetMinggu(m.no);
        return (
          <div key={m.no} className="flex flex-col gap-1.5">
            <p className={`t-overline ${m.no === minggu ? "text-rose-600" : "text-ink-muted"}`}>
              Minggu {m.no} · {target} kali{m.no === minggu ? " · minggu ini" : ""}
            </p>
            <ul className="flex flex-col gap-1">
              {isi.map((h, i) => {
                const gaya =
                  h.status === "ditonton"
                    ? { tone: "teal" as Tone, icon: "check-circle" as const, label: "Sudah ditonton" }
                    : h.status === "rencana"
                      ? { tone: "rose" as Tone, icon: "play" as const, label: h.tanggal === hari ? "Hari ini" : "Jadwal" }
                      : { tone: "amber" as Tone, icon: "clock" as const, label: "Terlewat" };
                return (
                  <li
                    key={h.tanggal}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 ${h.tanggal === hari ? "bg-rose-50" : ""}`}
                  >
                    <Glyph name={gaya.icon} size={16} className={TONE[gaya.tone].text} />
                    <span className="t-label-sm w-[92px] shrink-0">
                      {formatHariPendek(h.tanggal)}, {formatTanggalPendek(h.tanggal)}
                    </span>
                    <span className="t-caption flex-1 text-ink-muted">
                      Tonton ke-{i + 1} dari {target}
                    </span>
                    <Tag tone={gaya.tone}>{gaya.label}</Tag>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </Card>
  );
}
