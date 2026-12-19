import "server-only";
import { hariIni, tambahHari } from "@/lib/program";
import type { Catatan, Log, Penerapan, Profil, SesiVideo } from "@/lib/pasien";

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
    { sesi: 1, posisi_detik: 420, ditonton_detik: 420, selesai: true, diperbarui: new Date().toISOString() },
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

export function demoLog(): Log[] {
  const rows: [number, string, string, number, string][] = [
    [0, "/pemantauan", "Membuka dashboard pemantauan", 180, "Ponsel"],
    [1, "/modul", "Membuka halaman Modul Saya", 300, "Ponsel"],
    [2, "/catatan", "Mengisi catatan keluhan harian", 120, "Ponsel"],
    [4, "/video", "Menonton ulang bagian Modul 2", 240, "Tablet"],
    [6, "/video", "Menonton video lengkap · Sesi 1", 420, "Ponsel"],
  ];
  return rows.map(([lalu, halaman, aktivitas, durasi, perangkat], i) => ({
    id: i + 1,
    halaman,
    aktivitas,
    perangkat,
    mulai: new Date(Date.now() - lalu * 86_400_000 - 3 * 3_600_000).toISOString(),
    durasi_detik: durasi,
  }));
}
