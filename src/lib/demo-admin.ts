import "server-only";
import type { AksesHarian, DataResponden } from "@/lib/admin";
import * as demo from "@/lib/demo";
import type { Catatan, Log, Penerapan, Profil, SesiVideo } from "@/lib/pasien";
import { hariIni, KELUHAN, MODUL, mingguKe, tambahHari } from "@/lib/program";

/*
 * Data contoh dashboard admin (30 responden fiktif). Hanya dipakai saat mode contoh aktif
 * (PSIKO_DEMO=1 dan `npm run dev`). Angkanya acak tetapi selalu sama setiap kali dimuat.
 */

export function demoAdmin(): Profil {
  return {
    id: "00000000-0000-0000-0000-0000000000ad",
    nama: "Alya",
    kode_pasien: "ADM-01",
    whatsapp: "081300001111",
    tanggal_lahir: null,
    role: "admin",
    mulai_program: hariIni(),
  };
}

type Pola = "rajin" | "sedang" | "jarang" | "cemas" | "menghilang" | "tanpa-catatan" | "belum-aktif";

// [nama, kode, WhatsApp, mulai (hari lalu), pola]
const DAFTAR: [string, string, string, number, Pola][] = [
  ["Dewi Lestari", "R-12", "081322114512", 9, "cemas"],
  ["Sari Rahayu", "R-07", "081234567890", 8, "sedang"],
  ["Nur Hidayah", "R-02", "081290871102", 10, "rajin"],
  ["Rina Wulandari", "R-21", "085744102221", 10, "tanpa-catatan"],
  ["Lina Marlina", "R-15", "087812033315", 9, "sedang"],
  ["Ratna Sari", "R-09", "081277889909", 16, "rajin"],
  ["Yuni Astuti", "R-18", "085644332218", 4, "sedang"],
  ["Endang Purwanti", "R-11", "081366771111", 17, "rajin"],
  ["Siti Aminah", "R-04", "082155667704", 11, "menghilang"],
  ["Wahyuni", "R-27", "082290123427", 3, "belum-aktif"],
  ["Sri Mulyani", "R-01", "081211110001", 12, "rajin"],
  ["Tri Handayani", "R-03", "081211110003", 8, "sedang"],
  ["Eka Prasetyani", "R-05", "081211110005", 13, "rajin"],
  ["Murniati", "R-06", "081211110006", 9, "jarang"],
  ["Dwi Kurniasih", "R-08", "081211110008", 10, "sedang"],
  ["Suparmi", "R-10", "081211110010", 7, "rajin"],
  ["Rukmini", "R-13", "081211110013", 11, "sedang"],
  ["Ani Setyawati", "R-14", "081211110014", 8, "rajin"],
  ["Painem", "R-16", "081211110016", 12, "jarang"],
  ["Sumarni", "R-17", "081211110017", 9, "sedang"],
  ["Tutik Haryani", "R-19", "081211110019", 10, "rajin"],
  ["Ngatini", "R-20", "081211110020", 13, "sedang"],
  ["Retno Wulan", "R-22", "081211110022", 8, "rajin"],
  ["Sulastri", "R-23", "081211110023", 9, "sedang"],
  ["Indah Permatasari", "R-24", "081211110024", 11, "rajin"],
  ["Kartini", "R-25", "081211110025", 12, "jarang"],
  ["Warsini", "R-26", "081211110026", 7, "sedang"],
  ["Fitri Anggraeni", "R-28", "081211110028", 10, "rajin"],
  ["Lestari Ningsih", "R-29", "081211110029", 8, "sedang"],
  ["Jumiyem", "R-30", "081211110030", 9, "rajin"],
];

const PELUANG: Record<Pola, { akses: number; catatan: number; modul: number; cemas: number }> = {
  rajin: { akses: 0.85, catatan: 0.9, modul: 1.1, cemas: 4 },
  sedang: { akses: 0.6, catatan: 0.7, modul: 0.75, cemas: 5 },
  jarang: { akses: 0.35, catatan: 0.4, modul: 0.4, cemas: 6 },
  cemas: { akses: 0.8, catatan: 1, modul: 0.4, cemas: 7 },
  menghilang: { akses: 0.5, catatan: 0.3, modul: 0.2, cemas: 6 },
  "tanpa-catatan": { akses: 0.6, catatan: 0.6, modul: 0.4, cemas: 6 },
  "belum-aktif": { akses: 0, catatan: 0, modul: 0, cemas: 5 },
};

const CERITA = [
  "Semalam sulit tidur memikirkan jadwal kemoterapi minggu depan.",
  "Sudah cerita ke anak, rasanya lebih lega.",
  "Latihan napas membantu sebelum tidur.",
  "Agak mual setelah kontrol, tapi sudah membaik.",
];

const HALAMAN: [string, string][] = [
  ["/beranda", "Membuka beranda"],
  ["/pemantauan", "Membuka dashboard pemantauan"],
  ["/modul", "Membuka halaman Modul Saya"],
  ["/catatan", "Mengisi catatan keluhan harian"],
  ["/video", "Menonton ulang bagian Modul 2"],
  ["/jadwal", "Melihat jadwal sesi"],
];

/** Pembangkit acak sederhana dengan benih tetap (mulberry32). */
function acak(benih: number) {
  let a = benih;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const idKe = (i: number) => `00000000-0000-0000-0000-${String(i + 1).padStart(12, "0")}`;

/** ISO untuk tanggal WIB + jam:menit. */
const pukul = (tanggal: string, jam: number, menit: number) =>
  `${tanggal}T${String(jam).padStart(2, "0")}:${String(menit).padStart(2, "0")}:00+07:00`;

type Lengkap = DataResponden & { log: Log[] };

function buat(i: number, hari: string): Lengkap {
  const [nama, kode, whatsapp, lalu, pola] = DAFTAR[i];
  const rnd = acak(i * 7919 + 17);
  const p = PELUANG[pola];
  const mulai = tambahHari(hari, -lalu);
  const profil: Profil = {
    id: idKe(i),
    nama,
    kode_pasien: kode,
    whatsapp,
    tanggal_lahir: `19${60 + Math.floor(rnd() * 20)}-0${1 + Math.floor(rnd() * 9)}-1${Math.floor(rnd() * 9)}`,
    role: "pasien",
    mulai_program: mulai,
  };
  const minggu = mingguKe(mulai, hari);

  // Akses & log per hari.
  const log: Log[] = [];
  for (let d = 0; d <= lalu; d++) {
    const tanggal = tambahHari(mulai, d);
    const menghilang = pola === "menghilang" && d > lalu - 6;
    if (menghilang || rnd() > p.akses) continue;
    const kali = 1 + Math.floor(rnd() * 3);
    let jam = 7 + Math.floor(rnd() * 12);
    for (let k = 0; k < kali; k++) {
      const [halaman, aktivitas] = d === 0 && k === 0 ? ["/video", "Menonton video lengkap · Sesi 1"] : HALAMAN[Math.floor(rnd() * HALAMAN.length)];
      const mulaiLog = pukul(tanggal, Math.min(22, jam), Math.floor(rnd() * 60));
      if (Date.parse(mulaiLog) > Date.now()) continue;
      log.push({
        id: i * 1000 + log.length + 1,
        halaman,
        aktivitas,
        perangkat: rnd() < 0.85 ? "Ponsel" : "Tablet",
        mulai: mulaiLog,
        durasi_detik: 60 + Math.floor(rnd() * 480),
      });
      jam += 1 + Math.floor(rnd() * 3);
    }
  }
  log.sort((a, b) => b.mulai.localeCompare(a.mulai));

  // Catatan harian.
  const catatan: Catatan[] = [];
  const awalMingguIni = tambahHari(mulai, (minggu - 1) * 7);
  for (let d = lalu; d >= 0; d--) {
    const tanggal = tambahHari(mulai, d);
    if (pola === "tanpa-catatan" && tanggal >= awalMingguIni) continue;
    if (rnd() > p.catatan) continue;
    const turun = Math.floor(d / 7) * 0.7; // cemas pelan-pelan turun tiap minggu
    let cemas = Math.round(p.cemas - turun + (rnd() * 3 - 1.5));
    if (pola === "cemas" && d > lalu - 4) cemas = 8 + Math.floor(rnd() * 2);
    cemas = Math.max(1, Math.min(10, cemas));
    const perasaan = cemas >= 8 ? 2 : cemas >= 6 ? 3 : cemas >= 4 ? 3 + Math.round(rnd()) : 4 + Math.round(rnd());
    const keluhan = KELUHAN.filter(() => rnd() < 0.18).slice(0, 3);
    catatan.push({
      id: i * 1000 + catatan.length + 1,
      tanggal,
      perasaan: Math.min(5, perasaan),
      cemas,
      keluhan: [...keluhan],
      catatan: rnd() < 0.2 ? CERITA[Math.floor(rnd() * CERITA.length)] : null,
    });
  }

  // Sesi video.
  const sesi: SesiVideo[] = [];
  const diperbarui = pukul(mulai, 19, 20);
  if (pola !== "belum-aktif" && rnd() < (pola === "jarang" || pola === "menghilang" ? 0.5 : 0.97))
    sesi.push({ sesi: 1, posisi_detik: 420, ditonton_detik: 420, selesai: true, diperbarui });
  if (lalu >= 14 && sesi.length && rnd() < 0.8)
    sesi.push({ sesi: 2, posisi_detik: 420, ditonton_detik: 400, selesai: true, diperbarui });

  // Penerapan modul per minggu (minggu berjalan sebanding dengan hari yang sudah lewat).
  const penerapan: Penerapan[] = [];
  for (let w = 1; w <= minggu; w++) {
    const bagian = w < minggu ? 1 : Math.min(1, (lalu - (w - 1) * 7 + 1) / 7);
    for (const m of MODUL) {
      const n = Math.round(m.target * p.modul * bagian * (0.6 + rnd() * 0.6));
      for (let k = 0; k < Math.min(n, m.target + 1); k++)
        penerapan.push({ id: penerapan.length + 1, modul: m.no, minggu: w, dilakukan: diperbarui });
    }
  }

  return { profil, sesi, penerapan, catatan, akses: aksesDari(log), log };
}

function aksesDari(log: Log[]): AksesHarian[] {
  const m = new Map<string, AksesHarian>();
  for (const l of log) {
    const t = hariIni(new Date(l.mulai));
    const a = m.get(t) ?? { tanggal: t, jumlah: 0, durasi_detik: 0, terakhir: l.mulai };
    a.jumlah++;
    a.durasi_detik += l.durasi_detik;
    if (l.mulai > a.terakhir) a.terakhir = l.mulai;
    m.set(t, a);
  }
  return [...m.values()].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

/** Sari Rahayu memakai data yang sama dengan mode contoh area pasien. */
function sari(): Lengkap {
  const log = demo.demoLog();
  return {
    profil: demo.demoProfil(),
    sesi: demo.demoSesiVideo(),
    penerapan: demo.demoPenerapan(),
    catatan: demo.demoCatatan(),
    akses: aksesDari(log),
    log,
  };
}

function semua(): Lengkap[] {
  const hari = hariIni();
  return DAFTAR.map((d, i) => (d[1] === "R-07" ? sari() : buat(i, hari)));
}

export function demoSemuaResponden(): DataResponden[] {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  return semua().map(({ log, ...d }) => d);
}

export function demoLogResponden(userId: string): Log[] {
  return semua().find((d) => d.profil.id === userId)?.log ?? [];
}
