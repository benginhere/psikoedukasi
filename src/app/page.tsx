import Link from "next/link";
import { ButtonLink, Icon, Logo, ModuleCard, type ModuleTone } from "@/components/ui";

/* Halaman 01 · Landing Page (Publik), Figma node 4:6 */

const container = "mx-auto w-full max-w-[1200px] px-6 xl:px-0";

const menu = [
  { label: "Beranda", href: "#" },
  { label: "Modul", href: "#modul" },
  { label: "Jadwal Program", href: "#jadwal" },
  { label: "Pemantauan", href: "#pemantauan" },
  { label: "Tentang Penelitian", href: "#tentang" },
];

const stats = [
  { angka: "1", ket: ["Video 2D berisi", "4 modul"] },
  { angka: "5–8", ket: ["Menit durasi", "total video"] },
  { angka: "2–3×", ket: ["Sesi selama", "program"] },
  { angka: "4", ket: ["Minggu", "pendampingan"] },
];

const modules: {
  icon: string;
  tone: ModuleTone;
  nomor: string;
  judul: string;
  deskripsi: string;
  meta: string;
}[] = [
  {
    icon: "/landing/mod-heart.svg",
    tone: "rose",
    nomor: "Modul 01",
    judul: "Edukasi Medis",
    deskripsi:
      "Mengenal karakteristik kanker payudara serta tujuan operasi, kemoterapi, dan radioterapi — termasuk cara menghadapi efek sampingnya.",
    meta: "Bagian 1 · mulai 00:00",
  },
  {
    icon: "/landing/mod-wind.svg",
    tone: "teal",
    nomor: "Modul 02",
    judul: "Mindful Breathing",
    deskripsi:
      "Panduan audio-visual latihan napas dalam untuk meredakan ketegangan fisik dan denyut jantung saat rasa cemas datang.",
    meta: "Bagian 2 · mulai 01:45",
  },
  {
    icon: "/landing/mod-lightbulb.svg",
    tone: "amber",
    nomor: "Modul 03",
    judul: "Pemecahan Masalah",
    deskripsi:
      "Mengenali pikiran negatif otomatis, mengubahnya menjadi penilaian yang lebih rasional, dan beralih dari menghindar ke bertindak.",
    meta: "Bagian 3 · mulai 03:30",
  },
  {
    icon: "/landing/mod-users.svg",
    tone: "violet",
    nomor: "Modul 04",
    judul: "Dukungan Keluarga",
    deskripsi:
      "Berkomunikasi asertif dengan keluarga dan caregiver: mengungkapkan perasaan, kecemasan, serta kebutuhan tanpa merasa membebani.",
    meta: "Bagian 4 · mulai 05:15",
  },
];

const steps = [
  {
    no: "1",
    dot: "bg-rose-600",
    minggu: "Minggu 1",
    mingguClass: "text-rose-600",
    judul: "Sesi 1 · Tonton Video",
    isi: "Tonton video psikoedukasi (4 modul) sampai selesai, lalu mulai latihan napas harian.",
    tag: "Sesi video",
    tagClass: "bg-rose-50 text-rose-600",
  },
  {
    no: "2",
    dot: "bg-rose-600",
    minggu: "Minggu 2",
    mingguClass: "text-teal-600",
    judul: "Penerapan & Pemantauan",
    isi: "Terapkan isi tiap modul dalam keseharian dan isi catatan keluhan harian.",
    tag: "Pemantauan",
    tagClass: "bg-teal-100 text-teal-600",
  },
  {
    no: "3",
    dot: "bg-rose-600",
    minggu: "Minggu 3",
    mingguClass: "text-rose-600",
    judul: "Sesi 2 · Tonton Ulang Video",
    isi: "Tonton ulang video untuk memperkuat pemahaman, idealnya bersama keluarga.",
    tag: "Sesi video",
    tagClass: "bg-rose-50 text-rose-600",
  },
  {
    no: "4",
    dot: "bg-amber-600",
    minggu: "Minggu 4",
    mingguClass: "text-amber-600",
    judul: "Sesi 3 · Tonton Ulang",
    isi: "Tonton ulang video bila diperlukan dan lanjutkan pemantauan mingguan.",
    tag: "Opsional",
    tagClass: "bg-amber-100 text-amber-600",
  },
];

const features = [
  {
    icon: "/landing/feat-activity.svg",
    judul: "Log aktivitas akses",
    isi: "Mencatat kapan dan berapa lama Anda membuka modul (user engagement log).",
  },
  {
    icon: "/landing/check-teal.svg",
    judul: "Riwayat mingguan",
    isi: "Kepatuhan menonton video dan penerapan tiap modul tercatat setiap minggu.",
  },
  {
    icon: "/landing/feat-notebook.svg",
    judul: "Catatan keluhan harian",
    isi: "Tuliskan perasaan dan keluhan psikologis ringan secara mandiri — cukup satu menit.",
  },
];

/* Contoh tampilan grafik pada kartu pratinjau pemantauan */
const chart = [
  { hari: "Sen", h: 98, c: "bg-rose-600" },
  { hari: "Sel", h: 84, c: "bg-rose-600" },
  { hari: "Rab", h: 84, c: "bg-rose-600" },
  { hari: "Kam", h: 70, c: "bg-rose-100" },
  { hari: "Jum", h: 56, c: "bg-rose-100" },
  { hari: "Sab", h: 56, c: "bg-rose-100" },
  { hari: "Min", h: 42, c: "bg-teal-600" },
];

const checklist = [
  { label: "Video psikoedukasi · Sesi 1", status: "Ditonton", done: true },
  { label: "Modul 2 · Latihan napas 5×", status: "Selesai", done: true },
  { label: "Modul 3 · Ubah pikiran negatif", status: "Selesai", done: true },
  { label: "Modul 4 · Obrolan keluarga", status: "Belum", done: false },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col bg-page">
      {/* Navbar */}
      <header className={`${container} flex items-center justify-between gap-6 py-[22px]`}>
        <Logo />
        <nav className="hidden items-center gap-9 lg:flex" aria-label="Menu utama">
          {menu.map((m, i) => (
            <Link
              key={m.label}
              href={m.href}
              className={`t-label transition-colors hover:text-rose-700 ${
                i === 0 ? "text-rose-700" : "text-ink-muted"
              }`}
            >
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink href="/masuk" variant="ghost" className="max-sm:px-4">
            Masuk
          </ButtonLink>
          <ButtonLink href="/daftar" className="max-sm:hidden">
            Mulai Program
          </ButtonLink>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/landing/deco-blob.svg"
            alt=""
            width={760}
            height={760}
            className="pointer-events-none absolute top-[-160px] right-[-140px] size-[760px] max-w-none"
          />
          <div
            className={`${container} relative flex flex-col gap-16 pt-12 pb-[104px] lg:flex-row lg:items-center`}
          >
            <div className="flex flex-1 flex-col items-start gap-7">
              <p className="t-label-sm flex items-center gap-2 rounded-full bg-rose-100 py-2 pr-4 pl-3.5 text-rose-700">
                <Icon src="/landing/dot.svg" size={8} />
                Program Psikoedukasi · Wilayah Puskesmas Mlati
              </p>
              <h1 className="t-display">
                Hadapi pengobatan dengan hati yang{" "}
                <em className="text-rose-600">lebih tenang</em>.
              </h1>
              <p className="t-body-lg text-ink-muted">
                Video interaktif 2D yang singkat untuk membantu Anda memahami penyakit,
                meredakan cemas, berpikir lebih jernih, dan menguatkan dukungan keluarga —
                dilengkapi pemantauan mingguan yang bisa Anda isi sendiri dari rumah.
              </p>
              <div className="flex flex-wrap gap-3.5">
                <ButtonLink href="/daftar">Mulai Modul 1</ButtonLink>
                <ButtonLink href="#jadwal" variant="secondary">
                  Lihat Jadwal Program
                </ButtonLink>
              </div>
              <dl className="flex flex-wrap gap-x-9 gap-y-6 pt-3">
                {stats.map((s) => (
                  <div key={s.angka} className="flex flex-col gap-1.5">
                    <dt className="t-stat text-rose-700">{s.angka}</dt>
                    <dd className="t-caption text-ink-muted">
                      {s.ket[0]}
                      <br />
                      {s.ket[1]}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Pratinjau video */}
            <div className="relative w-full shrink-0 lg:w-[540px]">
              <div
                className="relative aspect-[540/500] w-full overflow-hidden rounded-[36px] bg-rose-100"
                aria-hidden
              >
                <Art src="/landing/hill.svg" l={-22.22} t={52} w={77.78} />
                <Art src="/landing/hill-2.svg" l={55.56} t={60} w={55.56} />
                <div
                  className="absolute bg-rose-600"
                  style={{
                    left: "56.48%",
                    top: "50%",
                    width: "31.48%",
                    height: "38%",
                    borderRadius: "50% / 44.7%",
                  }}
                />
                <Art src="/landing/face.svg" l={63.33} t={32} w={17.78} />
                <Art src="/landing/bubble-1.svg" l={51.85} t={22} w={6.3} />
                <Art src="/landing/bubble-2.svg" l={48.15} t={16} w={4.07} />
                <Art src="/landing/bubble-3.svg" l={45.56} t={11.6} w={2.59} />
                <p className="t-label-sm absolute top-6 left-6 flex items-center gap-2 rounded-full bg-card py-2.5 pr-4 pl-3.5">
                  <Icon src="/landing/chip-wind.svg" size={16} />
                  Modul 2 · Latihan napas 5×
                </p>
                <span
                  className="absolute flex size-[92px] items-center justify-center rounded-full bg-card shadow-[0px_12px_30px_0px_#80264d33]"
                  style={{ left: "22.22%", top: "40%" }}
                >
                  <Icon src="/landing/play-big.svg" size={36} />
                </span>
                <div className="absolute right-6 bottom-[38px] left-6 flex h-[52px] items-center gap-3.5 rounded-[18px] bg-card px-[18px]">
                  <Icon src="/landing/play-small.svg" size={18} />
                  <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-rose-100">
                    <span className="absolute inset-y-0 left-0 w-[31%] rounded-full bg-rose-600" />
                  </span>
                  <span className="t-caption text-ink-muted">02:10 / 07:00</span>
                </div>
              </div>
              <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-[18px] bg-card py-3.5 pr-5 pl-4 shadow-[0px_12px_30px_0px_#80264d1a] lg:-left-9">
                <span className="flex size-10 items-center justify-center rounded-xl bg-teal-100">
                  <Icon src="/landing/check-teal.svg" size={22} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="t-caption text-ink-muted">Minggu ke-2</span>
                  <span className="t-label">Sesi 1 dari 3 selesai</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Modul */}
        <section id="modul" className="scroll-mt-6 bg-card py-24">
          <div className={`${container} flex flex-col gap-12`}>
            <div className="flex flex-col gap-3.5">
              <p className="t-overline text-rose-600">Materi Intervensi</p>
              <h2 className="t-h2">Empat modul dalam satu video</h2>
              <p className="t-body-lg max-w-[720px] text-ink-muted">
                Keempat modul dirangkai dalam satu video animasi 2D berdurasi total 5–8
                menit. Video ditonton 2–3 kali selama 4 minggu, dan Anda bisa langsung
                melompat ke bagian modul yang paling dibutuhkan.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {modules.map((m) => (
                <ModuleCard key={m.nomor} {...m} />
              ))}
            </div>
          </div>
        </section>

        {/* Jadwal Program */}
        <section id="jadwal" className="scroll-mt-6 py-[104px]">
          <div className={`${container} flex flex-col gap-14`}>
            <div className="flex flex-col items-center gap-3.5 text-center">
              <p className="t-overline text-rose-600">Alur Program</p>
              <h2 className="t-h2">4 minggu pendampingan yang ringan dijalani</h2>
              <p className="t-body-lg max-w-[680px] text-ink-muted">
                Satu video 5–8 menit berisi 4 modul, ditonton 2–3 kali selama 4 minggu — di
                rumah, di ruang tunggu, atau bersama keluarga.
              </p>
            </div>
            <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <span
                aria-hidden
                className="absolute top-[27px] right-[12.5%] left-[12.5%] hidden h-0.5 bg-rose-100 lg:block"
              />
              {steps.map((s) => (
                <li key={s.no} className="relative flex flex-col items-center gap-3.5">
                  <span
                    className={`t-h3 flex size-14 items-center justify-center rounded-full border-[6px] border-page text-on-brand ${s.dot}`}
                  >
                    {s.no}
                  </span>
                  <div className="flex w-full flex-1 flex-col items-start gap-2.5 rounded-[20px] border border-line bg-card px-[22px] py-6">
                    <p className={`t-overline ${s.mingguClass}`}>{s.minggu}</p>
                    <h3 className="t-h4">{s.judul}</h3>
                    <p className="t-body flex-1 text-ink-muted">{s.isi}</p>
                    <span className={`t-label-sm rounded-full px-3 py-1.5 ${s.tagClass}`}>
                      {s.tag}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Follow-up Monitoring */}
        <section id="pemantauan" className="scroll-mt-6 pb-[104px]">
          <div className={container}>
            <div className="flex flex-col gap-16 rounded-[40px] bg-rose-50 p-8 sm:p-[72px] lg:flex-row lg:items-center">
              <div className="flex flex-1 flex-col items-start gap-5">
                <p className="t-overline text-rose-600">
                  Keunggulan Web · Follow-up Monitoring
                </p>
                <h2 className="t-h2">Perkembangan Anda tercatat setiap minggu</h2>
                <p className="t-body-lg text-ink-muted">
                  Tidak berhenti setelah video selesai. Fitur pemantauan membantu Anda dan
                  tenaga kesehatan melihat perjalanan kondisi psikososial dari minggu ke
                  minggu.
                </p>
                {features.map((f) => (
                  <div key={f.judul} className="flex w-full items-start gap-4 pt-1">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-card">
                      <Icon src={f.icon} size={22} />
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="t-h4">{f.judul}</h3>
                      <p className="t-body text-ink-muted">{f.isi}</p>
                    </div>
                  </div>
                ))}
                <div className="pt-2">
                  <ButtonLink href="/masuk">Buka Pemantauan Saya</ButtonLink>
                </div>
              </div>

              {/* Pratinjau dashboard (contoh tampilan) */}
              <div
                className="flex w-full shrink-0 flex-col gap-5 rounded-[28px] bg-card p-7 shadow-[0px_20px_50px_-10px_#80334d1a] lg:w-[500px]"
                aria-label="Contoh ringkasan pemantauan mingguan"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <p className="t-h4">Ringkasan Minggu ke-2</p>
                    <p className="t-caption text-ink-muted">12 – 18 Oktober</p>
                  </div>
                  <span className="t-label-sm rounded-full bg-teal-100 px-3 py-1.5 text-teal-600">
                    Cemas menurun
                  </span>
                </div>
                <p className="t-label-sm text-ink-muted">Tingkat cemas harian (0–10)</p>
                <div className="flex items-end justify-between">
                  {chart.map((d) => (
                    <div key={d.hari} className="flex flex-col items-center gap-2">
                      <span
                        className={`w-[34px] rounded-[10px] ${d.c}`}
                        style={{ height: d.h }}
                      />
                      <span className="t-caption text-ink-muted">{d.hari}</span>
                    </div>
                  ))}
                </div>
                <hr className="border-line" />
                {checklist.map((c) => (
                  <div key={c.label} className="flex items-center gap-3">
                    <Icon
                      src={c.done ? "/landing/row-check-done.svg" : "/landing/row-check-todo.svg"}
                      size={20}
                    />
                    <span className={`t-label flex-1 ${c.done ? "" : "text-ink-muted"}`}>
                      {c.label}
                    </span>
                    <span
                      className={`t-caption ${c.done ? "text-teal-600" : "text-ink-muted"}`}
                    >
                      {c.status}
                    </span>
                  </div>
                ))}
                <p className="t-caption flex items-center gap-2.5 rounded-[14px] bg-page px-3.5 py-3 text-ink-muted">
                  <Icon src="/landing/clock-muted.svg" size={16} />
                  Akses terakhir: Selasa, 19.20 · 12 menit
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-card pt-[72px] pb-10">
        <div className={`${container} flex flex-col gap-10`}>
          <div className="grid gap-16 md:grid-cols-3">
            <div className="flex flex-col gap-3.5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-rose-600">
                  <Icon src="/landing/footer-heart.svg" size={22} />
                </span>
                <span className="t-h4">Psikoedukasi</span>
              </div>
              <p className="t-body text-ink-muted">
                Konten di website ini bersifat edukatif dan tidak menggantikan pemeriksaan
                maupun konsultasi dengan dokter atau tenaga kesehatan Anda.
              </p>
            </div>
            <div id="tentang" className="flex scroll-mt-6 flex-col gap-3">
              <p className="t-overline text-rose-600">Tentang Penelitian</p>
              <p className="t-body">
                Pengaruh Psikoedukasi Berbasis Teknologi Web Terhadap Mekanisme Koping dan
                Tingkat Kecemasan Pasien Kanker Payudara di Wilayah Puskesmas Mlati.
              </p>
              <p className="t-caption text-ink-muted">Penelitian skripsi · Alya</p>
            </div>
            <div className="flex flex-col items-start gap-3">
              <p className="t-overline text-rose-600">Butuh Bantuan?</p>
              <p className="t-body text-ink-muted">
                Jika keluhan terasa berat atau mengganggu aktivitas, segera hubungi petugas
                Puskesmas Mlati atau tenaga kesehatan yang merawat Anda.
              </p>
              {/* TODO: ganti dengan nomor WhatsApp/telepon petugas */}
              <ButtonLink href="#" variant="secondary">
                Hubungi Petugas
              </ButtonLink>
            </div>
          </div>
          <hr className="border-line" />
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="t-caption text-ink-muted">
              © 2026 Psikoedukasi · Media intervensi penelitian skripsi
            </p>
            <p className="t-caption flex items-center gap-2 text-ink-muted">
              <Icon src="/landing/lock.svg" size={16} />
              Data Anda dijaga kerahasiaannya
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* Potongan ilustrasi yang diposisikan dalam persen agar ikut mengecil di layar kecil */
function Art({ src, l, t, w }: { src: string; l: number; t: number; w: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className="absolute aspect-square max-w-none"
      style={{ left: `${l}%`, top: `${t}%`, width: `${w}%` }}
    />
  );
}
