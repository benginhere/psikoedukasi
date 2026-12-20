import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { demoAktif } from "@/lib/demo";
import * as demo from "@/lib/demo-admin";
import {
  getPasien,
  hitungPenerapan,
  statusSesi,
  type Catatan,
  type Penerapan,
  type Profil,
  type SesiVideo,
} from "@/lib/pasien";
import { catatanMinggu, rentang } from "@/lib/pantau";
import { hariIni, MODUL, mingguKe, selisihHari, SESI } from "@/lib/program";

/* Data dashboard admin (Figma bagian D). Admin membaca data semua responden lewat RLS
   ("baca milik sendiri atau admin"), jadi tidak perlu kunci rahasia di sini. */

/** Semua data mentah satu responden. Catatan diurutkan terbaru dulu. */
export type DataResponden = {
  profil: Profil;
  sesi: SesiVideo[];
  penerapan: Penerapan[];
  /** `dibuat`: waktu catatan pertama kali disimpan (dipakai untuk aktivitas terakhir). */
  catatan: (Catatan & { dibuat?: string })[];
};

/** Admin yang sedang masuk. Pasien biasa dialihkan ke /beranda. */
export const getAdmin = cache(async () => {
  if (demoAktif()) {
    await connection();
    return { supabase: null as unknown as SupabaseClient, profil: demo.demoAdmin(), hari: hariIni() };
  }
  const { supabase, profil, hari } = await getPasien();
  if (profil.role !== "admin") redirect("/beranda");
  return { supabase, profil, hari };
});

const HALAMAN = 1000; // batas baris per permintaan Supabase

/** Ambil semua baris, 1000 per permintaan. */
async function ambilSemua<T>(
  ambil: (dari: number, sampai: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
) {
  const hasil: T[] = [];
  for (let dari = 0; ; dari += HALAMAN) {
    const { data, error } = await ambil(dari, dari + HALAMAN - 1);
    if (error) throw error;
    hasil.push(...(data ?? []));
    if (!data || data.length < HALAMAN) return hasil;
  }
}

/** Data semua responden (peran pasien). Di-cache per permintaan. */
export const getSemuaResponden = cache(async (): Promise<DataResponden[]> => {
  const { supabase } = await getAdmin();
  if (demoAktif()) return demo.demoSemuaResponden();

  type Baris<T> = T & { user_id: string };
  const [profil, sesi, penerapan, catatan] = await Promise.all([
    ambilSemua<Profil>((a, b) =>
      supabase
        .from("profiles")
        .select("id, nama, kode_pasien, whatsapp, tanggal_lahir, role, mulai_program")
        .eq("role", "pasien")
        .order("id")
        .range(a, b),
    ),
    ambilSemua<Baris<SesiVideo>>((a, b) =>
      supabase
        .from("sesi_video")
        .select("user_id, sesi, posisi_detik, ditonton_detik, selesai, diperbarui")
        .order("user_id")
        .order("sesi")
        .range(a, b),
    ),
    ambilSemua<Baris<Penerapan>>((a, b) =>
      supabase
        .from("penerapan_modul")
        .select("user_id, id, modul, minggu, dilakukan")
        .order("id")
        .range(a, b),
    ),
    ambilSemua<Baris<Catatan & { dibuat: string }>>((a, b) =>
      supabase
        .from("catatan_harian")
        .select("user_id, id, tanggal, perasaan, keluhan, cemas, catatan, dibuat")
        .order("tanggal", { ascending: false })
        .order("id")
        .range(a, b),
    ),
  ]);

  const kelompok = <T extends { user_id: string }>(rows: T[]) => {
    const m = new Map<string, T[]>();
    for (const r of rows) m.set(r.user_id, [...(m.get(r.user_id) ?? []), r]);
    return m;
  };
  const [s, p, c] = [kelompok(sesi), kelompok(penerapan), kelompok(catatan)];
  return profil.map((pr) => ({
    profil: pr,
    sesi: s.get(pr.id) ?? [],
    penerapan: p.get(pr.id) ?? [],
    catatan: c.get(pr.id) ?? [],
  }));
});

/** Satu responden menurut kode pasien, atau 404. */
export async function getResponden(kode: string) {
  const semua = await getSemuaResponden();
  const r = semua.find((d) => d.profil.kode_pasien === kode.toUpperCase());
  if (!r) notFound();
  return r;
}

/* ---------- Ringkasan per responden ---------- */

/** Apakah jumlah penerapan modul sudah memenuhi target mingguan (Modul 2 cukup 3×). */
export function modulTercapai(penerapan: Penerapan[], w: number) {
  const n = hitungPenerapan(penerapan, w);
  return MODUL.filter((m) => n[m.no - 1] >= (m.no === 2 ? 3 : m.target)).length;
}

/** Sesi wajib terakhir yang sudah terbuka pada minggu w. */
export function sesiMinggu(w: number) {
  return [...SESI].reverse().find((s) => s.minggu <= w && !s.opsional) ?? SESI[0];
}

export type Ringkasan = DataResponden & {
  minggu: number;
  /** Hari ke-berapa dalam minggu berjalan (0–6). */
  hariDalamMinggu: number;
  sesiSelesai: number;
  /** Sesi wajib yang sedang berlaku sudah ditonton. */
  sesiTerbaruDitonton: boolean;
  modulTercapai: number;
  catatanMinggu: number;
  cemasMinggu: number | null;
  /** Waktu aktivitas terakhir (menonton video, mengisi catatan, atau menandai tugas modul). */
  aktivitasTerakhir: string | null;
  hariTanpaAktivitas: number | null;
  perhatian: string[];
  tidakAktif: boolean;
};

const BATAS_TIDAK_AKTIF = 5; // hari tanpa aktivitas

/** Semua waktu aktivitas responden (ISO): video, catatan harian, dan tugas modul. */
export function waktuAktivitas(d: DataResponden) {
  return [
    ...d.sesi.map((s) => s.diperbarui),
    ...d.penerapan.map((p) => p.dilakukan),
    ...d.catatan.map((c) => c.dibuat ?? `${c.tanggal}T12:00:00+07:00`),
  ];
}

/** Apakah ada aktivitas di antara dua tanggal (WIB, inklusif). */
export function aktifAntara(d: DataResponden, awal: string, akhir: string) {
  return waktuAktivitas(d).some((t) => {
    const h = hariIni(new Date(t));
    return h >= awal && h <= akhir;
  });
}

export function ringkas(d: DataResponden, hari: string): Ringkasan {
  const mulai = d.profil.mulai_program;
  const minggu = mingguKe(mulai, hari);
  const hariDalamMinggu = Math.max(0, selisihHari(rentang(mulai, minggu).awal, hari));
  const cm = catatanMinggu(d.catatan, mulai, minggu);
  const cemasMinggu = cm.length ? cm.reduce((n, c) => n + c.cemas, 0) / cm.length : null;
  const aktivitasTerakhir = waktuAktivitas(d).reduce<string | null>(
    (t, w) => (t == null || Date.parse(w) > Date.parse(t) ? w : t),
    null,
  );
  const hariTanpaAktivitas = aktivitasTerakhir
    ? selisihHari(hariIni(new Date(aktivitasTerakhir)), hari)
    : null;
  const sesiBerlaku = sesiMinggu(minggu);

  // Alasan "Perlu perhatian", urut dari yang paling penting.
  const perhatian: string[] = [];
  const tinggi = d.catatan.slice(0, 5).filter((c) => c.cemas >= 8);
  if (tinggi.length >= 3) {
    const nilai = tinggi.map((c) => c.cemas);
    const [min, max] = [Math.min(...nilai), Math.max(...nilai)];
    perhatian.push(`Cemas ${min === max ? min : `${min}–${max}`} pada ${tinggi.length} catatan terakhir`);
  }
  if (hariTanpaAktivitas == null) {
    if (selisihHari(mulai, hari) >= 2) perhatian.push("Belum ada aktivitas sama sekali");
  } else if (hariTanpaAktivitas >= BATAS_TIDAK_AKTIF) {
    perhatian.push(`Tidak ada aktivitas ${hariTanpaAktivitas} hari`);
  }
  if (hariDalamMinggu >= 3 && cm.length === 0) perhatian.push("Belum isi catatan harian minggu ini");

  return {
    ...d,
    minggu,
    hariDalamMinggu,
    sesiSelesai: d.sesi.filter((s) => s.selesai).length,
    sesiTerbaruDitonton: statusSesi(sesiBerlaku.no, mulai, hari, d.sesi) === "selesai",
    modulTercapai: modulTercapai(d.penerapan, minggu),
    catatanMinggu: cm.length,
    cemasMinggu,
    aktivitasTerakhir,
    hariTanpaAktivitas,
    perhatian,
    tidakAktif: hariTanpaAktivitas == null || hariTanpaAktivitas >= BATAS_TIDAK_AKTIF,
  };
}

/** Semua responden yang sudah diringkas, urut dari aktivitas terbaru. */
export async function getRingkasan() {
  const [{ hari }, semua] = await Promise.all([getAdmin(), getSemuaResponden()]);
  const daftar = semua.map((d) => ringkas(d, hari));
  const waktu = (r: Ringkasan) => (r.aktivitasTerakhir ? Date.parse(r.aktivitasTerakhir) : 0);
  daftar.sort((a, b) => waktu(b) - waktu(a));
  return { hari, daftar };
}

/* ---------- Format ---------- */

const jamWib = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
});

/** "Hari ini · 16.05", "Kemarin · 19.40", "6 hari lalu", atau null bila belum pernah. */
export function formatAktivitas(iso: string | null, hari: string) {
  if (!iso) return null;
  const lalu = selisihHari(hariIni(new Date(iso)), hari);
  if (lalu <= 0) return `Hari ini · ${jamWib.format(new Date(iso))}`;
  if (lalu === 1) return `Kemarin · ${jamWib.format(new Date(iso))}`;
  return `${lalu} hari lalu`;
}

/** "0812 3456 7890" */
export function formatWa(wa: string | null) {
  if (!wa) return "—";
  const lokal = wa.replace(/^\+?62/, "0");
  return lokal.replace(/^(\d{4})(\d{4})(\d+)$/, "$1 $2 $3");
}

/** Tautan wa.me (format internasional tanpa +). */
export function tautanWa(wa: string | null) {
  if (!wa) return null;
  return `https://wa.me/${wa.replace(/^\+/, "").replace(/^0/, "62")}`;
}
