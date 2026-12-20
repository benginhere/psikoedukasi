import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Memuat from "@/app/(pasien)/(menu)/loading";
import { TabelResponden } from "@/components/admin-ui";
import { Card, IconWrap, PageHeader, Progress, Tag } from "@/components/pasien-ui";
import { JudulKartu, Selisih, Stat } from "@/components/pemantauan-ui";
import { ButtonLink, Glyph, type GlyphName } from "@/components/ui";
import { aktifAntara, getRingkasan, sesiMinggu } from "@/lib/admin";
import { hitungPenerapan } from "@/lib/pasien";
import { catatanMinggu, MINGGU_KE, rataCemas, rentang } from "@/lib/pantau";
import { formatDesimal, MODUL, TONE, type Tone } from "@/lib/program";

/* 08 · Admin · Ringkasan (Figma 39:426). */
export const metadata: Metadata = { title: "Ringkasan · Admin Psikoedukasi" };

export default function RingkasanPage(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<Memuat />}>
      <RingkasanIsi {...props} />
    </Suspense>
  );
}

const rata = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

async function RingkasanIsi({ searchParams }: PageProps<"/admin">) {
  const [{ hari, daftar }, sp] = await Promise.all([getRingkasan(), searchParams]);

  // Minggu bawaan: minggu program yang paling banyak dijalani responden saat ini.
  const hitung = [0, 0, 0, 0];
  for (const r of daftar) hitung[r.minggu - 1]++;
  const umum = hitung.indexOf(Math.max(...hitung)) + 1;
  const diminta = Number(sp.minggu);
  const w = MINGGU_KE.includes(diminta as 1) ? diminta : umum;

  // Setiap responden punya tanggal mulai sendiri; "minggu w" dihitung dari tanggal mulai masing-masing.
  // Hanya responden yang sudah sampai minggu w yang dihitung.
  const kohort = daftar.filter((r) => r.minggu >= w);
  const n = kohort.length;
  const aktif = kohort.filter((r) => {
    const { awal, akhir } = rentang(r.profil.mulai_program, w);
    return aktifAntara(r, awal, akhir);
  }).length;
  const sesi = sesiMinggu(w);
  const sesiDitonton = kohort.filter((r) => r.sesi.some((s) => s.sesi === sesi.no && s.selesai)).length;
  const cemasPer = (minggu: number) =>
    rata(
      kohort
        .map((r) => rataCemas(r.catatan, r.profil.mulai_program, minggu))
        .filter((x): x is number => x != null),
    );
  const cemasIni = cemasPer(w);
  const cemasAwal = w > 1 ? cemasPer(1) : null;

  const pct = (x: number) => (n ? x / n : 0);
  const baris: { icon: GlyphName; tone: Tone; label: string; nilai: number; teks: string }[] = [
    {
      icon: "play",
      tone: "rose",
      label: `Menonton video (Sesi ${sesi.no})`,
      nilai: pct(sesiDitonton),
      teks: `${sesiDitonton}/${n}`,
    },
    ...MODUL.map((m) => {
      const capai = kohort.filter(
        (r) => hitungPenerapan(r.penerapan, w)[m.no - 1] >= (m.no === 2 ? 3 : m.target),
      ).length;
      return {
        icon: m.icon as GlyphName,
        tone: m.tone as Tone,
        label: `Modul ${m.no} · ${m.tugasSingkat}`,
        nilai: pct(capai),
        teks: `${Math.round(pct(capai) * 100)}%`,
      };
    }),
  ];
  const rataCatatan = rata(kohort.map((r) => catatanMinggu(r.catatan, r.profil.mulai_program, w).length));
  baris.push({
    icon: "notebook",
    tone: "rose",
    label: "Catatan harian (rata-rata)",
    nilai: (rataCatatan ?? 0) / 7,
    teks: `${formatDesimal(rataCatatan ?? 0)} / 7`,
  });

  const perhatian = daftar.filter((r) => r.perhatian.length > 0);

  return (
    <>
      <PageHeader
        overline={`Dashboard Admin · Minggu ke-${w} program`}
        title="Perkembangan Responden"
        subtitle="Pantau keaktifan, riwayat modul mingguan, dan catatan keluhan harian seluruh responden."
        actions={
          <nav aria-label="Pilih minggu program" className="flex rounded-full border border-line bg-card p-1">
            {MINGGU_KE.map((m) => (
              <Link
                key={m}
                href={m === umum ? "/admin" : `/admin?minggu=${m}`}
                scroll={false}
                aria-current={m === w ? "page" : undefined}
                className={`t-label-sm rounded-full px-3.5 py-2.5 transition-colors ${
                  m === w ? "bg-rose-600 text-on-brand" : "text-ink-muted hover:text-ink"
                }`}
              >
                Mgg {m}
              </Link>
            ))}
          </nav>
        }
      />

      {daftar.length === 0 ? (
        <Card className="flex flex-col gap-2">
          <h2 className="t-h3">Belum ada responden</h2>
          <p className="t-body text-ink-muted">
            Responden akan muncul di sini setelah mendaftar lewat halaman Daftar.
          </p>
        </Card>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <Stat icon="users" tone="violet" label="Total responden" nilai={String(daftar.length)}>
              <p className="t-caption text-ink-muted">Terdaftar di program</p>
            </Stat>
            <Stat icon="activity" tone="rose" label={`Aktif minggu ke-${w}`} nilai={`${aktif} / ${n}`}>
              <p className="t-caption text-ink-muted">Menonton, mengisi catatan, atau menandai tugas</p>
            </Stat>
            <Stat icon="play" tone="teal" label={`Sesi ${sesi.no} ditonton`} nilai={`${sesiDitonton} / ${n}`}>
              <p className="t-caption text-ink-muted">Video lengkap 4 modul</p>
            </Stat>
            <Stat
              icon="heart-pulse"
              tone="amber"
              label="Rata-rata cemas"
              nilai={cemasIni == null ? "– / 10" : `${formatDesimal(cemasIni)} / 10`}
            >
              <Selisih
                dari={cemasAwal}
                ke={cemasIni}
                teks="dari minggu 1"
                kosong={w === 1 ? "Minggu pertama program" : "Belum ada catatan"}
                turunClass="text-teal-600"
              />
            </Stat>
          </div>

          {n < daftar.length && (
            <p className="t-caption -mt-2 text-ink-muted">
              Angka minggu ke-{w} dihitung dari {n} responden yang sudah sampai minggu ini.
            </p>
          )}

          <div className="flex flex-col items-start gap-5 xl:flex-row">
            <Card className="flex w-full min-w-0 flex-1 flex-col gap-5 p-5 sm:p-7">
              <JudulKartu
                judul="Riwayat modul mingguan"
                sub={`Persentase responden yang memenuhi target · Minggu ${w}`}
              />
              <ul className="flex flex-col gap-4">
                {baris.map((b) => (
                  <li key={b.label} className="grid grid-cols-[32px_1fr_56px] items-center gap-x-3 gap-y-2 md:grid-cols-[32px_230px_1fr_64px]">
                    <IconWrap tone={b.tone} size={32} radius={10}>
                      <Glyph name={b.icon} size={16} />
                    </IconWrap>
                    <span className="t-label-sm">{b.label}</span>
                    <span className="col-span-3 col-start-1 row-start-2 md:col-span-1 md:col-start-auto md:row-start-auto">
                      <Progress value={b.nilai} tone={b.tone} track={TONE[b.tone].soft} label={b.label} />
                    </span>
                    <span className="t-label-sm text-right">{b.teks}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="flex w-full flex-col gap-4 p-5 sm:p-7 xl:w-[380px] xl:shrink-0">
              <div className="flex items-center justify-between gap-3">
                <h2 className="t-h3">Perlu perhatian</h2>
                {perhatian.length > 0 && <Tag tone="rose">{perhatian.length} responden</Tag>}
              </div>
              {perhatian.length === 0 ? (
                <p className="t-body border-t border-line pt-4 text-ink-muted">
                  Tidak ada responden yang perlu perhatian khusus saat ini.
                </p>
              ) : (
                <ul>
                  {perhatian.slice(0, 5).map((r) => (
                    <li key={r.profil.id} className="border-t border-line">
                      <Link
                        href={`/admin/responden/${encodeURIComponent(r.profil.kode_pasien)}`}
                        className="flex items-center gap-3 py-4 hover:text-rose-700"
                      >
                        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${r.perhatian[0].startsWith("Cemas") ? "bg-rose-50 text-rose-600" : "bg-amber-100 text-amber-600"}`}>
                          <span className="t-label-sm">{r.profil.nama.charAt(0).toUpperCase()}</span>
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="t-label">
                            {r.profil.nama} · {r.profil.kode_pasien}
                          </span>
                          <span
                            className={`t-caption ${r.perhatian[0].startsWith("Cemas") ? "text-rose-600" : "text-amber-600"}`}
                          >
                            {r.perhatian[0]}
                            {r.perhatian.length > 1 && ` (+${r.perhatian.length - 1})`}
                          </span>
                        </span>
                        <Glyph name="arrow-right" size={18} className="text-ink-muted" />
                      </Link>
                    </li>
                  ))}
                  {perhatian.length > 5 && (
                    <li className="border-t border-line pt-4">
                      <Link href="/admin/responden?status=perhatian" className="t-label-sm text-rose-600">
                        Lihat {perhatian.length - 5} lainnya
                      </Link>
                    </li>
                  )}
                </ul>
              )}
            </Card>
          </div>

          <Card className="flex flex-col gap-5 p-5 sm:p-7">
            <JudulKartu
              judul="Aktivitas responden terbaru"
              sub={`${Math.min(6, daftar.length)} responden dengan aktivitas terakhir · daftar lengkap di Data Responden`}
              aksi={
                <ButtonLink href="/admin/responden" variant="secondary">
                  Lihat semua responden
                </ButtonLink>
              }
            />
            <TabelResponden daftar={daftar.slice(0, 6)} hari={hari} varian="ringkas" />
          </Card>
        </>
      )}
    </>
  );
}

