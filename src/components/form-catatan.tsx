"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { simpanCatatan, type CatatanState } from "@/app/(pasien)/catatan-actions";
import { FormError } from "@/components/field";
import { Button, Glyph } from "@/components/ui";
import { KELUHAN, MODUL, PERASAAN, tonePerasaan, type Tone } from "@/lib/program";

export type NilaiCatatan = {
  perasaan: number;
  keluhan: string[];
  cemas: number;
  catatan: string | null;
};

/* Pilihan perasaan yang terpilih: latar lembut + bingkai warna nada. */
const terpilih: Record<Tone, string> = {
  rose: "bg-rose-50 border-rose-600 text-rose-600",
  teal: "bg-teal-100 border-teal-600 text-teal-600",
  amber: "bg-amber-100 border-amber-600 text-amber-600",
  violet: "bg-violet-100 border-violet-600 text-violet-600",
};

/** Formulir catatan harian (Figma 6:332 versi ringkas, 11:1049 versi lengkap). */
export function FormCatatan({
  awal,
  compact = false,
}: {
  awal?: NilaiCatatan | null;
  compact?: boolean;
}) {
  const [state, action, pending] = useActionState<CatatanState, FormData>(simpanCatatan, {});
  const [perasaan, setPerasaan] = useState<number | null>(awal?.perasaan ?? null);
  const [keluhan, setKeluhan] = useState<string[]>(awal?.keluhan ?? []);
  const [cemas, setCemas] = useState(awal?.cemas ?? 0);
  const [catatan, setCatatan] = useState(awal?.catatan ?? "");
  const [ubah, setUbah] = useState(false);

  const tersimpan = state.ok && !ubah;
  const sudahAda = Boolean(awal) || state.ok;
  const tandaiUbah = () => setUbah(true);

  const toggleKeluhan = (k: string) => {
    tandaiUbah();
    setKeluhan((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));
  };

  const pilihanPerasaan = (
    <div
      role="radiogroup"
      aria-label="Perasaan hari ini"
      className={compact ? "flex w-full justify-between gap-1" : "grid w-full grid-cols-5 gap-2 sm:gap-3"}
    >
      {PERASAAN.map((label, i) => {
        const nilai = i + 1;
        const aktif = perasaan === nilai;
        const warna = aktif ? terpilih[tonePerasaan(nilai)] : "border-transparent bg-page text-ink-muted";
        return (
          <label
            key={label}
            className={
              compact
                ? "flex w-14 cursor-pointer flex-col items-center gap-2 has-[:focus-visible]:[&>span:first-of-type]:outline-2 has-[:focus-visible]:[&>span:first-of-type]:outline-offset-2 has-[:focus-visible]:[&>span:first-of-type]:outline-rose-600"
                : `flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-[18px] border-2 px-1 py-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-rose-600 ${warna}`
            }
          >
            <input
              type="radio"
              name="perasaan"
              value={nilai}
              checked={aktif}
              onChange={() => {
                tandaiUbah();
                setPerasaan(nilai);
              }}
              className="sr-only"
              required
            />
            {compact ? (
              <>
                <span
                  className={`flex size-[52px] items-center justify-center rounded-full border-2 transition-colors ${warna}`}
                >
                  <Glyph name="smile" size={24} />
                </span>
                <span className={`t-caption text-center ${aktif ? "text-ink" : "text-ink-muted"}`}>
                  {label}
                </span>
              </>
            ) : (
              <>
                <Glyph name="smile" size={30} />
                <span
                  className={`t-label-sm text-center ${aktif ? "text-ink" : "text-ink-muted"}`}
                >
                  {label}
                </span>
              </>
            )}
          </label>
        );
      })}
    </div>
  );

  const pilihanKeluhan = (
    <div className="flex w-full flex-wrap gap-2">
      {KELUHAN.map((k) => {
        const aktif = keluhan.includes(k);
        return (
          <label
            key={k}
            className={`t-label-sm cursor-pointer rounded-full transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-rose-600 ${
              compact ? "px-3.5 py-2" : "px-4 py-[9px]"
            } ${
              aktif
                ? "border-[1.5px] border-rose-600 bg-rose-600 text-on-brand"
                : "border-[1.5px] border-line bg-card text-ink-muted hover:border-rose-100"
            }`}
          >
            <input
              type="checkbox"
              name="keluhan"
              value={k}
              checked={aktif}
              onChange={() => toggleKeluhan(k)}
              className="sr-only"
            />
            {k}
          </label>
        );
      })}
    </div>
  );

  const nilaiCemas = <span className="t-label text-rose-700">{cemas} / 10</span>;

  const penggeser = (
    <Penggeser
      value={cemas}
      onChange={(v) => {
        tandaiUbah();
        setCemas(v);
      }}
    />
  );

  const isian = (
    <textarea
      id={compact ? "catatan-ringkas" : "catatan-lengkap"}
      name="catatan"
      value={catatan}
      onChange={(e) => {
        tandaiUbah();
        setCatatan(e.target.value);
      }}
      maxLength={2000}
      placeholder="Semalam sulit tidur karena memikirkan jadwal kemoterapi minggu depan…"
      className={`t-body w-full resize-y rounded-[14px] border-[1.5px] border-line bg-page text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-rose-600 ${
        compact ? "h-24 px-4 py-3.5" : "h-[110px] rounded-[16px] px-[18px] py-4"
      }`}
    />
  );

  const tip = cemas > 6 && (
    <Link
      href={`/video?t=${MODUL[1].mulai}`}
      className="t-caption flex w-full items-center gap-2.5 rounded-[14px] bg-teal-100 px-3.5 py-3 text-teal-600 hover:underline"
    >
      <Glyph name="wind" size={18} />
      <span className="flex-1">
        Cemas di atas 6? Putar ulang bagian Modul 2 (Mindful Breathing) di video.
      </span>
    </Link>
  );

  const tombol = (
    <Button type="submit" disabled={pending || perasaan == null} className={compact ? "w-full" : "w-full sm:w-auto"}>
      {pending ? "Menyimpan…" : sudahAda ? "Perbarui Catatan" : "Simpan Catatan"}
    </Button>
  );

  const pesan = (
    <>
      <FormError message={state.error} />
      {tersimpan && (
        <p
          role="status"
          className="t-caption flex w-full items-center gap-2 rounded-[14px] bg-teal-100 px-3.5 py-3 text-teal-600"
        >
          <Glyph name="check-circle" size={18} />
          Catatan hari ini tersimpan. Terima kasih sudah meluangkan waktu.
        </p>
      )}
    </>
  );

  if (compact) {
    return (
      <form action={action} onSubmit={() => setUbah(false)} className="flex w-full flex-col gap-[22px]">
        <p className="t-label">Bagaimana perasaan Anda hari ini?</p>
        {pilihanPerasaan}
        <p className="t-label">Keluhan yang dirasakan</p>
        {pilihanKeluhan}
        <div className="flex w-full flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <span className="t-label">
              Tingkat cemas saat ini
            </span>
            {nilaiCemas}
          </div>
          {penggeser}
          <div className="t-caption flex justify-between text-ink-muted">
            <span>0 · Tenang</span>
            <span>10 · Sangat cemas</span>
          </div>
        </div>
        <label htmlFor="catatan-ringkas" className="t-label">
          Catatan tambahan (opsional)
        </label>
        {isian}
        {pesan}
        {tombol}
        {tip}
      </form>
    );
  }

  return (
    <form action={action} onSubmit={() => setUbah(false)} className="flex w-full flex-col gap-[26px]">
      <Bagian no={1} judul="Perasaan hari ini">
        {pilihanPerasaan}
      </Bagian>
      <Bagian no={2} judul="Keluhan psikologis ringan" catatan="Boleh pilih lebih dari satu">
        {pilihanKeluhan}
      </Bagian>
      <Bagian no={3} judul="Tingkat cemas saat ini">
        {penggeser}
        <div className="t-caption flex w-full items-start justify-between gap-2 text-ink-muted">
          <span>0 · Tenang</span>
          {nilaiCemas}
          <span className="text-right">10 · Sangat cemas</span>
        </div>
        {tip}
      </Bagian>
      <Bagian no={4} judul="Catatan tambahan" catatan="Opsional" htmlFor="catatan-lengkap">
        {isian}
      </Bagian>
      {pesan}
      <div className="flex w-full flex-col-reverse items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <p className="t-caption flex items-center gap-2 text-ink-muted">
          <Glyph name="lock" size={16} />
          Hanya Anda dan tim peneliti yang dapat melihat
        </p>
        {tombol}
      </div>
    </form>
  );
}

function Bagian({
  no,
  judul,
  catatan,
  htmlFor,
  children,
}: {
  no: number;
  judul: string;
  catatan?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  const Judul = htmlFor ? "label" : "p";
  return (
    <fieldset className="flex w-full min-w-0 flex-col gap-3.5">
      <legend className="sr-only">{judul}</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="t-label-sm flex size-7 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          {no}
        </span>
        <Judul htmlFor={htmlFor} className="t-h4">
          {judul}
        </Judul>
        {catatan && <span className="t-caption text-ink-muted">{catatan}</span>}
      </div>
      {children}
    </fieldset>
  );
}

/** Penggeser 0–10: input range asli (aksesibel) di atas jalur bergaya Figma. */
function Penggeser({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const persen = (value / 10) * 100;
  return (
    <div className="relative h-6 w-full rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-rose-600">
      <div className="absolute inset-x-0 top-2 h-2 rounded-full bg-rose-100" />
      <div
        className="absolute top-2 left-0 h-2 rounded-full bg-rose-600"
        style={{ width: `calc(${persen / 100} * (100% - 24px) + 12px)` }}
      />
      <div
        className="absolute top-0 size-6 rounded-full border-[3px] border-rose-600 bg-card"
        style={{ left: `calc(${persen / 100} * (100% - 24px))` }}
      />
      <input
        type="range"
        name="cemas"
        min={0}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Tingkat cemas saat ini, 0 tenang sampai 10 sangat cemas"
        aria-valuetext={`${value} dari 10`}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}
