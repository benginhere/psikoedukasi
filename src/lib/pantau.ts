import type { Catatan, Tontonan } from "@/lib/pasien";
import { jadwalTonton, tambahHari, targetMinggu, TARGET_TONTON } from "@/lib/program";

/* Perhitungan pemantauan yang dipakai halaman pasien dan dashboard admin. */

export const MINGGU_KE = [1, 2, 3, 4] as const;

/** Rentang tanggal minggu program ke-w (YYYY-MM-DD, inklusif). */
export function rentang(mulai: string, w: number) {
  const awal = tambahHari(mulai, (w - 1) * 7);
  return { awal, akhir: tambahHari(awal, 6) };
}

export function catatanMinggu(catatan: Catatan[], mulai: string, w: number) {
  const { awal, akhir } = rentang(mulai, w);
  return catatan.filter((c) => c.tanggal >= awal && c.tanggal <= akhir);
}

export function rataCemas(catatan: Catatan[], mulai: string, w: number) {
  const isi = catatanMinggu(catatan, mulai, w);
  if (!isi.length) return null;
  return isi.reduce((n, c) => n + c.cemas, 0) / isi.length;
}

/* ---------- Menonton video ---------- */

/** Tanggal (unik) video ditonton sampai selesai dalam minggu ke-w. */
export function tanggalDitonton(tontonan: Tontonan[], mulai: string, w: number) {
  const { awal, akhir } = rentang(mulai, w);
  return [...new Set(tontonan.filter((t) => t.selesai && t.tanggal >= awal && t.tanggal <= akhir).map((t) => t.tanggal))];
}

/** Berapa kali video ditonton di minggu ke-w (maksimal 1 per hari). */
export function tontonMinggu(tontonan: Tontonan[], mulai: string, w: number) {
  return tanggalDitonton(tontonan, mulai, w).length;
}

/** Total kali ditonton selama 4 minggu, tiap minggu dibatasi targetnya. */
export function totalTonton(tontonan: Tontonan[], mulai: string) {
  return TARGET_TONTON.reduce((n, t, i) => n + Math.min(t, tontonMinggu(tontonan, mulai, i + 1)), 0);
}

export type HariTonton = {
  tanggal: string;
  minggu: number;
  /** ditonton = sudah menonton; rencana = saran hari menonton; terlewat = saran yang sudah lewat. */
  status: "ditonton" | "rencana" | "terlewat";
};

/** Hari-hari menonton untuk kalender: yang sudah ditonton, lalu saran hari untuk sisa target. */
export function kalenderTonton(tontonan: Tontonan[], mulai: string, hari: string): HariTonton[] {
  const jadwal = jadwalTonton(mulai);
  return TARGET_TONTON.flatMap((target, i) => {
    const minggu = i + 1;
    const sudah = tanggalDitonton(tontonan, mulai, minggu);
    const sisa = Math.max(0, target - sudah.length);
    const calon = jadwal.filter((j) => j.minggu === minggu && !sudah.includes(j.tanggal)).map((j) => j.tanggal);
    const nanti = calon.filter((t) => t >= hari).slice(0, sisa);
    const lewat = calon.filter((t) => t < hari).slice(0, sisa - nanti.length);
    return [
      ...sudah.map((tanggal) => ({ tanggal, minggu, status: "ditonton" as const })),
      ...lewat.map((tanggal) => ({ tanggal, minggu, status: "terlewat" as const })),
      ...nanti.map((tanggal) => ({ tanggal, minggu, status: "rencana" as const })),
    ];
  }).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

/** Ringkasan menonton minggu berjalan, untuk Beranda dan halaman lain. */
export function statusTonton(tontonan: Tontonan[], mulai: string, hari: string, minggu: number) {
  const target = targetMinggu(minggu);
  const kali = tontonMinggu(tontonan, mulai, minggu);
  const hariIniDitonton = tontonan.some((t) => t.tanggal === hari && t.selesai);
  const rencana = kalenderTonton(tontonan, mulai, hari).filter((h) => h.status === "rencana");
  const berikutnya = rencana[0]?.tanggal ?? null;
  const selesaiProgram = hari > tambahHari(mulai, 27);
  const tercapai = kali >= target;
  // Hari ini sebaiknya menonton: memang jadwalnya, atau target minggu ini belum tercapai
  // dan tidak ada lagi saran hari tersisa di minggu ini (perlu mengejar).
  const tontonHariIni =
    !selesaiProgram &&
    !hariIniDitonton &&
    !tercapai &&
    (berikutnya === hari || !rencana.some((h) => h.minggu === minggu));
  return { target, kali, tercapai, hariIniDitonton, berikutnya, selesaiProgram, tontonHariIni };
}
