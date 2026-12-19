import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/* Tombol: Primary untuk CTA, Secondary untuk aksi kedua, Ghost untuk tautan (Figma 3:110). */
type Variant = "primary" | "secondary" | "ghost";

const variantClass: Record<Variant, string> = {
  primary: "bg-rose-600 text-on-brand hover:bg-rose-700",
  secondary:
    "bg-card border-[1.5px] border-rose-100 text-rose-700 hover:border-rose-600",
  ghost: "text-ink hover:text-rose-700",
};

const base =
  "t-label inline-flex items-center justify-center rounded-full px-[26px] py-[15px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:opacity-60 disabled:cursor-not-allowed";

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link className={`${base} ${variantClass[variant]} ${className}`} {...props} />
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button className={`${base} ${variantClass[variant]} ${className}`} {...props} />
  );
}

/* Ikon dari Figma: file SVG di /public. */
export function Icon({
  src,
  size = 24,
  className = "",
}: {
  src: string;
  size?: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className={`block shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/* Ikon satu warna yang mengikuti warna teks (currentColor).
   Memakai bentuk ikon Figma di /public/icons sebagai mask, jadi satu file cukup untuk semua warna. */
export type GlyphName =
  | "activity" | "arrow-right" | "bar-chart" | "calendar" | "check-circle" | "clock"
  | "heart-pulse" | "home" | "lightbulb" | "lock" | "notebook" | "play" | "shield"
  | "smile" | "users" | "wind";

export function Glyph({
  name,
  size = 24,
  className = "",
}: {
  name: GlyphName;
  size?: number;
  className?: string;
}) {
  const url = `url(/icons/${name}.svg)`;
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        width: size,
        height: size,
        maskImage: url,
        WebkitMaskImage: url,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}

/* Logo (Figma 4:8). `onBrand` dipakai di panel merah halaman Masuk/Daftar. */
export function Logo({ onBrand = false }: { onBrand?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span
        className={`flex size-11 items-center justify-center rounded-[14px] ${
          onBrand ? "bg-card" : "bg-rose-600"
        }`}
      >
        <Icon src={onBrand ? "/icons/heart-pulse.svg" : "/landing/logo-heart.svg"} />
      </span>
      <span className={`flex flex-col ${onBrand ? "text-on-brand" : ""}`}>
        <span className="t-h4">Psikoedukasi</span>
        <span className={`t-caption ${onBrand ? "opacity-85" : "text-ink-muted"}`}>
          Kanker Payudara · Puskesmas Mlati
        </span>
      </span>
    </Link>
  );
}

/* Kartu modul (Figma 3:111). */
export type ModuleTone = "rose" | "teal" | "amber" | "violet";

const toneClass: Record<ModuleTone, { wrap: string; text: string }> = {
  rose: { wrap: "bg-rose-50", text: "text-rose-600" },
  teal: { wrap: "bg-teal-100", text: "text-teal-600" },
  amber: { wrap: "bg-amber-100", text: "text-amber-600" },
  violet: { wrap: "bg-violet-100", text: "text-violet-600" },
};

export function ModuleCard({
  icon,
  tone,
  nomor,
  judul,
  deskripsi,
  meta,
}: {
  icon: string;
  tone: ModuleTone;
  nomor: string;
  judul: string;
  deskripsi: string;
  meta: ReactNode;
}) {
  const t = toneClass[tone];
  return (
    <article className="flex flex-col gap-[14px] rounded-[24px] border border-line bg-card px-[26px] py-[28px] drop-shadow-[0px_12px_16px_#8c405912]">
      <span className={`flex size-14 items-center justify-center rounded-[18px] ${t.wrap}`}>
        <Icon src={icon} size={28} />
      </span>
      <p className={`t-overline ${t.text}`}>{nomor}</p>
      <h3 className="t-h3">{judul}</h3>
      <p className="t-body flex-1 text-ink-muted">{deskripsi}</p>
      <p className="t-caption flex items-center gap-2 pt-1.5 text-ink-muted">
        <Icon src="/icons/clock.svg" size={16} />
        {meta}
      </p>
    </article>
  );
}
