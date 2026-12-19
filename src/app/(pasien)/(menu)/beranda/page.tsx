import { Suspense } from "react";
import Memuat from "../loading";
import type { Metadata } from "next";
import Link from "next/link";
import { KartuPenerapan } from "@/components/kartu-penerapan";
import { Card, PageHeader, Progress, Tag } from "@/components/pasien-ui";
import { ButtonLink, Glyph, type GlyphName } from "@/components/ui";
import {
  getCatatan,
  getPasien,
  getPenerapan,
  getSesiVideo,
  hitungPenerapan,
  progresProgram,
  statusSesi,
} from "@/lib/pasien";
import {
  formatHariTanggal,
  MINGGU,
  MODUL,
  panggilan,
  salam,
  selisihHari,
  SESI,
  tanggalSesi,
  TONE,
} from "@/lib/program";

export const metadata: Metadata = { title: "Beranda · Psikoedukasi" };

const AFIRMASI = [
  "Merasa cemas itu wajar. Yang terpenting, Anda tidak menghadapinya sendirian.",
  "Tarik napas perlahan. Satu langkah kecil hari ini sudah sangat berarti.",
  "Tidak apa-apa meminta bantuan. Keluarga dan petugas ada untuk Anda.",
  "Tubuh Anda sedang berjuang. Beri diri Anda kelembutan yang sama seperti untuk orang lain.",
  "Pikiran bukan fakta. Anda boleh memeriksanya kembali dengan tenang.",
];

/* Halaman 02 · Beranda Pasien, Figma node 10:191 */
/* Isi halaman dimuat di dalam Suspense agar kerangka tampil seketika saat berpindah halaman. */
export default function BerandaPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <BerandaPageIsi />
    </Suspense>
  );
}

async function BerandaPageIsi() {
  const [{ profil, hari, minggu }, sesiVideo, penerapan, catatan] = await Promise.all([
    getPasien(),
    getSesiVideo(),
    getPenerapan(),
    getCatatan(14),
  ]);
  const mulai = profil.mulai_program;

  // Sesi berikutnya = sesi pertama yang belum selesai.
  const sesiBerikut = SESI.find((s) => statusSesi(s.no, mulai, hari, sesiVideo) !== "selesai");
  const persen = progresProgram(mulai, hari);
  const jumlah = hitungPenerapan(penerapan, minggu);
  const catatanHariIni = catatan.find((c) => c.tanggal === hari);
  const catatanTerakhir = catatan[0]?.tanggal;

  // Tugas hari ini
  const tugas: { judul: string; ket: string; selesai: boolean; href: string; aksi: string }[] = [];
  if (sesiBerikut && statusSesi(sesiBerikut.no, mulai, hari, sesiVideo) === "terbuka") {
    tugas.push({
      judul: `Tonton video · Sesi ${sesiBerikut.no}`,
      ket: "4 modul · ±5 menit, boleh bersama keluarga",
      selesai: false,
      href: `/video?sesi=${sesiBerikut.no}`,
      aksi: "Tonton",
    });
  }
  const napas = MODUL[1];
  tugas.push({
    judul: "Penerapan Modul 2 · latihan napas",
    ket:
      jumlah[1] >= napas.target
        ? `Target minggu ini tercapai (${jumlah[1]} kali)`
        : `${jumlah[1]} dari ${napas.target} kali minggu ini`,
    selesai: jumlah[1] >= napas.target,
    href: `/video?t=${MODUL[1].mulai}`,
    aksi: "Latihan",
  });
  tugas.push({
    judul: "Isi catatan keluhan harian",
    ket: catatanHariIni ? "Sudah diisi hari ini. Terima kasih!" : "Bagaimana perasaan dan keluhan Anda hari ini?",
    selesai: !!catatanHariIni,
    href: "/catatan",
    aksi: "Isi Sekarang",
  });
  const tugasSelesai = tugas.filter((t) => t.selesai).length;

  return (
    <>
      <PageHeader
        overline={`Minggu ke-${minggu} dari 4 · ${formatHariTanggal(hari)}`}
        title={`${salam()}, ${panggilan(profil.nama)}`}
        subtitle="Satu langkah kecil hari ini sudah sangat berarti."
        actions={<ButtonLink href="/catatan">Isi Catatan Hari Ini</ButtonLink>}
      />

      {/* Baris 1 */}
      <div className="flex flex-col gap-5 xl:flex-row">
        <SesiBerikutnya sesi={sesiBerikut} mulai={mulai} hari={hari} sesiVideo={sesiVideo} />

        <Card className="flex shrink-0 flex-col gap-3.5 xl:w-[380px]">
          <div className="flex items-start justify-between">
            <h2 className="t-h4">Perjalanan Program</h2>
            <span className="t-label text-rose-700">{persen}%</span>
          </div>
          <Progress value={persen / 100} label="Perjalanan program" />
          <ol className="flex flex-col gap-0.5">
            {MINGGU.map((m) => {
              const lewat = m.no < minggu;
              const kini = m.no === minggu;
              const icon: GlyphName = lewat ? "check-circle" : kini ? "activity" : "calendar";
              return (
                <li
                  key={m.no}
                  aria-current={kini ? "step" : undefined}
                  className={`flex items-center gap-3 rounded-[14px] px-3 py-2.5 ${kini ? "bg-rose-50" : ""}`}
                >
                  <Glyph
                    name={icon}
                    size={20}
                    className={lewat ? "text-teal-600" : kini ? "text-rose-600" : "text-ink-muted"}
                  />
                  <span className="flex flex-col gap-0.5">
                    <span
                      className={`t-overline ${kini ? "text-rose-600" : "text-ink-muted"}`}
                    >
                      Minggu {m.no}
                    </span>
                    <span className={`t-label ${lewat || kini ? "" : "text-ink-muted"}`}>
                      {m.judul}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>

      {/* Baris 2 */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <Card className="flex flex-1 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3 pb-2.5">
            <h2 className="t-h3">Tugas hari ini</h2>
            <Tag tone="teal">
              {tugasSelesai} dari {tugas.length} selesai
            </Tag>
          </div>
          {tugas.map((t) => (
            <div key={t.judul} className="flex items-center gap-3.5 border-t border-line py-3.5">
              <Glyph
                name="check-circle"
                size={24}
                className={t.selesai ? "text-teal-600" : "text-line"}
              />
              <div className={`flex flex-1 flex-col gap-0.5 ${t.selesai ? "text-ink-muted" : ""}`}>
                <p className="t-label">{t.judul}</p>
                <p className="t-caption text-ink-muted">{t.ket}</p>
              </div>
              {!t.selesai && (
                <ButtonLink href={t.href} variant="secondary" className="max-sm:px-4 max-sm:py-2.5">
                  {t.aksi}
                </ButtonLink>
              )}
            </div>
          ))}
        </Card>

        <div className="flex shrink-0 flex-col gap-4 xl:w-[380px]">
          <AksesCepat
            href="/video"
            icon="play"
            tone="rose"
            bg="bg-rose-50"
            judul="Putar Video"
            ket="4 modul · ±5 menit"
          />
          <AksesCepat
            href="/catatan"
            icon="notebook"
            tone="violet"
            bg="bg-violet-100"
            judul="Catatan Harian"
            ket={terakhirDiisi(catatanTerakhir, hari)}
          />
        </div>
      </div>

      {/* Penerapan modul */}
      <Card className="flex flex-col gap-[18px]">
        <div className="flex flex-col gap-0.5">
          <h2 className="t-h3">Penerapan modul minggu ini</h2>
          <p className="t-caption text-ink-muted">
            Praktikkan isi video dalam keseharian — tercatat di riwayat mingguan
          </p>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {MODUL.map((m, i) => (
            <KartuPenerapan
              key={m.no}
              modul={m.no}
              icon={m.icon}
              tone={m.tone}
              tugas={m.tugasSingkat}
              target={m.target}
              jumlah={jumlah[i]}
            />
          ))}
        </div>
      </Card>

      {/* Afirmasi */}
      <Card className="flex items-center gap-[18px] px-7 py-6">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <Glyph name="smile" size={24} />
        </span>
        <div className="flex flex-col gap-1">
          <p className="t-overline text-amber-600">Pengingat untuk Anda</p>
          <p className="t-h4">{AFIRMASI[selisihHari("2026-01-01", hari) % AFIRMASI.length]}</p>
        </div>
      </Card>
    </>
  );
}

function SesiBerikutnya({
  sesi,
  mulai,
  hari,
  sesiVideo,
}: {
  sesi: (typeof SESI)[number] | undefined;
  mulai: string;
  hari: string;
  sesiVideo: Awaited<ReturnType<typeof getSesiVideo>>;
}) {
  let judul = "Semua sesi video selesai";
  let isi =
    "Terima kasih sudah mengikuti seluruh sesi. Anda tetap bisa menonton ulang video dan mengisi catatan harian kapan saja.";
  let chipTanggal: string | null = null;
  let terbuka = false;

  if (sesi) {
    const tgl = tanggalSesi(mulai, sesi.no);
    const sisa = selisihHari(hari, tgl);
    terbuka = statusSesi(sesi.no, mulai, hari, sesiVideo) === "terbuka";
    judul = sesi.judul.replace(" (Opsional)", "");
    isi = terbuka
      ? `Video psikoedukasi berisi 4 modul sudah bisa ditonton. Ajak keluarga atau caregiver untuk menonton bersama.`
      : `Video psikoedukasi berisi 4 modul akan dibuka kembali ${formatHariTanggal(tgl)}. Ajak keluarga atau caregiver untuk menonton bersama.`;
    chipTanggal = terbuka ? "Bisa ditonton sekarang" : `${sisa} hari lagi`;
  }

  return (
    <section className="relative flex flex-1 flex-col items-start gap-4 overflow-hidden rounded-[28px] bg-rose-600 p-7 text-on-brand sm:p-9">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/pasien/sesi-circle-1.svg"
        alt=""
        className="pointer-events-none absolute -top-[120px] -right-[60px] size-[320px] max-w-none"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/pasien/sesi-circle-2.svg"
        alt=""
        className="pointer-events-none absolute top-[140px] -right-[100px] size-[200px] max-w-none"
      />
      <p className="t-overline relative">Sesi berikutnya</p>
      <h2 className="t-h2 relative">{judul}</h2>
      <p className="t-body-lg relative opacity-90">{isi}</p>
      <div className="relative flex flex-wrap gap-2.5 pt-2">
        {chipTanggal && <Chip icon="calendar">{chipTanggal}</Chip>}
        <Chip icon="clock">±5 menit</Chip>
        <Chip icon="users">Bersama keluarga</Chip>
      </div>
      {terbuka && sesi && (
        <Link
          href={`/video?sesi=${sesi.no}`}
          className="t-label relative mt-2 inline-flex items-center gap-2 rounded-full bg-card px-[26px] py-[15px] text-rose-700 hover:bg-rose-50"
        >
          <Glyph name="play" size={18} className="text-rose-600" />
          Tonton Sekarang
        </Link>
      )}
    </section>
  );
}

function Chip({ icon, children }: { icon: GlyphName; children: React.ReactNode }) {
  return (
    <span className="t-label-sm flex items-center gap-2 rounded-full bg-card/95 py-2 pr-3.5 pl-3 text-rose-700">
      <Glyph name={icon} size={16} />
      {children}
    </span>
  );
}

function AksesCepat({
  href,
  icon,
  tone,
  bg,
  judul,
  ket,
}: {
  href: string;
  icon: GlyphName;
  tone: "rose" | "violet";
  bg: string;
  judul: string;
  ket: string;
}) {
  const t = TONE[tone];
  return (
    <Link
      href={href}
      className={`flex items-center gap-3.5 rounded-[20px] p-[18px] transition-transform hover:-translate-y-0.5 ${bg}`}
    >
      <span className={`flex size-11 items-center justify-center rounded-[14px] bg-card ${t.text}`}>
        <Glyph name={icon} size={22} />
      </span>
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="t-h4">{judul}</span>
        <span className="t-caption text-ink-muted">{ket}</span>
      </span>
      <Glyph name="arrow-right" size={20} className={t.text} />
    </Link>
  );
}

function terakhirDiisi(tanggal: string | undefined, hari: string) {
  if (!tanggal) return "Belum pernah diisi";
  const n = selisihHari(tanggal, hari);
  if (n <= 0) return "Sudah diisi hari ini";
  if (n === 1) return "Terakhir diisi kemarin";
  return `Terakhir diisi ${n} hari lalu`;
}
