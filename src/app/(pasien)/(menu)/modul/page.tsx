import { Suspense } from "react";
import Memuat from "../loading";
import type { Metadata } from "next";
import Link from "next/link";
import { Card, IconWrap, PageHeader, Progress, Tag } from "@/components/pasien-ui";
import { ButtonLink, Glyph, type GlyphName } from "@/components/ui";
import { getPasien, getTontonan } from "@/lib/pasien";
import { rentang, statusTonton, tontonMinggu, totalTonton } from "@/lib/pantau";
import {
  formatDetik,
  formatTanggalPendek,
  MINGGU,
  MODUL,
  TONE,
  TOTAL_TONTON,
  VIDEO_DURASI,
  targetMinggu,
  type Tone,
} from "@/lib/program";

export const metadata: Metadata = { title: "Modul Saya · Psikoedukasi" };

/* Halaman 03 · Modul Saya, Figma node 10:620 */
/* Isi halaman dimuat di dalam Suspense agar kerangka tampil seketika saat berpindah halaman. */
export default function ModulPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <ModulPageIsi />
    </Suspense>
  );
}

async function ModulPageIsi() {
  const [{ profil, hari, minggu }, tontonan] = await Promise.all([getPasien(), getTontonan()]);
  const mulai = profil.mulai_program;
  const total = totalTonton(tontonan, mulai);
  const tonton = statusTonton(tontonan, mulai, hari, minggu);
  // "Lanjut dari …": posisi tontonan hari ini yang belum selesai.
  const hariIni = tontonan.find((t) => t.tanggal === hari);
  const posisi = hariIni && !hariIni.selesai ? hariIni.posisi_detik : 0;
  const sudahPernah = tontonan.some((t) => t.ditonton_detik > 0);

  return (
    <>
      <PageHeader
        overline="Modul Saya"
        title="Satu video, empat modul"
        subtitle="Durasi total 5 menit · ditonton 2–3 kali setiap minggu selama 4 minggu"
        actions={
          <Tag tone="teal">
            Ditonton {total} dari {TOTAL_TONTON} kali
          </Tag>
        }
      />

      {/* Kartu video */}
      <Card className="flex flex-col items-stretch gap-8 rounded-[28px] p-5 sm:p-6 lg:flex-row lg:items-center lg:pr-8">
        <Link
          href="/video"
          aria-label="Putar video psikoedukasi"
          className="relative aspect-[440/248] w-full shrink-0 overflow-hidden rounded-[20px] bg-rose-100 lg:w-[440px]"
        >
          <Shape src="/pasien/thumb-hill.svg" l={-60} t={120} s={260} />
          <Shape src="/pasien/thumb-sun.svg" l={320} t={-50} s={160} />
          <Shape src="/pasien/thumb-hill-2.svg" l={290} t={140} s={200} />
          <span
            className="absolute rounded-[50px] bg-rose-600"
            style={pos(170, 150, 100, 110)}
          />
          <Shape src="/pasien/thumb-head.svg" l={190} t={95} s={60} />
          <span
            className="absolute flex items-center justify-center rounded-full bg-card text-rose-600 shadow-[0px_12px_30px_0px_#80264d26]"
            style={pos(188, 92, 64, 64)}
          >
            <Glyph name="play" size={26} />
          </span>
          <span className="t-label-sm absolute right-[10px] bottom-[18px] rounded-lg bg-ink px-2.5 py-[5px] text-on-brand">
            {formatDetik(VIDEO_DURASI)}
          </span>
        </Link>

        <div className="flex flex-1 flex-col items-start gap-3">
          <p className="t-overline text-rose-600">Video Interaktif 2D</p>
          <h2 className="t-h3">Video Psikoedukasi Kanker Payudara</h2>
          <p className="t-body text-ink-muted">
            Satu video berisi empat modul: edukasi medis, mindful breathing, pemecahan masalah,
            dan dukungan keluarga. Tonton dari awal sampai akhir, atau lompat ke bagian yang
            Anda butuhkan.
          </p>
          <div className="grid w-full grid-cols-4 gap-1 pt-1.5">
            {MODUL.map((m) => (
              <Link
                key={m.no}
                href={`/video?t=${m.mulai}`}
                className="group flex flex-col gap-2"
                aria-label={`Putar Modul ${m.no} mulai ${formatDetik(m.mulai)}`}
              >
                <span className={`h-2 rounded-full ${TONE[m.tone].solid} group-hover:opacity-80`} />
                <span className="t-caption text-ink-muted">
                  Modul {m.no}
                  <span className="max-sm:hidden"> · {formatDetik(m.mulai)}</span>
                </span>
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <ButtonLink href="/video?t=0">
              {sudahPernah ? "Tonton Ulang" : "Tonton Video"}
            </ButtonLink>
            {posisi > 0 && (
              <ButtonLink href={`/video?t=${posisi}`} variant="secondary">
                Lanjut dari {formatDetik(posisi)}
              </ButtonLink>
            )}
          </div>
        </div>
      </Card>

      {/* Isi video */}
      <section className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-muted">
          <h2 className="t-overline">Isi Video</h2>
          <p className="t-caption">
            Durasi tiap modul menyesuaikan isi video · tiap modul punya latihan untuk dipraktikkan di rumah
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {MODUL.map((m, i) => {
            const akhir = MODUL[i + 1]?.mulai ?? VIDEO_DURASI;
            const t = TONE[m.tone];
            return (
              <article
                key={m.no}
                className="flex flex-col items-start gap-2.5 rounded-[24px] border border-line bg-card p-[22px]"
              >
                <div className="flex w-full items-center justify-between">
                  <IconWrap tone={m.tone}>
                    <Glyph name={m.icon} size={22} />
                  </IconWrap>
                  {total > 0 && (
                    <Glyph name="check-circle" size={20} className="text-teal-600" />
                  )}
                </div>
                <p className="flex items-center gap-2">
                  <span className={`t-overline ${t.text}`}>Modul {m.no}</span>
                  <span className="t-caption text-ink-muted">
                    · {formatDetik(m.mulai)} – {formatDetik(akhir)}
                  </span>
                </p>
                <h3 className="t-h4">{m.judul}</h3>
                <p className="t-caption text-ink-muted">{m.ringkas}</p>
                <div className={`flex w-full flex-col gap-0.5 rounded-xl px-3 py-2.5 ${t.soft}`}>
                  <p className={`t-overline ${t.text}`}>Coba di rumah</p>
                  <p className="t-label-sm">{m.tugas}</p>
                </div>
                <Link
                  href={`/video?t=${m.mulai}`}
                  className={`t-label-sm mt-auto flex items-center gap-2 pt-1.5 ${t.text} hover:underline`}
                >
                  <Glyph name="play" size={14} />
                  Putar bagian ini
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Target menonton per minggu */}
      <section className="flex flex-col gap-3.5">
        <h2 className="t-overline text-ink-muted">
          Target menonton · video yang sama ditonton 3, 2, 2, lalu 3 kali
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {MINGGU.map((m) => {
            const target = targetMinggu(m.no);
            const kali = tontonMinggu(tontonan, mulai, m.no);
            const { awal, akhir } = rentang(mulai, m.no);
            let tone: Tone = "violet";
            let icon: GlyphName = "calendar";
            let label = "Akan datang";
            let ket = `Tonton ${target} kali minggu ini`;
            if (kali >= target) {
              tone = "teal";
              icon = "check-circle";
              label = "Tercapai";
              ket = `Ditonton ${kali} kali`;
            } else if (m.no === minggu) {
              tone = "rose";
              icon = "play";
              label = "Berjalan";
              ket = tonton.hariIniDitonton
                ? `${kali} dari ${target} kali · hari ini sudah tercatat`
                : `${kali} dari ${target} kali · ${target - kali} kali lagi`;
            } else if (m.no < minggu) {
              tone = "amber";
              icon = "clock";
              label = "Belum tercapai";
              ket = `Ditonton ${kali} dari ${target} kali`;
            }
            const t = TONE[tone];
            return (
              <article
                key={m.no}
                className="flex flex-col gap-3 rounded-[24px] border border-line bg-card p-[22px]"
              >
                {/* Ikon dan label di baris atas, judul di bawahnya: label tidak keluar kartu sempit. */}
                <div className="flex items-center justify-between gap-2">
                  <IconWrap tone={tone} size={40} radius={12}>
                    <Glyph name={icon} size={20} />
                  </IconWrap>
                  <Tag tone={tone}>{label}</Tag>
                </div>
                <div className="flex flex-col">
                  <h3 className="t-h4">Minggu {m.no}</h3>
                  <p className="t-caption whitespace-nowrap text-ink-muted">
                    {formatTanggalPendek(awal)} – {formatTanggalPendek(akhir)}
                  </p>
                </div>
                <Progress
                  value={Math.min(1, kali / target)}
                  tone={tone}
                  track={t.soft}
                  label={`Minggu ${m.no}: ${kali} dari ${target} kali`}
                />
                <p className="t-caption text-ink-muted">{ket}</p>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

/* Posisi ilustrasi thumbnail dalam persen dari kotak 440 × 248 */
function pos(l: number, t: number, w: number, h: number) {
  return {
    left: `${(l / 440) * 100}%`,
    top: `${(t / 248) * 100}%`,
    width: `${(w / 440) * 100}%`,
    height: `${(h / 248) * 100}%`,
  };
}

function Shape({ src, l, t, s }: { src: string; l: number; t: number; s: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="absolute max-w-none" style={pos(l, t, s, s)} />
  );
}
