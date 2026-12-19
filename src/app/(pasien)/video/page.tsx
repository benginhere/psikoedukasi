import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProfilLink } from "@/components/sidebar-menu";
import { ButtonLink, Glyph, Icon } from "@/components/ui";
import { Card } from "@/components/pasien-ui";
import { getPasien, getSesiVideo, statusSesi } from "@/lib/pasien";
import {
  VIDEO_DURASI,
  formatHariTanggal,
  panggilan,
  tanggalSesi,
} from "@/lib/program";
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
          <Suspense fallback={<span>Video Psikoedukasi</span>}>
            <JudulSesi searchParams={searchParams} />
          </Suspense>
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

/** Sesi yang dibuka: dari ?sesi=, atau sesi terbuka pertama yang belum selesai. */
async function tentukanSesi(searchParams: Params) {
  const [sp, { profil, hari }, progres] = await Promise.all([
    searchParams,
    getPasien(),
    getSesiVideo(),
  ]);
  const status = (s: 1 | 2 | 3) => statusSesi(s, profil.mulai_program, hari, progres);
  const angka = (v: string | string[] | undefined) =>
    Number(Array.isArray(v) ? v[0] : v ?? Number.NaN);

  const diminta = angka(sp.sesi);
  const semua = [1, 2, 3] as const;
  const sesi: 1 | 2 | 3 =
    diminta === 1 || diminta === 2 || diminta === 3
      ? diminta
      : (semua.find((s) => status(s) === "terbuka") ??
        [...semua].reverse().find((s) => tanggalSesi(profil.mulai_program, s) <= hari) ??
        1);

  const t = angka(sp.t);
  return {
    sesi,
    status: status(sesi),
    t: Number.isFinite(t) ? Math.max(0, Math.min(VIDEO_DURASI, Math.floor(t))) : null,
    tersimpan: progres.find((p) => p.sesi === sesi) ?? null,
  };
}

async function JudulSesi({ searchParams }: { searchParams: Params }) {
  const { sesi } = await tentukanSesi(searchParams);
  return <span className="text-ink">Video Psikoedukasi · Sesi {sesi}</span>;
}

async function Isi({ searchParams }: { searchParams: Params }) {
  const [{ profil }, { sesi, status, t, tersimpan }] = await Promise.all([
    getPasien(),
    tentukanSesi(searchParams),
  ]);

  if (status === "akan-datang") {
    return (
      <main className="flex flex-1 items-start justify-center px-5 py-12 sm:px-8">
        <Card className="flex max-w-[520px] flex-col items-start gap-4">
          <span className="flex size-12 items-center justify-center rounded-[14px] bg-rose-50 text-rose-600">
            <Glyph name="lock" />
          </span>
          <h1 className="t-h3">Sesi {sesi} belum dibuka</h1>
          <p className="t-body text-ink-muted">
            Sesi ini terbuka pada {formatHariTanggal(tanggalSesi(profil.mulai_program, sesi))}.
            Sementara itu, Anda tetap bisa menonton ulang sesi sebelumnya.
          </p>
          <ButtonLink href="/video">Buka sesi yang tersedia</ButtonLink>
        </Card>
      </main>
    );
  }

  // Lanjutkan dari posisi tersimpan, kecuali ada ?t= atau video sudah selesai diputar.
  const posisiTersimpan =
    tersimpan && tersimpan.posisi_detik < VIDEO_DURASI - 5 ? tersimpan.posisi_detik : 0;
  const mulai = t ?? posisiTersimpan;

  return (
    <PemutarVideo
      key={`${sesi}-${t ?? "x"}`}
      sesi={sesi}
      mulai={mulai}
      ditontonAwal={tersimpan?.ditonton_detik ?? 0}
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
