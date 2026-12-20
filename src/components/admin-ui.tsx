import Link from "next/link";
import { Tag } from "@/components/pasien-ui";
import { Glyph } from "@/components/ui";
import { formatAktivitas, formatWa, type Ringkasan } from "@/lib/admin";
import { formatDesimal, toneCemas } from "@/lib/program";

/* Potongan tampilan dashboard admin (Figma 39:426, 43:515). */

export function Avatar({ nama, size = 36 }: { nama: string; size?: number }) {
  return (
    <span
      className="t-label-sm flex shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600"
      style={{ width: size, height: size }}
      aria-hidden
    >
      {nama.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function KodeTag({ kode }: { kode: string }) {
  return (
    <span className="t-label-sm inline-flex shrink-0 rounded-full bg-violet-100 px-2.5 py-1 text-violet-600">
      {kode}
    </span>
  );
}

/** Empat titik: modul yang sudah memenuhi target minggu ini. */
export function TitikModul({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`${n} dari 4 modul memenuhi target`}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className={`size-2.5 rounded-full ${i < n ? "bg-teal-600" : "bg-rose-100"}`} aria-hidden />
      ))}
      <span className="t-caption ml-0.5 text-ink-muted" aria-hidden>
        {n}/4
      </span>
    </span>
  );
}

export function CemasTag({ nilai }: { nilai: number | null }) {
  if (nilai == null) return <span className="t-body text-ink-muted">—</span>;
  return <Tag tone={toneCemas(Math.round(nilai))}>{formatDesimal(nilai)}</Tag>;
}

/** Tabel responden. "ringkas" untuk halaman Ringkasan, "lengkap" untuk Data Responden. */
export function TabelResponden({
  daftar,
  hari,
  varian,
}: {
  daftar: Ringkasan[];
  hari: string;
  varian: "ringkas" | "lengkap";
}) {
  const lengkap = varian === "lengkap";
  const kolom = [
    "Responden",
    "Minggu",
    "Sesi video",
    lengkap ? "Penerapan" : "Penerapan modul",
    "Catatan",
    "Cemas",
    lengkap ? "Aktivitas" : "Aktivitas terakhir",
  ];
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[980px] border-collapse">
        <thead>
          <tr>
            {kolom.map((k, i) => (
              <th
                key={k}
                scope="col"
                className={`t-overline bg-page px-3 py-4 text-left text-ink-muted ${i === 0 ? "rounded-l-xl" : ""}`}
              >
                {k}
              </th>
            ))}
            <th scope="col" className="rounded-r-xl bg-page px-3 py-4">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {daftar.map((r) => {
            const href = `/admin/responden/${encodeURIComponent(r.profil.kode_pasien)}`;
            const akses = formatAktivitas(r.aktivitasTerakhir, hari);
            return (
              <tr key={r.profil.id} className="border-b border-line transition-colors hover:bg-rose-50/60">
                <th scope="row" className="px-3 py-4 text-left font-normal">
                  <div className="flex items-center gap-3">
                    <Avatar nama={r.profil.nama} />
                    <div className="flex min-w-0 flex-col gap-1">
                      {lengkap ? (
                        <span className="flex flex-wrap items-center gap-2">
                          <Link href={href} className="t-label hover:text-rose-700">
                            {r.profil.nama}
                          </Link>
                          <KodeTag kode={r.profil.kode_pasien} />
                        </span>
                      ) : (
                        <Link href={href} className="t-label-sm hover:text-rose-700">
                          {r.profil.nama} · {r.profil.kode_pasien}
                        </Link>
                      )}
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="t-caption text-ink-muted">WA {formatWa(r.profil.whatsapp)}</span>
                        {lengkap && r.perhatian.length > 0 && <Tag tone="rose">Perhatian</Tag>}
                        {lengkap && r.aktivitasTerakhir == null && (
                          <span className="t-label-sm rounded-full bg-page px-2.5 py-1 text-ink-muted">
                            Belum aktif
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                </th>
                <td className="t-body px-3 py-4 whitespace-nowrap text-ink-muted">Minggu {r.minggu}</td>
                <td className="px-3 py-4">
                  {lengkap ? (
                    r.sesiSelesai > 0 ? (
                      <Tag tone="teal">{r.sesiSelesai}/3 sesi</Tag>
                    ) : (
                      <Tag tone="amber">Belum</Tag>
                    )
                  ) : r.sesiTerbaruDitonton ? (
                    <Tag tone="teal">Ditonton</Tag>
                  ) : (
                    <Tag tone="amber">Belum</Tag>
                  )}
                </td>
                <td className="px-3 py-4">
                  <TitikModul n={r.modulTercapai} />
                </td>
                <td className={`t-label-sm px-3 py-4 ${r.catatanMinggu === 0 ? "text-rose-600" : ""}`}>
                  {r.catatanMinggu}/7
                </td>
                <td className="px-3 py-4">
                  <CemasTag nilai={r.cemasMinggu} />
                </td>
                <td className={`t-caption px-3 py-4 whitespace-nowrap ${akses ? "text-ink-muted" : "text-rose-600"}`}>
                  {akses ?? "Belum pernah"}
                </td>
                <td className="px-3 py-4 text-right">
                  <Link
                    href={href}
                    aria-label={`Lihat detail ${r.profil.nama}`}
                    className="t-label-sm inline-flex items-center gap-1.5 whitespace-nowrap text-rose-600 hover:text-rose-700"
                  >
                    {lengkap ? "Lihat detail" : "Detail"}
                    {lengkap && <Glyph name="arrow-right" size={14} />}
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
