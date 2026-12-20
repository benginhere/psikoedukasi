"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Button, ButtonLink, Glyph, Icon, type GlyphName } from "@/components/ui";
import { MODUL, SESI, TONE, VIDEO_DURASI, formatDetik } from "@/lib/program";
import { simpanProgres } from "./actions";
import { LABEL_LAYAR, NAPAS, POIN, TEKS_LAYAR, TIPS, TITIK_INTERAKTIF } from "./konten";

const KECEPATAN = [1, 1.25, 0.75] as const;
const SIMPAN_TIAP_MS = 15_000;

const KETERANGAN_SESI = ["video lengkap", "tonton ulang", "tonton ulang (opsional)"];

/** Tampilkan/sembunyikan subtitle bawaan video (track VTT). */
function aturTeks(video: HTMLVideoElement | null, tampil: boolean) {
  const track = video?.textTracks[0];
  if (track) track.mode = tampil ? "showing" : "hidden";
}

/** Indeks modul (0–3) pada detik tertentu. */
function modulPada(detik: number) {
  let i = 0;
  MODUL.forEach((m, j) => {
    if (detik >= m.mulai) i = j;
  });
  return i;
}

export function PemutarVideo({
  sesi,
  mulai,
  ditontonAwal,
  videoUrl,
  captionsUrl,
  profil,
}: {
  sesi: 1 | 2 | 3;
  mulai: number;
  ditontonAwal: number;
  videoUrl: string | null;
  captionsUrl: string | null;
  profil: ReactNode;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const layarRef = useRef<HTMLElement>(null);
  const [penuh, setPenuh] = useState(false);
  const [waktu, setWaktu] = useState(mulai);
  const [main, setMain] = useState(false);
  const [durasi, setDurasi] = useState(VIDEO_DURASI);
  const [kecepatan, setKecepatan] = useState<(typeof KECEPATAN)[number]>(1);
  const [cc, setCc] = useState(true);

  const simulasi = !videoUrl;
  const adaCc = simulasi || Boolean(captionsUrl);

  /* ---------- Pencatatan progres ---------- */
  const waktuRef = useRef(mulai);
  const kecepatanRef = useRef<number>(1);
  const detikDitonton = useRef(new Set<number>());
  const terakhirDisimpan = useRef("");

  const simpan = useCallback(() => {
    const posisi = Math.floor(waktuRef.current);
    const ditonton = Math.min(VIDEO_DURASI, ditontonAwal + detikDitonton.current.size);
    const kunci = `${posisi}:${ditonton}`;
    if (kunci === terakhirDisimpan.current) return;
    terakhirDisimpan.current = kunci;
    simpanProgres(sesi, posisi, ditonton).catch(() => {
      terakhirDisimpan.current = "";
    });
  }, [sesi, ditontonAwal]);

  /** Perbarui posisi; `diputar` = berasal dari pemutaran (bukan lompat), dihitung sebagai ditonton. */
  const setPosisi = useCallback((detik: number, diputar: boolean) => {
    waktuRef.current = detik;
    if (diputar) detikDitonton.current.add(Math.floor(detik));
    setWaktu(detik);
  }, []);

  // Simpan berkala saat diputar, saat tab disembunyikan, dan saat halaman ditinggalkan.
  useEffect(() => {
    if (!main) return;
    const id = setInterval(simpan, SIMPAN_TIAP_MS);
    return () => clearInterval(id);
  }, [main, simpan]);

  useEffect(() => {
    const sembunyi = () => {
      if (document.visibilityState === "hidden") simpan();
    };
    document.addEventListener("visibilitychange", sembunyi);
    window.addEventListener("pagehide", simpan);
    return () => {
      document.removeEventListener("visibilitychange", sembunyi);
      window.removeEventListener("pagehide", simpan);
      simpan();
    };
  }, [simpan]);

  /* ---------- Mesin pemutar: video asli atau simulasi ---------- */
  useEffect(() => {
    if (!simulasi || !main) return;
    let lalu = performance.now();
    const id = setInterval(() => {
      const kini = performance.now();
      const n = Math.min(VIDEO_DURASI, waktuRef.current + ((kini - lalu) / 1000) * kecepatanRef.current);
      lalu = kini;
      setPosisi(n, true);
      if (n >= VIDEO_DURASI) {
        setMain(false);
        simpan();
      }
    }, 250);
    return () => clearInterval(id);
  }, [simulasi, main, setPosisi, simpan]);

  /* Atur durasi, posisi awal, dan kecepatan sekali saja setelah metadata video terbaca.
     Video yang sudah ada di cache bisa selesai memuat metadata sebelum React terpasang,
     sehingga onLoadedMetadata terlewat; efek di bawah menangani kasus itu. */
  const sudahSiap = useRef(false);
  const siapkanVideo = useCallback(
    (v: HTMLVideoElement) => {
      if (sudahSiap.current) return;
      sudahSiap.current = true;
      if (Number.isFinite(v.duration) && v.duration > 0) setDurasi(v.duration);
      if (mulai > 0) v.currentTime = mulai;
      v.playbackRate = kecepatanRef.current;
    },
    [mulai],
  );
  useEffect(() => {
    const v = videoRef.current;
    if (v && v.readyState >= HTMLMediaElement.HAVE_METADATA) siapkanVideo(v);
  }, [siapkanVideo]);

  const putar = useCallback(() => {
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => setMain(false));
    } else {
      if (waktuRef.current >= VIDEO_DURASI) setPosisi(0, false);
      setMain(true);
    }
  }, [setPosisi]);

  const jeda = useCallback(() => {
    const v = videoRef.current;
    if (v) v.pause();
    else setMain(false);
    simpan();
  }, [simpan]);

  const toggle = useCallback(() => (main ? jeda() : putar()), [main, jeda, putar]);

  const lompat = useCallback(
    (detik: number, langsungPutar = false) => {
      const d = Math.max(0, Math.min(durasi, detik));
      const v = videoRef.current;
      if (v) v.currentTime = d;
      setPosisi(d, false);
      if (langsungPutar) putar();
    },
    [durasi, setPosisi, putar],
  );

  const gantiKecepatan = () => {
    const i = KECEPATAN.indexOf(kecepatan);
    const baru = KECEPATAN[(i + 1) % KECEPATAN.length];
    kecepatanRef.current = baru;
    setKecepatan(baru);
    if (videoRef.current) videoRef.current.playbackRate = baru;
  };

  const gantiCc = () => {
    const baru = !cc;
    setCc(baru);
    aturTeks(videoRef.current, baru);
  };

  /* ---------- Layar penuh ---------- */
  // Seluruh kotak pemutar (video + kontrol) dibuat layar penuh, seperti napas_sadar.
  // iPhone tidak mendukung layar penuh untuk elemen biasa, jadi memakai pemutar bawaan iOS.
  const gantiLayarPenuh = useCallback(() => {
    const d = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
    if (d.fullscreenElement || d.webkitFullscreenElement) {
      if (d.exitFullscreen) void d.exitFullscreen();
      else d.webkitExitFullscreen?.();
      return;
    }
    const el = layarRef.current as (HTMLElement & { webkitRequestFullscreen?: () => void }) | null;
    const v = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (el?.requestFullscreen) {
      el.requestFullscreen()
        .then(() => {
          // Ponsel Android: putar ke mode mendatar bila diizinkan.
          const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
          return o?.lock?.("landscape");
        })
        .catch(() => {});
    } else if (el?.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else v?.webkitEnterFullscreen?.();
  }, []);

  useEffect(() => {
    const ubah = () => {
      const d = document as Document & { webkitFullscreenElement?: Element };
      setPenuh(Boolean(d.fullscreenElement || d.webkitFullscreenElement));
    };
    document.addEventListener("fullscreenchange", ubah);
    document.addEventListener("webkitfullscreenchange", ubah);
    return () => {
      document.removeEventListener("fullscreenchange", ubah);
      document.removeEventListener("webkitfullscreenchange", ubah);
    };
  }, []);

  // Spasi = putar/jeda, panah kiri/kanan = mundur/maju 5 detik, F = layar penuh.
  useEffect(() => {
    const tombol = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, button, a, [role=slider], [contenteditable]")) return;
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") lompat(waktuRef.current + 5);
      else if (e.key === "ArrowLeft") lompat(waktuRef.current - 5);
      else if (e.key === "f" || e.key === "F") gantiLayarPenuh();
    };
    window.addEventListener("keydown", tombol);
    return () => window.removeEventListener("keydown", tombol);
  }, [toggle, lompat, gantiLayarPenuh]);

  /* ---------- Turunan tampilan ---------- */
  const idx = modulPada(waktu);
  const modul = MODUL[idx];
  const berikut = MODUL[idx + 1];
  const infoSesi = SESI[sesi - 1];

  return (
    <main className="flex flex-col gap-6 px-5 pt-7 pb-14 sm:px-8 lg:flex-row lg:items-start lg:gap-8 lg:px-12 lg:pt-9">
      {/* Konten utama */}
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap gap-2">
            <span className="t-label-sm rounded-full bg-teal-100 px-3 py-1.5 text-teal-600">
              4 MODUL · 1 VIDEO
            </span>
            <span className="t-label-sm rounded-full bg-rose-50 px-3 py-1.5 text-rose-700">
              Sesi {sesi} · Minggu {infoSesi.minggu}
            </span>
            <span className="t-label-sm rounded-full bg-card px-3 py-1.5 text-ink-muted">
              ±{Math.round(VIDEO_DURASI / 60)} menit
            </span>
          </div>
          <h1 className="t-h2">Video Psikoedukasi Kanker Payudara</h1>
        </div>

        {/* Pemutar */}
        <section
          ref={layarRef}
          aria-label="Pemutar video"
          className={
            penuh
              ? "flex h-full w-full flex-col bg-ink"
              : "overflow-hidden rounded-[28px] bg-teal-100 md:relative"
          }
        >
          <div
            className={
              penuh
                ? "@container relative min-h-0 w-full flex-1 overflow-hidden"
                : "@container relative aspect-[912/513] w-full overflow-hidden"
            }
            onClick={toggle}
            onDoubleClick={gantiLayarPenuh}
          >
            {simulasi ? (
              <Ilustrasi waktu={waktu} modul={idx} cc={cc} />
            ) : (
              <video
                ref={videoRef}
                src={videoUrl}
                poster={videoUrl.startsWith("/media/") ? "/media/psikoedukasi-poster.jpg" : undefined}
                preload="metadata"
                playsInline
                crossOrigin={captionsUrl ? "anonymous" : undefined}
                className="absolute inset-0 size-full bg-ink object-contain"
                onLoadedMetadata={(e) => siapkanVideo(e.currentTarget)}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  setPosisi(v.currentTime, !v.paused && !v.seeking);
                }}
                onPlay={() => setMain(true)}
                onPause={() => setMain(false)}
                onEnded={() => {
                  setMain(false);
                  simpan();
                }}
              >
                {captionsUrl && (
                  <track kind="captions" src={captionsUrl} srcLang="id" label="Indonesia" default />
                )}
              </video>
            )}
            {!main && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center md:hidden">
                <span className="flex size-14 items-center justify-center rounded-full bg-card/90 text-rose-600 shadow-sm">
                  <Glyph name="play" size={24} />
                </span>
              </span>
            )}
          </div>

          {/* Kontrol: melayang di atas ilustrasi pada layar lebar. Untuk video asli selalu di bawah
              video, agar tidak menutupi takarir yang tertanam di bagian bawah gambar. */}
          <div className={simulasi && !penuh ? "p-3 md:absolute md:inset-x-6 md:bottom-6 md:p-0" : "p-3"}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[18px] bg-card px-4 py-3 sm:flex-nowrap md:h-[54px] md:px-5">
              <button
                type="button"
                onClick={toggle}
                aria-label={main ? "Jeda video" : "Putar video"}
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-rose-600 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600"
              >
                {main ? <IkonJeda /> : <Glyph name="play" size={20} />}
              </button>
              <Linimasa waktu={waktu} durasi={durasi} onLompat={lompat} />
              <p className="t-caption shrink-0 text-ink-muted tabular-nums">
                {formatDetik(waktu)} / {formatDetik(durasi)}
              </p>
              {adaCc && (
                <button
                  type="button"
                  onClick={gantiCc}
                  aria-pressed={cc}
                  aria-label={cc ? "Sembunyikan teks" : "Tampilkan teks"}
                  className={`t-label-sm shrink-0 rounded-md px-1 ${
                    cc ? "text-ink-muted" : "text-ink-muted/50 line-through"
                  } hover:text-ink`}
                >
                  CC
                </button>
              )}
              <button
                type="button"
                onClick={gantiKecepatan}
                aria-label={`Kecepatan putar ${kecepatan} kali, ganti`}
                className="t-label-sm w-10 shrink-0 rounded-md px-1 text-ink-muted hover:text-ink"
              >
                {kecepatan}x
              </button>
              <button
                type="button"
                onClick={gantiLayarPenuh}
                aria-label={penuh ? "Keluar dari layar penuh" : "Layar penuh"}
                title={penuh ? "Keluar dari layar penuh (F)" : "Layar penuh (F)"}
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-rose-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-rose-600"
              >
                <IkonLayarPenuh keluar={penuh} />
              </button>
            </div>
          </div>
        </section>

        {idx === 1 ? <PertanyaanNapas /> : <KartuTips modul={idx} />}

        <section className="flex flex-col gap-[18px] rounded-[24px] border border-line bg-card p-6 sm:p-7">
          <h2 className="t-h3">
            Poin penting · Modul {modul.no} {modul.judul}
          </h2>
          <ol className="flex flex-col gap-[18px]">
            {POIN[idx].map((p, i) => (
              <li key={i} className="flex items-start gap-3.5">
                <span
                  className={`t-label-sm flex size-[30px] shrink-0 items-center justify-center rounded-full ${TONE[modul.tone].soft} ${TONE[modul.tone].text}`}
                >
                  {i + 1}
                </span>
                <p className="t-body flex-1 text-ink-muted">{p}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Kolom kanan */}
      <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[400px]">
        <section className="flex flex-col gap-2 rounded-[24px] border border-line bg-card p-[22px]">
          <div className="flex items-center justify-between gap-3 pb-2">
            <h2 className="t-h4">Isi Video · {MODUL.length} Modul</h2>
            <p className="t-caption text-ink-muted">Sedang: Modul {modul.no}</p>
          </div>
          <ul className="flex flex-col gap-2">
            {MODUL.map((m, i) => {
              const sekarang = i === idx;
              const status: GlyphName = i < idx ? "check-circle" : sekarang ? "play" : "clock";
              return (
                <li key={m.no}>
                  <button
                    type="button"
                    onClick={() => lompat(m.mulai, true)}
                    aria-current={sekarang ? "step" : undefined}
                    aria-label={`Putar Modul ${m.no}, ${m.judul}, mulai ${formatDetik(m.mulai)}`}
                    className={`flex w-full items-center gap-3.5 rounded-2xl p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-rose-600 ${
                      sekarang ? TONE[m.tone].soft : "hover:bg-page"
                    }`}
                  >
                    <span
                      className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                        sekarang ? "bg-card" : TONE[m.tone].soft
                      } ${TONE[m.tone].text}`}
                    >
                      <Glyph name={m.icon} size={20} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="t-overline text-ink-muted">
                        Modul {m.no} · {formatDetik(m.mulai)}
                      </span>
                      <span className="t-label truncate">{m.judul}</span>
                    </span>
                    <Glyph
                      name={status}
                      size={20}
                      className={
                        i < idx ? "text-teal-600" : sekarang ? TONE[m.tone].text : "text-ink-muted"
                      }
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="flex flex-col gap-3.5 rounded-[24px] border border-line bg-card p-[22px]">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Glyph name="calendar" size={20} />
            </span>
            <div className="flex flex-col gap-0.5">
              <h2 className="t-h4">Sesi {sesi} dari 3</h2>
              <p className="t-caption text-ink-muted">
                Minggu {infoSesi.minggu} · {KETERANGAN_SESI[sesi - 1]}
              </p>
            </div>
          </div>
          <p className="t-body text-ink-muted">
            Tonton sampai akhir (±{Math.round(VIDEO_DURASI / 60)} menit). Bagian yang sudah
            ditonton tercatat otomatis di riwayat pemantauan mingguan Anda.
          </p>
          {berikut ? (
            <Button type="button" className="w-full" onClick={() => lompat(berikut.mulai, true)}>
              Lanjut ke Modul {berikut.no}
            </Button>
          ) : (
            <ButtonLink href="/beranda" className="w-full">
              Selesai, kembali ke Beranda
            </ButtonLink>
          )}
          <Button type="button" variant="secondary" className="w-full" onClick={() => lompat(0, true)}>
            Putar dari Awal
          </Button>
        </section>

        <section className="flex flex-col gap-2 rounded-[22px] bg-violet-100 p-5">
          <Glyph name="users" size={22} className="text-violet-600" />
          <h2 className="t-h4">Ajak keluarga berlatih bersama</h2>
          <p className="t-caption text-ink-muted">
            Latihan napas bersama caregiver bisa menjadi rutinitas kecil yang saling menguatkan.
          </p>
        </section>

        {profil}
      </aside>
    </main>
  );
}

/* ---------- Linimasa dengan penanda modul dan titik interaktif ---------- */

function Linimasa({
  waktu,
  durasi,
  onLompat,
}: {
  waktu: number;
  durasi: number;
  onLompat: (detik: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const tarik = useRef(false);
  const persen = (d: number) => `${Math.min(100, (d / durasi) * 100)}%`;

  const dariPointer = (e: ReactPointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    onLompat(((e.clientX - r.left) / r.width) * durasi);
  };

  const tombol = (e: ReactKeyboardEvent) => {
    const langkah = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (langkah) {
      e.preventDefault();
      onLompat(waktu + langkah);
    } else if (e.key === "Home") {
      e.preventDefault();
      onLompat(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onLompat(durasi);
    }
  };

  return (
    <div className="order-last basis-full sm:order-none sm:basis-auto sm:flex-1">
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label="Posisi video"
        aria-valuemin={0}
        aria-valuemax={Math.round(durasi)}
        aria-valuenow={Math.round(waktu)}
        aria-valuetext={`${formatDetik(waktu)} dari ${formatDetik(durasi)}`}
        className="relative h-[22px] w-full cursor-pointer touch-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        onPointerDown={(e) => {
          tarik.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          dariPointer(e);
        }}
        onPointerMove={(e) => tarik.current && dariPointer(e)}
        onPointerUp={() => (tarik.current = false)}
        onPointerCancel={() => (tarik.current = false)}
        onKeyDown={tombol}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute inset-x-0 top-2 h-1.5 rounded-full bg-rose-100" />
        <div
          className="absolute top-2 left-0 h-1.5 rounded-full bg-rose-600"
          style={{ width: persen(waktu) }}
        />
        {MODUL.slice(1).map((m) => (
          <span
            key={m.no}
            className="absolute top-1.5 h-2.5 w-[3px] -translate-x-1/2 bg-card"
            style={{ left: persen(m.mulai) }}
          />
        ))}
        {TITIK_INTERAKTIF.map((d) => (
          <span
            key={d}
            className="pointer-events-none absolute top-1 -translate-x-1/2"
            style={{ left: persen(d) }}
          >
            <Icon src="/video/marker.svg" size={14} />
          </span>
        ))}
      </div>
    </div>
  );
}

function IkonLayarPenuh({ keluar }: { keluar: boolean }) {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {keluar ? (
        <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
      ) : (
        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
      )}
    </svg>
  );
}

function IkonJeda() {
  return (
    <span aria-hidden className="flex h-4 w-4 items-center justify-center gap-[4px]">
      <span className="h-4 w-[5px] rounded-sm bg-current" />
      <span className="h-4 w-[5px] rounded-sm bg-current" />
    </span>
  );
}

/* ---------- Ilustrasi 2D pengganti video (Figma 8:180) ---------- */

function Ilustrasi({ waktu, modul, cc }: { waktu: number; modul: number; cc: boolean }) {
  let label: readonly string[];
  let teks: string;
  let skala = 1;

  if (modul === 1) {
    // Siklus napas 14 detik, diselaraskan agar titik interaktif pertama jatuh pada "Tarik".
    let s = (((waktu - TITIK_INTERAKTIF[0]) % 14) + 14) % 14;
    let f: (typeof NAPAS)[number] = NAPAS[0];
    for (const fase of NAPAS) {
      f = fase;
      if (s < fase.lama) break;
      s -= fase.lama;
    }
    label = [f.label, `${f.lama} detik`];
    teks = f.teks;
    skala = f.label === "Tarik" ? 0.9 + 0.1 * (s / 4) : f.label === "Tahan" ? 1 : 1 - 0.1 * (s / 6);
  } else {
    label = LABEL_LAYAR[modul];
    const baris = TEKS_LAYAR[modul];
    const awal = MODUL[modul].mulai;
    const akhir = MODUL[modul + 1]?.mulai ?? VIDEO_DURASI;
    const i = Math.min(baris.length - 1, Math.floor(((waktu - awal) / (akhir - awal)) * baris.length));
    teks = `“${baris[Math.max(0, i)]}”`;
  }

  // Posisi dalam persen dari bingkai 912 × 513 di Figma.
  const kotak = (x: number, y: number, w: number, h = w) => ({
    left: `${(x / 912) * 100}%`,
    top: `${(y / 513) * 100}%`,
    width: `${(w / 912) * 100}%`,
    height: `${(h / 513) * 100}%`,
  });

  return (
    <div aria-hidden className="absolute inset-0 select-none">
      <Gambar src="/video/ground.svg" style={kotak(-140, 220, 620)} />
      <Gambar src="/video/sun.svg" style={kotak(608, -80, 300)} />
      <div
        className="absolute transition-transform duration-300 ease-linear"
        style={{ ...kotak(528, 110, 300), transform: `scale(${skala})` }}
      >
        <Gambar src="/video/ring-1.svg" style={{ left: 0, top: 0, width: "100%", height: "100%" }} />
        <Gambar src="/video/ring-2.svg" style={{ left: "11.67%", top: "11.67%", width: "76.67%", height: "76.67%" }} />
        <Gambar src="/video/ring-3.svg" style={{ left: "23.33%", top: "23.33%", width: "53.33%", height: "53.33%" }} />
      </div>
      <p
        className="absolute -translate-x-1/2 text-center text-[length:2.3cqw] leading-[1.35] font-bold text-teal-600"
        style={{ left: `${(678 / 912) * 100}%`, top: `${(232 / 513) * 100}%` }}
      >
        {label[0]}
        <br />
        {label[1]}
      </p>
      <div className="absolute rounded-full bg-teal-600" style={kotak(220, 250, 150, 170)} />
      <Gambar src="/video/face.svg" style={kotak(250, 165, 90)} />
      {cc && (
        <p
          className="absolute bottom-[4%] left-1/2 w-max max-w-[92%] -translate-x-1/2 rounded-xl bg-ink/88 px-3 py-1.5 text-center text-[length:max(12px,1.64cqw)] leading-[1.4] font-semibold text-on-brand md:top-[72.5%] md:bottom-auto md:px-[18px] md:py-2.5"
        >
          {teks}
        </p>
      )}
    </div>
  );
}

function Gambar({ src, style }: { src: string; style: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className="absolute block max-w-none" style={style} draggable={false} />;
}

/* ---------- Kartu titik interaktif / tips ---------- */

function PertanyaanNapas() {
  const [jawab, setJawab] = useState<number | null>(null);
  const benar = jawab === 6;
  return (
    <section
      aria-label="Titik interaktif"
      className="flex flex-col gap-4 rounded-[22px] bg-amber-100 px-6 py-[22px] sm:flex-row sm:items-center sm:gap-5"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-card text-amber-600">
        <Glyph name="lightbulb" />
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <p className="t-overline text-amber-600">
          Titik interaktif · {formatDetik(TITIK_INTERAKTIF[0])}
        </p>
        <p className="t-h4">Coba sekarang: berapa detik Anda menghembuskan napas?</p>
        {jawab !== null && (
          <p role="status" className="t-caption text-ink-muted">
            {benar
              ? "Tepat! Hembusan yang lebih panjang dari tarikan membantu tubuh lebih rileks."
              : "Hampir. Coba hembuskan lebih panjang dari tarikan napas, sekitar 6 detik."}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilihan jawaban">
        {[2, 4, 6].map((n) => {
          const dipilih = jawab === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => setJawab(n)}
              aria-pressed={dipilih}
              className={`t-label-sm rounded-full px-4 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-amber-600 ${
                dipilih
                  ? n === 6
                    ? "bg-teal-600 text-on-brand"
                    : "bg-rose-100 text-rose-700"
                  : "bg-card text-ink hover:bg-page"
              }`}
            >
              {n} detik
            </button>
          );
        })}
      </div>
    </section>
  );
}

function KartuTips({ modul }: { modul: number }) {
  const tip = TIPS[modul];
  return (
    <section className="flex flex-col gap-4 rounded-[22px] bg-amber-100 px-6 py-[22px] sm:flex-row sm:items-center sm:gap-5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-card text-amber-600">
        <Glyph name="lightbulb" />
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <p className="t-overline text-amber-600">{tip.overline}</p>
        <p className="t-h4">{tip.teks}</p>
      </div>
      {tip.link && (
        <Link
          href={tip.link.href}
          className="t-label-sm shrink-0 self-start rounded-full bg-card px-4 py-2.5 text-ink hover:bg-page sm:self-auto"
        >
          {tip.link.label}
        </Link>
      )}
    </section>
  );
}
