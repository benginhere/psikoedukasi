/* Isi teks pendamping video: poin penting, teks layar (subtitle simulasi), dan tips per modul.
   Urutan array mengikuti MODUL (indeks 0 = Modul 1). */

export const POIN: readonly (readonly [string, string, string])[] = [
  [
    "Operasi, kemoterapi, dan radioterapi masing-masing punya tujuan. Tanyakan kepada dokter tujuan pengobatan yang sedang Anda jalani.",
    "Efek samping bisa dikenali dan sebagian dapat dikurangi. Catat yang Anda rasakan agar mudah diceritakan saat kontrol.",
    "Bila keluhan terasa berat atau membuat khawatir, segera hubungi petugas Puskesmas atau dokter Anda.",
  ],
  [
    "Saat cemas, napas menjadi pendek dan jantung berdebar. Napas dalam yang lambat membantu tubuh kembali tenang.",
    "Pola sederhana: tarik 4 detik, tahan 4 detik, hembuskan perlahan 6 detik. Ulangi 4–5 kali.",
    "Lakukan kapan saja: sebelum kemoterapi, saat menunggu hasil pemeriksaan, atau menjelang tidur.",
  ],
  [
    "Pikiran negatif bisa muncul otomatis, misalnya “pengobatan ini pasti gagal”. Menyadarinya adalah langkah pertama.",
    "Tanyakan pada diri sendiri: apa buktinya? Adakah cara pandang lain yang lebih seimbang?",
    "Tuliskan satu pikiran negatif beserta versi barunya yang lebih rasional di Catatan Harian setiap minggu.",
  ],
  [
    "Keluarga sering ingin membantu tetapi belum tahu caranya. Sampaikan kebutuhan Anda dengan jelas.",
    "Ungkapkan perasaan dengan jujur dan tenang tanpa menyalahkan, misalnya “Saya sedang lelah, bisakah dibantu…”.",
    "Luangkan waktu untuk satu obrolan terbuka dengan keluarga atau caregiver minggu ini.",
  ],
];

/** Teks layar saat video asli belum tersedia (pengganti subtitle). */
export const TEKS_LAYAR: readonly (readonly string[])[] = [
  [
    "Kita mulai dengan mengenal kanker payudara dan pengobatannya.",
    "Operasi, kemoterapi, dan radioterapi punya tujuan masing-masing.",
    "Efek samping bisa dikenali dan dibicarakan dengan tenaga kesehatan.",
  ],
  [], // Modul 2 mengikuti fase napas, lihat NAPAS.
  [
    "Pikiran negatif sering muncul otomatis, tanpa kita sadari.",
    "Coba tanyakan: apa bukti yang mendukung, dan apa yang tidak?",
    "Ganti dengan pikiran yang lebih seimbang dan membantu.",
  ],
  [
    "Keluarga dan caregiver bisa menjadi sumber kekuatan.",
    "Sampaikan perasaan dan kebutuhan Anda dengan jujur dan tenang.",
    "Mulailah dari satu obrolan kecil yang terbuka.",
  ],
];

/** Label tengah ilustrasi untuk modul selain Modul 2. */
export const LABEL_LAYAR = [
  ["Kenali", "pengobatan"],
  ["Tarik", "4 detik"],
  ["Pikiran", "seimbang"],
  ["Saling", "mendukung"],
] as const;

/** Siklus napas Modul 2: tarik 4 detik, tahan 4 detik, hembuskan 6 detik. */
export const NAPAS = [
  { lama: 4, label: "Tarik", teks: "“Tarik napas perlahan lewat hidung… rasakan perut mengembang.”" },
  { lama: 4, label: "Tahan", teks: "“Tahan sebentar… biarkan bahu tetap rileks.”" },
  { lama: 6, label: "Hembuskan", teks: "“Hembuskan perlahan lewat mulut… rasakan tubuh lebih tenang.”" },
] as const;

/** Titik interaktif di linimasa (detik). */
export const TITIK_INTERAKTIF = [130, 252] as const;

export const TIPS: readonly { overline: string; teks: string; link?: { href: string; label: string } }[] = [
  {
    overline: "Tips · Modul 1",
    teks: "Sebelum kontrol, tuliskan efek samping yang Anda rasakan dan pertanyaan untuk dokter.",
    link: { href: "/catatan", label: "Buka Catatan Harian" },
  },
  { overline: "", teks: "" }, // Modul 2 memakai pertanyaan interaktif.
  {
    overline: "Titik interaktif · 04:12",
    teks: "Coba sekarang: pikirkan satu kekhawatiran minggu ini, lalu cari satu sudut pandang yang lebih seimbang.",
    link: { href: "/catatan", label: "Tulis di Catatan Harian" },
  },
  {
    overline: "Tips · Modul 4",
    teks: "Ajak satu anggota keluarga menonton bagian ini bersama Anda, lalu bicarakan apa yang paling Anda butuhkan.",
  },
];
