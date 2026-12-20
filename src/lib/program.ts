/* Isi program dan perhitungan tanggal. Dipakai di server dan browser. */

export type Tone = "rose" | "teal" | "amber" | "violet";

export const TONE = {
  rose: { soft: "bg-rose-50", softAlt: "bg-rose-100", text: "text-rose-600", solid: "bg-rose-600" },
  teal: { soft: "bg-teal-100", softAlt: "bg-teal-100", text: "text-teal-600", solid: "bg-teal-600" },
  amber: { soft: "bg-amber-100", softAlt: "bg-amber-100", text: "text-amber-600", solid: "bg-amber-600" },
  violet: { soft: "bg-violet-100", softAlt: "bg-violet-100", text: "text-violet-600", solid: "bg-violet-600" },
} as const;

/** Panjang video (detik) dan titik mulai tiap modul, sesuai video final (public/media/psikoedukasi.mp4).
    Modul 1 dimulai dari 0 agar pembuka ikut terputar; judul Modul 1 muncul di 0:23. */
export const VIDEO_DURASI = 300;

export const MODUL = [
  {
    no: 1,
    judul: "Edukasi Medis",
    icon: "heart-pulse",
    tone: "rose",
    mulai: 0,
    ringkas:
      "Karakteristik penyakit, tujuan operasi, kemoterapi, radioterapi, dan cara menghadapi efek samping.",
    tugas: "Catat efek samping & cara mengatasinya",
    tugasSingkat: "Catat efek samping",
    target: 3,
  },
  {
    no: 2,
    judul: "Mindful Breathing",
    icon: "wind",
    tone: "teal",
    mulai: 87,
    ringkas:
      "Latihan napas dalam untuk meredakan ketegangan fisik dan denyut jantung saat cemas.",
    tugas: "Latihan napas 3–5 kali seminggu",
    tugasSingkat: "Latihan napas 3–5×",
    target: 5,
  },
  {
    no: 3,
    judul: "Pemecahan Masalah",
    icon: "lightbulb",
    tone: "amber",
    mulai: 172,
    ringkas:
      "Mengubah pikiran negatif otomatis menjadi penilaian yang lebih rasional dan adaptif.",
    tugas: "Ubah 1 pikiran negatif tiap minggu",
    tugasSingkat: "Ubah 1 pikiran negatif",
    target: 1,
  },
  {
    no: 4,
    judul: "Dukungan Keluarga",
    icon: "users",
    tone: "violet",
    mulai: 241,
    ringkas: "Komunikasi asertif dan terbuka dengan keluarga serta caregiver.",
    tugas: "1 obrolan terbuka dengan keluarga",
    tugasSingkat: "Obrolan dengan keluarga",
    target: 1,
  },
] as const satisfies readonly {
  no: number;
  judul: string;
  icon: string;
  tone: Tone;
  mulai: number;
  ringkas: string;
  tugas: string;
  tugasSingkat: string;
  target: number;
}[];

/** Target menonton satu paket video (4 modul) per minggu program. Total 10 kali dalam 4 minggu. */
export const TARGET_TONTON = [3, 2, 2, 3] as const;
export const TOTAL_TONTON = TARGET_TONTON.reduce<number>((n, t) => n + t, 0);
/** Video dihitung "ditonton" bila >= 90% durasinya diputar dalam satu hari. Maksimal 1 kali per hari. */
export const BATAS_DITONTON = 0.9;

/** Saran hari menonton dalam satu minggu (0 = hari pertama minggu itu).
    Contoh daftar hari Senin: 3 kali = Senin, Rabu, Sabtu; 2 kali = Senin, Kamis. */
const POLA_HARI: Record<number, readonly number[]> = { 2: [0, 3], 3: [0, 2, 5] };

export function targetMinggu(w: number) {
  return TARGET_TONTON[Math.min(4, Math.max(1, w)) - 1];
}

/** Jadwal saran menonton selama program: 10 tanggal. */
export function jadwalTonton(mulai: string) {
  return TARGET_TONTON.flatMap((t, i) =>
    POLA_HARI[t].map((h) => ({ minggu: i + 1, tanggal: tambahHari(mulai, i * 7 + h) })),
  );
}

export const MINGGU = TARGET_TONTON.map((t, i) => ({
  no: i + 1,
  judul: `Tonton video ${t} kali`,
  tone: (["teal", "rose", "amber", "violet"] as const)[i] as Tone,
}));

export const PERASAAN = ["Sangat berat", "Berat", "Biasa", "Baik", "Sangat baik"] as const;

export const KELUHAN = [
  "Sulit tidur",
  "Cemas / khawatir",
  "Takut efek samping",
  "Mudah marah",
  "Sedih",
  "Mudah lelah",
  "Sulit konsentrasi",
  "Merasa sendiri",
  "Nafsu makan menurun",
] as const;

/* ---------- Tanggal (zona waktu WIB) ---------- */

const TZ = "Asia/Jakarta";

/** Tanggal hari ini di WIB, format YYYY-MM-DD. */
export function hariIni(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

/** Tambah n hari ke tanggal YYYY-MM-DD. */
export function tambahHari(tanggal: string, n: number) {
  const d = new Date(tanggal + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function selisihHari(dari: string, ke: string) {
  return Math.round(
    (Date.parse(ke + "T00:00:00Z") - Date.parse(dari + "T00:00:00Z")) / 86_400_000,
  );
}

/** Minggu program ke-berapa (1–4). Di luar rentang dibatasi ke 1 atau 4. */
export function mingguKe(mulai: string, hari = hariIni()) {
  return Math.min(4, Math.max(1, Math.floor(selisihHari(mulai, hari) / 7) + 1));
}

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", ...opts });

/** "Senin, 13 Oktober" */
export function formatHariTanggal(tanggal: string) {
  return fmt({ weekday: "long", day: "numeric", month: "long" }).format(
    new Date(tanggal + "T00:00:00Z"),
  );
}

/** "13 Oktober" */
export function formatTanggal(tanggal: string) {
  return fmt({ day: "numeric", month: "long" }).format(new Date(tanggal + "T00:00:00Z"));
}

/** "13 Okt" */
export function formatTanggalPendek(tanggal: string) {
  return fmt({ day: "numeric", month: "short" }).format(new Date(tanggal + "T00:00:00Z"));
}

/** "Sen" */
export function formatHariPendek(tanggal: string) {
  return fmt({ weekday: "short" }).format(new Date(tanggal + "T00:00:00Z"));
}

/** Waktu WIB "Sen, 13 Okt · 16.05" dari timestamp ISO. */
export function formatWaktu(iso: string) {
  const d = new Date(iso);
  const tgl = new Intl.DateTimeFormat("id-ID", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
  const jam = new Intl.DateTimeFormat("id-ID", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
  return `${tgl} · ${jam}`;
}

export function salam(now = new Date()) {
  const jam = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hour12: false }).format(now),
  );
  if (jam < 11) return "Selamat pagi";
  if (jam < 15) return "Selamat siang";
  if (jam < 18) return "Selamat sore";
  return "Selamat malam";
}

/** "02:10" */
export function formatDetik(detik: number) {
  const m = Math.floor(detik / 60);
  const s = Math.floor(detik % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Nama panggilan: "Ibu Sari" dari "Sari Rahayu". */
export function panggilan(nama: string) {
  return `Ibu ${nama.trim().split(/\s+/)[0] ?? ""}`.trim();
}

/** Warna untuk perasaan 1–5: berat = rose, biasa = amber, baik = teal. */
export function tonePerasaan(perasaan: number): Tone {
  if (perasaan <= 2) return "rose";
  if (perasaan === 3) return "amber";
  return "teal";
}

/** Warna untuk skor cemas 0–10: ≤4 teal, 5–6 amber, ≥7 rose. */
export function toneCemas(cemas: number): Tone {
  if (cemas <= 4) return "teal";
  if (cemas <= 6) return "amber";
  return "rose";
}

/** Angka desimal gaya Indonesia: 4,9 */
export function formatDesimal(n: number, digit = 1) {
  return n.toLocaleString("id-ID", { minimumFractionDigits: digit, maximumFractionDigits: digit });
}
