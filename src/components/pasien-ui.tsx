import type { ReactNode } from "react";
import { TONE, type Tone } from "@/lib/program";

/* Potongan tampilan yang berulang di area pasien. */

/** Judul halaman: overline merah, judul Fraunces 42px, subjudul (Figma 10:472). */
export function PageHeader({
  overline,
  title,
  subtitle,
  actions,
}: {
  overline: string;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
      <div className="flex flex-col gap-1.5">
        <p className="t-overline text-rose-600">{overline}</p>
        <h1 className="t-h2">{title}</h1>
        {subtitle && <p className="t-body text-ink-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

/** Kartu putih berbingkai. */
export function Card({
  children,
  className = "",
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag className={`rounded-[24px] border border-line bg-card p-[26px] ${className}`}>
      {children}
    </Tag>
  );
}

/** Label kecil bulat, mis. "Selesai", "Akan datang". */
export function Tag({ tone, children }: { tone: Tone; children: ReactNode }) {
  const t = TONE[tone];
  return (
    <span className={`t-label-sm inline-flex shrink-0 rounded-full px-3 py-1.5 ${t.soft} ${t.text}`}>
      {children}
    </span>
  );
}

/** Batang progres. `value` 0–1. */
export function Progress({
  value,
  tone = "rose",
  track = "bg-rose-100",
  height = 8,
  label,
}: {
  value: number;
  tone?: Tone;
  track?: string;
  height?: number;
  label?: string;
}) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      className={`relative w-full overflow-hidden rounded-full ${track}`}
      style={{ height }}
    >
      <div
        className={`absolute inset-y-0 left-0 rounded-full ${TONE[tone].solid}`}
        style={{ width: `${v * 100}%` }}
      />
    </div>
  );
}

/** Wadah ikon berwarna lembut. */
export function IconWrap({
  tone,
  size = 44,
  radius = 14,
  white = false,
  children,
}: {
  tone: Tone;
  size?: number;
  radius?: number;
  white?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center ${white ? "bg-card" : TONE[tone].soft} ${TONE[tone].text}`}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {children}
    </span>
  );
}
