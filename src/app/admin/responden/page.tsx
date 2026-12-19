import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Memuat from "@/app/(pasien)/(menu)/loading";
import { TabelResponden } from "@/components/admin-ui";
import { Card, PageHeader } from "@/components/pasien-ui";
import { getRingkasan } from "@/lib/admin";

/* 08a · Admin · Data Responden (Figma 43:515). */
export const metadata: Metadata = { title: "Data Responden · Admin Psikoedukasi" };

const PER_HALAMAN = 10;

type Filter = { q: string; status: string; minggu: string; hal: number };

/** Alamat halaman ini dengan filter yang diubah sebagian. Halaman kembali ke 1 kecuali diminta. */
function alamat(f: Filter, ubah: Partial<Filter>) {
  const g = { ...f, hal: 1, ...ubah };
  const p = new URLSearchParams();
  if (g.q) p.set("q", g.q);
  if (g.status !== "semua") p.set("status", g.status);
  if (g.minggu !== "semua") p.set("minggu", g.minggu);
  if (g.hal > 1) p.set("hal", String(g.hal));
  const s = p.toString();
  return s ? `/admin/responden?${s}` : "/admin/responden";
}

export default function RespondenPage(props: PageProps<"/admin/responden">) {
  return (
    <Suspense fallback={<Memuat />}>
      <RespondenIsi {...props} />
    </Suspense>
  );
}

async function RespondenIsi({ searchParams }: PageProps<"/admin/responden">) {
  const [{ hari, daftar }, sp] = await Promise.all([getRingkasan(), searchParams]);
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const f: Filter = {
    q: satu(sp.q).trim().slice(0, 60),
    status: ["perhatian", "tidak-aktif"].includes(satu(sp.status)) ? satu(sp.status) : "semua",
    minggu: ["1", "2", "3", "4"].includes(satu(sp.minggu)) ? satu(sp.minggu) : "semua",
    hal: Math.max(1, Math.floor(Number(satu(sp.hal)) || 1)),
  };

  const jumlahPerhatian = daftar.filter((r) => r.perhatian.length > 0).length;
  const jumlahTidakAktif = daftar.filter((r) => r.tidakAktif).length;

  const cari = f.q.toLowerCase();
  const hasil = daftar.filter(
    (r) =>
      (!cari ||
        r.profil.nama.toLowerCase().includes(cari) ||
        r.profil.kode_pasien.toLowerCase().includes(cari)) &&
      (f.status !== "perhatian" || r.perhatian.length > 0) &&
      (f.status !== "tidak-aktif" || r.tidakAktif) &&
      (f.minggu === "semua" || r.minggu === Number(f.minggu)),
  );
  const halaman = Math.max(1, Math.ceil(hasil.length / PER_HALAMAN));
  const hal = Math.min(f.hal, halaman);
  const tampil = hasil.slice((hal - 1) * PER_HALAMAN, hal * PER_HALAMAN);

  const chip = (aktif: boolean) =>
    `t-label-sm inline-flex items-center justify-center rounded-full border px-3.5 py-2.5 whitespace-nowrap transition-colors ${
      aktif ? "border-rose-600 bg-rose-600 text-on-brand" : "border-line bg-card text-ink-muted hover:border-rose-100 hover:text-ink"
    }`;

  return (
    <>
      <PageHeader
        overline="Data Responden"
        title="Daftar Responden"
        subtitle={`${daftar.length} responden terdaftar · pilih responden untuk melihat perkembangan lengkapnya`}
      />

      <Card className="flex flex-col gap-5 p-5 lg:flex-row lg:items-end lg:gap-6">
        <form action="/admin/responden" className="flex min-w-0 flex-1 flex-col gap-2" role="search">
          <label htmlFor="q" className="t-label">
            Cari responden
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={f.q}
            placeholder="Nama atau kode pasien…"
            className="t-body w-full rounded-[14px] border-[1.5px] border-line bg-card px-4 py-3.5 outline-none placeholder:text-ink-muted focus:border-rose-600"
          />
          {f.status !== "semua" && <input type="hidden" name="status" value={f.status} />}
          {f.minggu !== "semua" && <input type="hidden" name="minggu" value={f.minggu} />}
        </form>

        <div className="flex flex-col gap-2">
          <p className="t-label">Status</p>
          <div className="flex flex-wrap gap-2">
            {[
              ["semua", `Semua · ${daftar.length}`],
              ["perhatian", `Perlu perhatian · ${jumlahPerhatian}`],
              ["tidak-aktif", `Tidak aktif · ${jumlahTidakAktif}`],
            ].map(([v, label]) => (
              <Link
                key={v}
                href={alamat(f, { status: v })}
                scroll={false}
                aria-current={f.status === v ? "page" : undefined}
                className={chip(f.status === v)}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="t-label">Minggu program</p>
          <div className="flex flex-wrap gap-2">
            {["semua", "1", "2", "3", "4"].map((v) => (
              <Link
                key={v}
                href={alamat(f, { minggu: v })}
                scroll={false}
                aria-current={f.minggu === v ? "page" : undefined}
                aria-label={v === "semua" ? "Semua minggu" : `Minggu ${v}`}
                className={`${chip(f.minggu === v)} ${v === "semua" ? "" : "size-10 px-0"}`}
              >
                {v === "semua" ? "Semua" : v}
              </Link>
            ))}
          </div>
        </div>
      </Card>

      <Card className="flex flex-col gap-5 p-5">
        {tampil.length === 0 ? (
          <p className="t-body py-6 text-center text-ink-muted">
            {daftar.length === 0
              ? "Belum ada responden yang mendaftar."
              : "Tidak ada responden yang cocok dengan pencarian atau filter ini."}
          </p>
        ) : (
          <TabelResponden daftar={tampil} hari={hari} varian="lengkap" />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="t-caption text-ink-muted">
            {hasil.length === 0
              ? "Menampilkan 0 responden"
              : `Menampilkan ${(hal - 1) * PER_HALAMAN + 1}–${Math.min(hal * PER_HALAMAN, hasil.length)} dari ${hasil.length} responden`}
          </p>
          {halaman > 1 && (
            <nav aria-label="Halaman" className="flex gap-2">
              <HalLink href={alamat(f, { hal: hal - 1 })} nonaktif={hal === 1} label="Halaman sebelumnya">
                ‹
              </HalLink>
              {Array.from({ length: halaman }, (_, i) => i + 1).map((h) => (
                <HalLink key={h} href={alamat(f, { hal: h })} aktif={h === hal} label={`Halaman ${h}`}>
                  {h}
                </HalLink>
              ))}
              <HalLink href={alamat(f, { hal: hal + 1 })} nonaktif={hal === halaman} label="Halaman berikutnya">
                ›
              </HalLink>
            </nav>
          )}
        </div>
      </Card>
    </>
  );
}

function HalLink({
  href,
  aktif = false,
  nonaktif = false,
  label,
  children,
}: {
  href: string;
  aktif?: boolean;
  nonaktif?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const cls = `t-label-sm flex size-9 items-center justify-center rounded-[10px] border transition-colors ${
    aktif ? "border-rose-600 bg-rose-600 text-on-brand" : "border-line bg-card text-ink"
  }`;
  if (nonaktif)
    return (
      <span aria-hidden className={`${cls} opacity-40`}>
        {children}
      </span>
    );
  return (
    <Link href={href} aria-label={label} aria-current={aktif ? "page" : undefined} className={`${cls} hover:border-rose-100`}>
      {children}
    </Link>
  );
}
