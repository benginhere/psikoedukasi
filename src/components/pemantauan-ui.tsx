import type { ReactNode } from "react";
import { Card, IconWrap, Tag } from "@/components/pasien-ui";
import { Glyph, type GlyphName } from "@/components/ui";
import { hitungPenerapan, statusSesi, type Catatan, type Penerapan, type SesiVideo } from "@/lib/pasien";
import { catatanMinggu, MINGGU_KE } from "@/lib/pantau";
import { formatDesimal, MODUL, SESI, type Tone } from "@/lib/program";

/* Kartu-kartu pemantauan (Figma 6:93), dipakai halaman Pemantauan pasien dan Detail Responden admin. */

export function Stat({
  icon,
  tone,
  label,
  nilai,
  children,
}: {
  icon: GlyphName;
  tone: Tone;
  label: string;
  nilai: string;
  children: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-3.5 p-6" as="div">
      <div className="flex items-center gap-3">
        <IconWrap tone={tone} size={40} radius={12}>
          <Glyph name={icon} size={20} />
        </IconWrap>
        <p className="t-label text-ink-muted">{label}</p>
      </div>
      <p className="t-stat">{nilai}</p>
      {children}
    </Card>
  );
}

/** "↓ 1,6 poin dari …". Penurunan cemas = kabar baik. */
export function Selisih({
  dari,
  ke,
  teks,
  kosong,
  turunClass,
}: {
  dari: number | null;
  ke: number | null;
  teks: string;
  kosong: string;
  turunClass: string;
}) {
  if (dari == null || ke == null) return <p className="t-caption text-ink-muted">{kosong}</p>;
  const d = Math.round((ke - dari) * 10) / 10;
  if (d === 0) return <p className="t-caption text-ink-muted">Sama seperti {teks.replace(/^dari /, "")}</p>;
  return (
    <p className={`t-caption ${d < 0 ? turunClass : "text-amber-600"}`}>
      {d < 0 ? "↓" : "↑"} {formatDesimal(Math.abs(d))} poin {teks}
    </p>
  );
}

export function JudulKartu({ judul, sub, aksi }: { judul: string; sub: string; aksi?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="t-h3">{judul}</h2>
        <p className="t-caption text-ink-muted">{sub}</p>
      </div>
      {aksi}
    </div>
  );
}

/* ---------- Riwayat Mingguan ---------- */

export type Sel = { teks: string; tone?: Tone | "netral" } | null;

export function TagSel({ sel }: { sel: Sel }) {
  if (!sel) return <span className="t-label-sm text-ink-muted">—</span>;
  if (sel.tone === "netral" || !sel.tone)
    return (
      <span className="t-label-sm inline-flex shrink-0 rounded-full bg-page px-2.5 py-1.5 text-ink-muted">
        {sel.teks}
      </span>
    );
  return <Tag tone={sel.tone}>{sel.teks}</Tag>;
}

export function RiwayatMingguan({
  minggu,
  mulai,
  hari,
  sesiVideo,
  penerapan,
  catatan,
}: {
  minggu: number;
  mulai: string;
  hari: string;
  sesiVideo: SesiVideo[];
  penerapan: Penerapan[];
  catatan: Catatan[];
}) {
  const baris: { icon: GlyphName; tone: Tone; judul: string; sub: string; sel: (w: number) => Sel }[] = [
    {
      icon: "play",
      tone: "rose",
      judul: "Sesi video",
      sub: "Tonton video 4 modul",
      sel: (w) => {
        const sesi = SESI.find((s) => s.minggu === w);
        if (!sesi) return null;
        const status = statusSesi(sesi.no, mulai, hari, sesiVideo);
        if (status === "selesai") return { teks: "Ditonton", tone: "teal" };
        if (w > minggu) return { teks: sesi.opsional ? "Opsional" : `Sesi ${sesi.no}`, tone: "netral" };
        if (sesi.opsional) return { teks: "Opsional", tone: "netral" };
        return { teks: "Belum", tone: "amber" };
      },
    },
    ...MODUL.map((m) => ({
      icon: m.icon as GlyphName,
      tone: m.tone as Tone,
      judul: `Modul ${m.no}`,
      sub: m.tugasSingkat,
      sel: (w: number): Sel => {
        if (w > minggu) return null;
        const n = hitungPenerapan(penerapan, w)[m.no - 1];
        // Modul 2: latihan napas 3–5× seminggu, cukup bila sudah 3×.
        const minimal = m.no === 2 ? 3 : m.target;
        const cukup = n >= minimal;
        let teks: string;
        if (m.no === 2) teks = `${n}×`;
        else if (n === 0) teks = "Belum";
        else if (m.target === 1) teks = `${n}×`;
        else teks = `${n}/${m.target}`;
        return { teks, tone: cukup ? "teal" : "amber" };
      },
    })),
    {
      icon: "notebook",
      tone: "rose",
      judul: "Catatan harian",
      sub: "Isi setiap hari",
      sel: (w) => {
        if (w > minggu) return null;
        const n = catatanMinggu(catatan, mulai, w).length;
        return { teks: `${n}/7`, tone: n >= 6 ? "teal" : "amber" };
      },
    },
  ];

  return (
    <Card className="flex flex-col gap-5 p-5 sm:p-7">
      <JudulKartu
        judul="Riwayat Mingguan"
        sub="Kepatuhan menonton video & penerapan modul setiap minggu"
        aksi={<Tag tone="rose">Minggu {minggu} berjalan</Tag>}
      />
      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[480px] border-collapse">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="t-overline py-[11px] text-left text-ink-muted">
                Aktivitas
              </th>
              {MINGGU_KE.map((w) => (
                <th
                  key={w}
                  scope="col"
                  aria-current={w === minggu ? "true" : undefined}
                  className={`t-overline w-[72px] py-[11px] text-center ${w === minggu ? "text-rose-600" : "text-ink-muted"}`}
                >
                  Mgg {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {baris.map((b) => (
              <tr key={b.judul} className="border-b border-line">
                <th scope="row" className="py-[11px] text-left font-normal">
                  <div className="flex items-center gap-2.5">
                    <IconWrap tone={b.tone} size={32} radius={10}>
                      <Glyph name={b.icon} size={16} />
                    </IconWrap>
                    <div className="flex flex-col">
                      <span className="t-label-sm">{b.judul}</span>
                      <span className="t-caption text-ink-muted">{b.sub}</span>
                    </div>
                  </div>
                </th>
                {MINGGU_KE.map((w) => (
                  <td
                    key={w}
                    className={`py-[11px] text-center ${w === minggu ? "bg-rose-50/40" : ""}`}
                  >
                    <TagSel sel={b.sel(w)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ---------- Perkembangan 4 Minggu ---------- */

export function Perkembangan({ minggu, rata }: { minggu: number; rata: (number | null)[] }) {
  // Minggu terakhir (setelah minggu 1) yang punya data, dibandingkan dengan minggu 1.
  const terakhir = rata.slice(1).findLast((r) => r != null) ?? null;
  return (
    <Card className="flex flex-col gap-[18px] p-5 sm:p-7">
      <JudulKartu judul="Perkembangan 4 Minggu" sub="Dari catatan keluhan harian" />
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <p className="t-label">Rata-rata cemas</p>
          <p className="t-caption text-ink-muted">skala 0–10</p>
        </div>
        <div className="flex h-[158px] items-end gap-2">
          {rata.map((r, i) => {
            const w = i + 1;
            const ada = r != null;
            return (
              <div key={w} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                <p className={`t-label-sm ${ada ? "text-rose-600" : "text-ink-muted"}`}>
                  {ada ? formatDesimal(r) : "–"}
                </p>
                {ada ? (
                  <div
                    className={`w-full rounded-[10px] ${w === minggu ? "bg-rose-600" : "bg-rose-50"}`}
                    style={{ height: Math.max(6, Math.round((r / 10) * 110)) }}
                    aria-hidden
                  />
                ) : (
                  <div className="h-[110px] w-full rounded-[10px] border-[1.5px] border-dashed border-line" aria-hidden />
                )}
                <p className="t-caption text-ink-muted">Mgg {w}</p>
              </div>
            );
          })}
        </div>
        <Selisih
          dari={rata[0]}
          ke={terakhir}
          teks="dari minggu 1"
          kosong={
            rata[0] == null
              ? "Isi catatan harian agar perkembangan terlihat di sini."
              : "Perbandingan muncul mulai minggu ke-2."
          }
          turunClass="text-rose-600"
        />
      </div>
    </Card>
  );
}
