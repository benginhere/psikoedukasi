import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProfilLink } from "@/components/sidebar-menu";
import { ButtonLink, Glyph, Icon } from "@/components/ui";
import { getPasien, getTontonan } from "@/lib/pasien";
import { statusTonton } from "@/lib/pantau";
import { VIDEO_DURASI, panggilan } from "@/lib/program";
import { PemutarVideo } from "./pemutar";

export const metadata: Metadata = { title: "Video Psikoedukasi · Psikoedukasi" };

type Params = Promise<Record<string, string | string[] | undefined>>;

/* 03a · Pemutar Video (Figma 8:155). Di luar grup (menu): punya bilah atas sendiri. */
export default function VideoPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="flex items-center justify-between gap-4 border-b border-line bg-card px-5 py-3 sm:px-8 lg:px-12 lg:py-[18px]">
        <Link href="/beranda" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-rose-600">
            <Icon src="/landing/footer-heart.svg" size={22} />
          </span>
          <span className="t-h4 hidden sm:inline">Psikoedukasi</span>
        </Link>
        <nav aria-label="Breadcrumb" className="t-label hidden items-center gap-2.5 md:flex">
          <Link href="/modul" className="text-ink-muted hover:text-ink">
            Modul Saya
          </Link>
          <span className="text-ink-muted" aria-hidden>
            /
          </span>
          <span className="text-ink">Video Psikoedukasi</span>
        </nav>
        <span className="hidden sm:block">
          <ButtonLink href="/beranda" variant="ghost">
            Kembali ke Dashboard
          </ButtonLink>
        </span>
        <Link
          href="/beranda"
          className="t-label-sm flex items-center gap-1.5 rounded-full px-2 py-2 text-ink sm:hidden"
        >
          <Glyph name="home" size={18} className="text-rose-600" />
          Dashboard
        </Link>
      </header>

      <Suspense fallback={<Memuat />}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** Video selalu bisa ditonton. Lanjutkan dari posisi tontonan hari ini, kecuali ada ?t=. */
async function Isi({ searchParams }: { searchParams: Params }) {
  const [sp, { profil, hari, minggu }, tontonan] = await Promise.all([
    searchParams,
    getPasien(),
    getTontonan(),
  ]);
  const angka = Number(Array.isArray(sp.t) ? sp.t[0] : (sp.t ?? Number.NaN));
  const t = Number.isFinite(angka) ? Math.max(0, Math.min(VIDEO_DURASI, Math.floor(angka))) : null;

  const hariIni = tontonan.find((x) => x.tanggal === hari);
  const posisiTersimpan =
    hariIni && hariIni.posisi_detik < VIDEO_DURASI - 5 ? hariIni.posisi_detik : 0;
  const st = statusTonton(tontonan, profil.mulai_program, hari, minggu);

  return (
    <PemutarVideo
      key={t ?? "x"}
      info={{ minggu, kali: st.kali, target: st.target, hariIniDitonton: st.hariIniDitonton }}
      mulai={t ?? posisiTersimpan}
      ditontonAwal={hariIni?.ditonton_detik ?? 0}
      videoUrl={process.env.NEXT_PUBLIC_VIDEO_URL || "/media/psikoedukasi.mp4"}
      captionsUrl={process.env.NEXT_PUBLIC_VIDEO_CAPTIONS_URL || null}
      profil={<ProfilLink nama={profil.nama} panggilan={panggilan(profil.nama)} />}
    />
  );
}

function Memuat() {
  return (
    <div
      className="flex flex-col gap-6 px-5 pt-7 pb-14 sm:px-8 lg:flex-row lg:gap-8 lg:px-12 lg:pt-9"
      aria-busy
    >
      <div className="flex flex-1 flex-col gap-4">
        <div className="h-7 w-72 max-w-full animate-pulse rounded-full bg-rose-100/70" />
        <div className="h-12 w-[520px] max-w-full animate-pulse rounded-xl bg-rose-100/70" />
        <div className="aspect-[912/513] w-full animate-pulse rounded-[28px] bg-teal-100" />
      </div>
      <div className="h-80 animate-pulse rounded-[24px] bg-card lg:w-[400px]" />
    </div>
  );
}
