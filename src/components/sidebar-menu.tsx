"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Glyph, type GlyphName } from "@/components/ui";

export type MenuItem = { href: string; label: string; short: string; icon: GlyphName; exact?: boolean };

export const MENU: MenuItem[] = [
  { href: "/beranda", label: "Beranda", short: "Beranda", icon: "home" },
  { href: "/modul", label: "Modul Saya", short: "Modul", icon: "play" },
  { href: "/pemantauan", label: "Pemantauan", short: "Pantau", icon: "bar-chart" },
  { href: "/catatan", label: "Catatan Harian", short: "Catatan", icon: "notebook" },
  { href: "/jadwal", label: "Jadwal Menonton", short: "Jadwal", icon: "calendar" },
];

function useAktif() {
  const path = usePathname();
  return (href: string, exact = false) => path === href || (!exact && path.startsWith(href + "/"));
}

/* Menu samping (layar lebar), Figma 10:199 */
export function SidebarMenu({ menu = MENU, label = "Menu pasien" }: { menu?: MenuItem[]; label?: string }) {
  const aktif = useAktif();
  return (
    <nav className="flex w-full flex-col gap-1" aria-label={label}>
      {menu.map((m) => {
        const on = aktif(m.href, m.exact);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={on ? "page" : undefined}
            className={`t-label flex items-center gap-3 rounded-[14px] px-3.5 py-3 transition-colors ${
              on ? "bg-rose-50 text-rose-700" : "text-ink-muted hover:bg-page hover:text-ink"
            }`}
          >
            <Glyph name={m.icon} size={20} className={on ? "text-rose-600" : ""} />
            {m.label}
          </Link>
        );
      })}
    </nav>
  );
}

/* Menu bawah (ponsel): lebih mudah dijangkau ibu jari. */
export function BottomMenu({ menu = MENU, label = "Menu pasien" }: { menu?: MenuItem[]; label?: string }) {
  const aktif = useAktif();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 grid border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
      style={{ gridTemplateColumns: `repeat(${menu.length}, minmax(0, 1fr))` }}
      aria-label={label}
    >
      {menu.map((m) => {
        const on = aktif(m.href, m.exact);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={on ? "page" : undefined}
            className={`flex flex-col items-center gap-1 py-2.5 text-[12px] font-semibold ${
              on ? "text-rose-700" : "text-ink-muted"
            }`}
          >
            <Glyph name={m.icon} size={22} className={on ? "text-rose-600" : ""} />
            {m.short}
          </Link>
        );
      })}
    </nav>
  );
}

/* Kartu profil yang menuju Akun Saya; aktif saat berada di /akun (Figma 52:543) */
export function ProfilLink({
  nama,
  panggilan,
  href = "/akun",
  keterangan = "Akun Saya",
  avatar = "bg-rose-100 text-rose-700",
}: {
  nama: string;
  panggilan: string;
  href?: string;
  keterangan?: string;
  /** Kelas warna lingkaran inisial. */
  avatar?: string;
}) {
  const on = useAktif()(href);
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`flex w-full items-center gap-3 rounded-2xl border p-3 transition-colors ${
        on ? "border-rose-100 bg-rose-50" : "border-transparent bg-page hover:border-line"
      }`}
    >
      <span className={`t-label flex size-10 shrink-0 items-center justify-center rounded-full ${avatar}`}>
        {nama.trim().charAt(0).toUpperCase()}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="t-label truncate">{panggilan}</span>
        <span className={`t-caption ${on ? "text-rose-700" : "text-ink-muted"}`}>{keterangan}</span>
      </span>
      <Glyph name="arrow-right" size={16} className="text-ink" />
    </Link>
  );
}
