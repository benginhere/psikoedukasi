import type { Catatan } from "@/lib/pasien";
import { tambahHari } from "@/lib/program";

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

/** Jumlah kunjungan: rangkaian halaman dengan jeda < 30 menit dihitung satu kali. Urutkan dari terlama. */
export function hitungKunjungan(rows: { mulai: string; durasi_detik: number }[]) {
  let kunjungan = 0;
  let akhirSebelum = -Infinity;
  for (const r of rows) {
    const t = Date.parse(r.mulai);
    if (t - akhirSebelum > 30 * 60_000) kunjungan++;
    akhirSebelum = Math.max(akhirSebelum, t + r.durasi_detik * 1000);
  }
  return kunjungan;
}
