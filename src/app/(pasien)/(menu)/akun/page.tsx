import type { Metadata } from "next";
import { Suspense } from "react";
import Memuat from "../loading";
import { keluar } from "@/app/(auth)/actions";
import { Card, PageHeader } from "@/components/pasien-ui";
import { Glyph, type GlyphName } from "@/components/ui";
import { getPasien, getTontonan } from "@/lib/pasien";
import { totalTonton } from "@/lib/pantau";
import { formatTanggal, TOTAL_TONTON } from "@/lib/program";
import { AkunForm } from "./akun-form";

/* 07 · Akun Saya (Figma 52:597). */
export const metadata: Metadata = { title: "Akun Saya · Psikoedukasi" };

/* Isi halaman dimuat di dalam Suspense agar kerangka tampil seketika saat berpindah halaman. */
export default function AkunPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <AkunPageIsi />
    </Suspense>
  );
}

async function AkunPageIsi() {
  const [{ profil, minggu }, tontonan] = await Promise.all([getPasien(), getTontonan()]);
  const total = totalTonton(tontonan, profil.mulai_program);

  const rincian: { icon: GlyphName; label: string; nilai: string }[] = [
    { icon: "calendar", label: "Mulai program", nilai: formatTanggal(profil.mulai_program) },
    { icon: "check-circle", label: "Minggu program", nilai: `Minggu ${minggu} dari 4` },
    { icon: "play", label: "Menonton video", nilai: `${total} dari ${TOTAL_TONTON} kali` },
  ];

  return (
    <>
      <PageHeader
        overline="Akun Saya"
        title="Pengaturan Akun"
        subtitle="Lihat dan perbarui data diri Anda."
      />

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <AkunForm
            nama={profil.nama}
            kode={profil.kode_pasien}
            whatsapp={profil.whatsapp ?? ""}
            tanggalLahir={profil.tanggal_lahir ?? ""}
          />
        </div>

        <div className="flex flex-col gap-5 xl:w-[360px] xl:shrink-0">
          <Card className="flex flex-col items-center gap-3.5 text-center">
            <span className="t-h2 flex size-[88px] items-center justify-center rounded-full bg-rose-100 text-rose-700">
              {profil.nama.trim().charAt(0).toUpperCase()}
            </span>
            <p className="t-h3">{profil.nama}</p>
            <p className="t-caption text-ink-muted">Kode pasien {profil.kode_pasien}</p>
            <div className="h-px w-full bg-line" />
            <dl className="flex w-full flex-col gap-3 text-left">
              {rincian.map((r) => (
                <div key={r.label} className="flex items-center gap-2.5">
                  <Glyph name={r.icon} size={16} className="text-rose-600" />
                  <dt className="t-caption flex-1 text-ink-muted">{r.label}</dt>
                  <dd className="t-label-sm text-right">{r.nilai}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <form action={keluar}>
            <button
              type="submit"
              className="t-label flex w-full items-center justify-center gap-2.5 rounded-[18px] border-[1.5px] border-rose-100 bg-card px-5 py-4 text-rose-700 transition-colors hover:border-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              <Glyph name="lock" size={18} />
              Keluar dari akun
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
