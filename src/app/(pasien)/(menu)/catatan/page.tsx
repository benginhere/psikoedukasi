import { Suspense } from "react";
import Memuat from "../loading";
import type { Metadata } from "next";
import { FormCatatan } from "@/components/form-catatan";
import { Card, IconWrap, PageHeader } from "@/components/pasien-ui";
import { ButtonLink, Glyph } from "@/components/ui";
import { getCatatan, getPasien } from "@/lib/pasien";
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
export default function CatatanPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <CatatanPageIsi />
    </Suspense>
  );
}

async function CatatanPageIsi() {
  const [{ hari }, catatan] = await Promise.all([getPasien(), getCatatan(60)]);
  const perTanggal = new Map(catatan.map((c) => [c.tanggal, c]));
  const hariIniCatatan = perTanggal.get(hari) ?? null;
  const pekan = Array.from({ length: 7 }, (_, i) => tambahHari(hari, i - 6));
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

      {/* 7 hari terakhir */}
      <ol className="grid grid-cols-7 gap-1.5 sm:gap-3" aria-label="7 hari terakhir">
        {pekan.map((t) => {
          const c = perTanggal.get(t);
          const hariIni = t === hari;
          const titik = hariIni
            ? c
              ? "bg-card"
              : "bg-card/50"
            : c
              ? TONE[tonePerasaan(c.perasaan)].solid
              : "bg-line";
          return (
            <li
              key={t}
              aria-current={hariIni ? "date" : undefined}
              aria-label={`${formatHariTanggal(t)}${c ? ` · ${PERASAAN[c.perasaan - 1]}` : " · belum diisi"}`}
              className={`flex min-w-0 flex-col items-center gap-1.5 rounded-[14px] py-3.5 sm:rounded-[18px] ${
                hariIni ? "bg-rose-600 text-on-brand" : "border border-line bg-card"
              }`}
            >
              <span className={`t-caption ${hariIni ? "" : "text-ink-muted"}`}>
                {formatHariPendek(t)}
              </span>
              <span className="t-h3">
                {Number(t.slice(8))}
              </span>
              <span className={`size-2 rounded-full ${titik}`} />
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col items-start gap-5 xl:flex-row">
        <Card className="w-full min-w-0 flex-1 p-5 sm:p-8">
          <h2 className="sr-only">Formulir catatan hari ini</h2>
          <FormCatatan awal={hariIniCatatan} />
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
                    <li key={c.id} className="flex items-center gap-3 border-t border-line py-3.5">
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
