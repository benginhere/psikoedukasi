"use client";

import { useOptimistic, useTransition } from "react";
import { batalkanPenerapan, tandaiPenerapan } from "@/app/(pasien)/actions";
import { Glyph, type GlyphName } from "@/components/ui";
import { Progress } from "@/components/pasien-ui";
import { TONE, type Tone } from "@/lib/program";

/* Kartu tugas penerapan modul minggu ini (Figma 21:519). Bisa ditandai langsung. */
export function KartuPenerapan({
  modul,
  icon,
  tone,
  tugas,
  target,
  jumlah,
}: {
  modul: number;
  icon: GlyphName;
  tone: Tone;
  tugas: string;
  target: number;
  jumlah: number;
}) {
  const [pending, start] = useTransition();
  const [n, setN] = useOptimistic(jumlah);
  const t = TONE[tone];
  const tercapai = n >= target;

  const keterangan = tercapai
    ? `${n}× · tercapai`
    : n === 0 && target === 1
      ? "Belum"
      : `${n} / ${target} kali`;

  return (
    <div className={`flex flex-col gap-2.5 rounded-[18px] p-4 ${t.soft}`}>
      <div className="flex items-center justify-between">
        <span className={`flex size-9 items-center justify-center rounded-[10px] bg-card ${t.text}`}>
          <Glyph name={icon} size={18} />
        </span>
        {tercapai && <Glyph name="check-circle" size={20} className={t.text} />}
      </div>
      <p className={`t-overline ${t.text}`}>Modul {modul}</p>
      <p className="t-label">{tugas}</p>
      <Progress value={n / target} tone={tone} track="bg-card" height={6} label={`Modul ${modul}`} />
      <div className="flex items-center justify-between gap-2">
        <p className="t-caption text-ink-muted">{keterangan}</p>
        <div className="flex items-center gap-1">
          {n > 0 && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  setN(n - 1);
                  await batalkanPenerapan(modul);
                })
              }
              aria-label={`Batalkan satu tanda Modul ${modul}`}
              className="t-label-sm flex size-8 items-center justify-center rounded-full bg-card text-ink-muted hover:text-ink disabled:opacity-50"
            >
              −
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                setN(n + 1);
                await tandaiPenerapan(modul);
              })
            }
            className={`t-label-sm rounded-full bg-card px-3 py-1.5 ${t.text} hover:opacity-80 disabled:opacity-50`}
          >
            + Sudah dilakukan
          </button>
        </div>
      </div>
    </div>
  );
}
