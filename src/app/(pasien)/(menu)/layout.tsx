import Link from "next/link";
import { Suspense } from "react";
import { BottomMenu, ProfilLink, SidebarMenu } from "@/components/sidebar-menu";
import { Glyph, Icon } from "@/components/ui";
import { getPasien } from "@/lib/pasien";
import { panggilan } from "@/lib/program";

/* Tata letak area pasien dengan sidebar (Figma 10:192). */
export default function MenuLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-1 bg-page">
      <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-line bg-card px-5 py-7 lg:flex">
        <MerekKecil />
        <SidebarMenu />
        <div className="flex-1" />
        <div className="flex flex-col gap-2.5 rounded-[20px] bg-teal-100 px-[18px] py-5">
          <Glyph name="shield" size={22} className="text-teal-600" />
          <p className="t-h4">Keluhan terasa berat?</p>
          <p className="t-caption text-ink-muted">
            Hubungi petugas Puskesmas Mlati atau tenaga kesehatan Anda.
          </p>
        </div>
        <Suspense fallback={<div className="h-16 rounded-2xl bg-page" />}>
          <Profil />
        </Suspense>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Bilah atas ponsel */}
        <header className="flex items-center justify-between border-b border-line bg-card px-5 py-3 lg:hidden">
          <MerekKecil />
          <Suspense fallback={null}>
            <AvatarPonsel />
          </Suspense>
        </header>
        <main className="flex flex-1 flex-col gap-7 px-5 pt-7 pb-28 sm:px-8 lg:px-12 lg:pt-9 lg:pb-12">
          {children}
        </main>
      </div>
      <BottomMenu />
    </div>
  );
}

function MerekKecil() {
  return (
    <Link href="/beranda" className="flex items-center gap-3 lg:pl-2">
      <span className="flex size-10 items-center justify-center rounded-xl bg-rose-600">
        <Icon src="/landing/footer-heart.svg" size={22} />
      </span>
      <span className="flex flex-col">
        <span className="t-h4">Psikoedukasi</span>
        <span className="t-caption text-ink-muted">Kanker Payudara</span>
      </span>
    </Link>
  );
}

async function Profil() {
  const { profil } = await getPasien();
  return <ProfilLink nama={profil.nama} panggilan={panggilan(profil.nama)} />;
}

async function AvatarPonsel() {
  const { profil } = await getPasien();
  return (
    <Link
      href="/akun"
      aria-label="Akun Saya"
      className="t-label flex size-10 items-center justify-center rounded-full bg-rose-100 text-rose-700"
    >
      {profil.nama.trim().charAt(0).toUpperCase()}
    </Link>
  );
}
