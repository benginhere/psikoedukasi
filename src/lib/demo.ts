import "server-only";
import { hariIni, tambahHari } from "@/lib/program";
import type { Catatan, Penerapan, Profil, SesiVideo } from "@/lib/pasien";

/*
 * Data contoh untuk melihat tampilan area pasien TANPA Supabase.
 * Hanya aktif saat `npm run dev` dan .env.local berisi PSIKO_DEMO=1.
 * Tidak pernah aktif di Vercel (production).
 */
export function demoAktif() {
  return process.env.NODE_ENV === "development" && process.env.PSIKO_DEMO === "1";
}

const hari = () => hariIni();
const mulai = () => tambahHari(hari(), -8); // minggu ke-2

export function demoProfil(): Profil {
  return {
    id: "00000000-0000-0000-0000-000000000000",
    nama: "Sari Rahayu",
    kode_pasien: "R-07",
    whatsapp: "081234567890",
    tanggal_lahir: "1978-05-14",
    role: "pasien",
    mulai_program: mulai(),
  };
}

export function demoSesiVideo(): SesiVideo[] {
  return [
    { sesi: 1, posisi_detik: 300, ditonton_detik: 300, selesai: true, diperbarui: new Date().toISOString() },
  ];
}

export function demoPenerapan(): Penerapan[] {
  const rows: Penerapan[] = [];
  let id = 1;
  const add = (modul: number, minggu: number, n: number) => {
    for (let i = 0; i < n; i++) rows.push({ id: id++, modul, minggu, dilakukan: new Date().toISOString() });
  };
  add(1, 1, 3); add(2, 1, 4); add(3, 1, 1); add(4, 1, 1);
  add(1, 2, 2); add(2, 2, 5);
  return rows;
}

export function demoCatatan(): Catatan[] {
  const isi: [number, number, number, string[], string | null][] = [
    // [hari lalu, perasaan, cemas, keluhan, catatan]
    [1, 2, 7, ["Cemas / khawatir", "Sulit tidur"], null],
    [2, 4, 4, ["Mudah lelah"], null],
    [3, 3, 5, ["Takut efek samping"], null],
    [5, 3, 6, ["Cemas / khawatir", "Sedih"], null],
    [6, 4, 4, [], null],
    [8, 2, 7, ["Sulit tidur"], null],
    [9, 2, 7, ["Cemas / khawatir"], null],
    [10, 3, 6, [], null],
    [11, 2, 7, ["Takut efek samping"], null],
    [12, 3, 6, [], null],
  ];
  return isi.map(([lalu, perasaan, cemas, keluhan, catatan], i) => ({
    id: i + 1,
    tanggal: tambahHari(hari(), -lalu),
    perasaan,
    cemas,
    keluhan,
    catatan,
  }));
}
