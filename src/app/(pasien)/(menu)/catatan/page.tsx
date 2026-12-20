import { Suspense } from "react";
import Memuat from "../loading";
import type { Metadata } from "next";
import Link from "next/link";
import { FormCatatan } from "@/components/form-catatan";
import { Card, IconWrap, PageHeader } from "@/components/pasien-ui";
import { ButtonLink, Glyph } from "@/components/ui";
import { getCatatan, getPasien, type Catatan } from "@/lib/pasien";
import {
  formatHariPendek,
  formatHariTanggal,
  formatTanggalPendek,
  PERASAAN,
  tambahHari,
  TONE,
  toneCemas,
  tonePerasaan,
} from "@/lib/program";

export const metadata: Metadata = { title: "Catatan Harian · Psikoedukasi" };

/* Halaman 05 · Catatan Harian, Figma node 11:732 */
/* Isi halaman dimuat di dalam Suspense agar kerangka tampil seketika saat berpindah halaman. */
type Params = Promise<{ tanggal?: string | string[] }>;

/** Rentang hari yang bisa dibuka (sama dengan rentang catatan yang dimuat). */
const RENTANG_HARI = 60;

export default function CatatanPage({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense fallback={<Memuat />}>
      <CatatanPageIsi searchParams={searchParams} />
    </Suspense>
  );
}

async function CatatanPageIsi({ searchParams }: { searchParams: Params }) {
  const [{ hari, profil }, catatan, sp] = await Promise.all([
    getPasien(),
    getCatatan(RENTANG_HARI),
    searchParams,
  ]);
  const perTanggal = new Map(catatan.map((c) => [c.tanggal, c]));
  const hariIniCatatan = perTanggal.get(hari) ?? null;

  // Tanggal yang dibuka: ?tanggal=YYYY-MM-DD, antara awal rentang dan hari ini.
  const paling = [tambahHari(hari, -(RENTANG_HARI - 1)), profil.mulai_program].sort().at(-1)!;
  const diminta = typeof sp.tanggal === "string" ? sp.tanggal : "";
  const dipilih =
    /^\d{4}-\d{2}-\d{2}$/.test(diminta) && diminta >= paling && diminta < hari ? diminta : hari;
  const lihatLalu = dipilih !== hari;

  // Strip 7 hari: berakhir hari ini, atau bergeser mundur agar tanggal terpilih ikut terlihat.
  const akhir = dipilih >= tambahHari(hari, -6) ? hari : tambahHari(dipilih, 3);
  const pekan = Array.from({ length: 7 }, (_, i) => tambahHari(akhir, i - 6));
  const sebelumnya = pekan[0] > paling ? tambahHari(pekan[0], -1) : null;
  const sesudahnya = akhir < hari ? [tambahHari(akhir, 7), hari].sort()[0] : null;
  const terakhir = catatan.slice(0, 5);
  // Peringatan bila cemas ≥ 8 pada 3 atau lebih dari 5 catatan terakhir.
  const perluBantuan = terakhir.filter((c) => c.cemas >= 8).length >= 3;

  return (
    <>
      <PageHeader
        overline={`Catatan Harian · ${formatHariTanggal(hari)}`}
        title="Bagaimana kabar Anda hari ini?"
        subtitle="Catatan ini membantu Anda dan petugas kesehatan memantau kondisi psikososial setiap minggu."
        actions={
          <ButtonLink href="/pemantauan" variant="ghost" className="-ml-[26px] md:ml-0">
            Riwayat lengkap
          </ButtonLink>
        }
      />

      {/* 7 hari: klik tanggal untuk membuka catatannya */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        <GeserPekan href={sebelumnya && `/catatan?tanggal=${sebelumnya}`} label="7 hari sebelumnya" kiri />
        <ol className="grid flex-1 grid-cols-7 gap-1.5 sm:gap-3" aria-label="Pilih tanggal">
          {pekan.map((t) => {
            const c = perTanggal.get(t);
            const aktif = t === dipilih;
            const bisa = t >= paling && t <= hari;
            const titik = aktif
              ? c
                ? "bg-card"
                : "bg-card/50"
              : c
                ? TONE[tonePerasaan(c.perasaan)].solid
                : "bg-line";
            const kelas = `flex min-w-0 flex-col items-center gap-1.5 rounded-[14px] py-3.5 sm:rounded-[18px] ${
              aktif ? "bg-rose-600 text-on-brand" : "border border-line bg-card"
            }`;
            const isi = (
              <>
                <span className={`t-caption ${aktif ? "" : "text-ink-muted"}`}>
                  {t === hari ? (
                    <>
                      <span className="sm:hidden">{formatHariPendek(t)}</span>
                      <span className="hidden sm:inline">Hari ini</span>
                    </>
                  ) : (
                    formatHariPendek(t)
                  )}
                </span>
                <span className="t-h3">{Number(t.slice(8))}</span>
                <span className={`size-2 rounded-full ${titik}`} />
              </>
            );
            const label = `${formatHariTanggal(t)}${c ? ` · ${PERASAAN[c.perasaan - 1]}` : " · belum diisi"}`;
            return (
              <li key={t}>
                {bisa ? (
                  <Link
                    href={t === hari ? "/catatan" : `/catatan?tanggal=${t}`}
                    scroll={false}
                    aria-current={aktif ? "date" : undefined}
                    aria-label={label}
                    className={`${kelas} transition-colors focus-visible:outline-2 focus-visible:outline-rose-600 ${
                      aktif ? "" : "hover:border-rose-600"
                    }`}
                  >
                    {isi}
                  </Link>
                ) : (
                  <div aria-label={`${label} · di luar program`} className={`${kelas} opacity-40`}>
                    {isi}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <GeserPekan href={sesudahnya && `/catatan?tanggal=${sesudahnya}`} label="7 hari berikutnya" />
      </div>

      <div className="flex flex-col items-start gap-5 xl:flex-row">
        <Card className="w-full min-w-0 flex-1 p-5 sm:p-8">
          {lihatLalu ? (
            <DetailCatatan tanggal={dipilih} c={perTanggal.get(dipilih) ?? null} />
          ) : (
            <>
              <h2 className="sr-only">Formulir catatan hari ini</h2>
              <FormCatatan awal={hariIniCatatan} />
            </>
          )}
        </Card>

        <div className="flex w-full flex-col gap-5 xl:w-[380px] xl:shrink-0">
          <Card className="flex flex-col gap-1 p-6">
            <h2 className="t-h4">5 catatan terakhir</h2>
            {terakhir.length === 0 ? (
              <p className="t-caption border-t border-line py-3.5 text-ink-muted">
                Belum ada catatan. Catatan pertama Anda akan muncul di sini.
              </p>
            ) : (
              <ul>
                {terakhir.map((c) => {
                  const tone = tonePerasaan(c.perasaan);
                  return (
                    <li key={c.id} className="border-t border-line">
                      <Link
                        href={c.tanggal === hari ? "/catatan" : `/catatan?tanggal=${c.tanggal}`}
                        scroll={false}
                        className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3.5 hover:bg-page"
                      >
                      <IconWrap tone={tone} size={40} radius={999}>
                        <Glyph name="smile" size={20} />
                      </IconWrap>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <p className="t-label">
                          {formatHariPendek(c.tanggal)}, {formatTanggalPendek(c.tanggal)} ·{" "}
                          {PERASAAN[c.perasaan - 1]}
                        </p>
                        <p className="t-caption truncate text-ink-muted">
                          {c.keluhan.length ? c.keluhan.map((k) => k.split(" / ")[0]).join(" · ") : "—"}
                        </p>
                      </div>
                      <div className="flex flex-col items-end">
                        <p className={`t-h4 ${TONE[toneCemas(c.cemas)].text}`}>{c.cemas}</p>
                        <p className="t-caption text-ink-muted">cemas</p>
                      </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {perluBantuan && (
            <section className="flex flex-col items-start gap-2.5 rounded-[24px] border-[1.5px] border-rose-100 bg-rose-50 p-[22px]">
              <Glyph name="shield" size={24} className="text-rose-600" />
              <h2 className="t-h4">Cemas 8 ke atas beberapa hari berturut-turut?</h2>
              <p className="t-caption text-ink-muted">
                Jangan ditahan sendiri. Hubungi petugas Puskesmas Mlati atau tenaga kesehatan yang
                merawat Anda.
              </p>
              {/* TODO: ganti dengan nomor/WhatsApp petugas Puskesmas Mlati setelah tersedia. */}
              <ButtonLink href="#" variant="secondary">
                Hubungi Petugas
              </ButtonLink>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

/** Tombol geser strip tanggal; nonaktif bila tidak ada tujuan. */
function GeserPekan({ href, label, kiri = false }: { href: string | null; label: string; kiri?: boolean }) {
  const ikon = <Glyph name="arrow-right" size={18} className={kiri ? "rotate-180" : ""} />;
  const kelas = "flex size-7 shrink-0 items-center justify-center rounded-full sm:size-10";
  return href ? (
    <Link
      href={href}
      scroll={false}
      aria-label={label}
      className={`${kelas} border border-line bg-card text-ink-muted hover:border-rose-600 hover:text-rose-600`}
    >
      {ikon}
    </Link>
  ) : (
    <span aria-hidden className={`${kelas} text-line`}>
      {ikon}
    </span>
  );
}

/** Catatan hari sebelumnya: hanya dibaca, karena catatan hanya bisa diisi pada harinya. */
function DetailCatatan({ tanggal, c }: { tanggal: string; c: Catatan | null }) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="t-overline text-rose-600">Catatan sebelumnya</p>
          <h2 className="t-h3">{formatHariTanggal(tanggal)}</h2>
        </div>
        <ButtonLink href="/catatan" scroll={false} variant="secondary">
          Kembali ke hari ini
        </ButtonLink>
      </div>

      {!c ? (
        <p className="t-body rounded-[16px] bg-page px-5 py-6 text-center text-ink-muted">
          Tidak ada catatan pada hari ini.
        </p>
      ) : (
        <dl className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <dt className="t-label text-ink-muted">Perasaan</dt>
            <dd className="flex items-center gap-3">
              <IconWrap tone={tonePerasaan(c.perasaan)} size={40} radius={999}>
                <Glyph name="smile" size={20} />
              </IconWrap>
              <span className="t-h4">{PERASAAN[c.perasaan - 1]}</span>
            </dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className="t-label text-ink-muted">Keluhan</dt>
            <dd className="flex flex-wrap gap-2">
              {c.keluhan.length ? (
                c.keluhan.map((k) => (
                  <span key={k} className="t-label-sm rounded-full bg-rose-50 px-3.5 py-2 text-rose-700">
                    {k}
                  </span>
                ))
              ) : (
                <span className="t-body text-ink-muted">Tidak ada keluhan</span>
              )}
            </dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className="t-label text-ink-muted">Tingkat cemas</dt>
            <dd className={`t-h3 ${TONE[toneCemas(c.cemas)].text}`}>
              {c.cemas} <span className="t-body text-ink-muted">/ 10</span>
            </dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className="t-label text-ink-muted">Catatan tambahan</dt>
            <dd className="t-body whitespace-pre-line text-ink">{c.catatan?.trim() || "—"}</dd>
          </div>
        </dl>
      )}
      <p className="t-caption text-ink-muted">
        Catatan hanya bisa diisi atau diubah pada harinya, agar perkembangan Anda tercatat apa adanya.
      </p>
    </section>
  );
}
