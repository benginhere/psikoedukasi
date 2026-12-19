import Link from "next/link";
import { Suspense } from "react";
import { BottomMenu, ProfilLink, SidebarMenu, type MenuItem } from "@/components/sidebar-menu";
import { Icon } from "@/components/ui";
import { getAdmin } from "@/lib/admin";

/* Tata letak dashboard admin (Figma 39:426). Setiap halaman memanggil getAdmin(),
   yang mengalihkan pasien biasa ke /beranda. */

const MENU_ADMIN: MenuItem[] = [
  { href: "/admin", label: "Ringkasan", short: "Ringkasan", icon: "home", exact: true },
  { href: "/admin/responden", label: "Data Responden", short: "Responden", icon: "users" },
];

const MENU_PONSEL: MenuItem[] = [
  ...MENU_ADMIN,
  { href: "/admin/akun", label: "Akun", short: "Akun", icon: "lock" },
];

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-1 bg-page">
      <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-line bg-card px-5 py-7 lg:flex">
        <Merek />
        {/* Menu membaca alamat halaman; di halaman detail (/admin/responden/[kode]) alamat itu baru
            diketahui saat diminta, jadi menu perlu batas Suspense sendiri. */}
        <Suspense fallback={<div className="h-[100px]" />}>
          <SidebarMenu menu={MENU_ADMIN} label="Menu admin" />
        </Suspense>
        <div className="flex-1" />
        <Suspense fallback={<div className="h-16 rounded-2xl bg-page" />}>
          <Profil />
        </Suspense>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-card px-5 py-3 lg:hidden">
          <Merek />
        </header>
        <main className="flex flex-1 flex-col gap-7 px-5 pt-7 pb-28 sm:px-8 lg:px-10 lg:pt-9 lg:pb-12">
          {children}
        </main>
      </div>
      <Suspense fallback={null}>
        <BottomMenu menu={MENU_PONSEL} label="Menu admin" />
      </Suspense>
    </div>
  );
}

function Merek() {
  return (
    <Link href="/admin" className="flex items-center gap-3 lg:pl-2">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-600">
        <Icon src="/landing/footer-heart.svg" size={22} />
      </span>
      <span className="flex flex-col items-start gap-0.5">
        <span className="t-h4">Psikoedukasi</span>
        <span className="t-label-sm rounded-full bg-violet-100 px-2.5 py-0.5 text-violet-600">
          ADMIN · PENELITI
        </span>
      </span>
    </Link>
  );
}

async function Profil() {
  const { profil } = await getAdmin();
  return (
    <ProfilLink
      nama={profil.nama}
      panggilan={profil.nama}
      href="/admin/akun"
      keterangan="Peneliti"
      avatar="bg-violet-100 text-violet-600"
    />
  );
}
