import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Memuat from "@/app/(pasien)/(menu)/loading";
import { Avatar, KodeTag } from "@/components/admin-ui";
import { Card, IconWrap, Tag } from "@/components/pasien-ui";
import { JudulKartu, LogAkses, Perkembangan, RiwayatMingguan, Selisih, Stat } from "@/components/pemantauan-ui";
import { Glyph } from "@/components/ui";
import {
  formatAkses,
  formatWa,
  getAdmin,
  getLogResponden,
  getLogRespondenSejak,
  getResponden,
  ringkas,
  tautanWa,
} from "@/lib/admin";
import { statusSesi, type Catatan } from "@/lib/pasien";
import { hitungKunjungan, MINGGU_KE, rataCemas, rentang } from "@/lib/pantau";
import {
  formatDesimal,
  formatHariPendek,
  formatTanggal,
  formatTanggalPendek,
  PERASAAN,
  SESI,
  tanggalSesi,
  toneCemas,
  tonePerasaan,
} from "@/lib/program";

/* 08b · Admin · Detail Responden (Figma 40:465). */
export const metadata: Metadata = { title: "Detail Responden · Admin Psikoedukasi" };

type Props = PageProps<"/admin/responden/[kode]">;

export default function DetailPage(props: Props) {
  return (
    <Suspense fallback={<Memuat />}>
      <DetailIsi {...props} />
    </Suspense>
  );
}

async function DetailIsi({ params, searchParams }: Props) {
  const [{ kode }, sp, { hari }] = await Promise.all([params, searchParams, getAdmin()]);
  const semuaLog = sp.log === "semua";
  const d = await getResponden(decodeURIComponent(kode));
  const r = ringkas(d, hari);
  const { profil, minggu } = r;
  const mulai = profil.mulai_program;

  const [log, logMinggu] = await Promise.all([
    getLogResponden(profil.id, semuaLog ? 100 : 5),
    getLogRespondenSejak(profil.id, `${rentang(mulai, minggu).awal}T00:00:00+07:00`),
  ]);
  const kunjungan = hitungKunjungan(logMinggu);
  const menit = Math.round(logMinggu.reduce((n, l) => n + l.durasi_detik, 0) / 60);

  const rata = MINGGU_KE.map((w) => (w <= minggu ? rataCemas(d.catatan, mulai, w) : null));
  const berikut = SESI.find((s) => statusSesi(s.no, mulai, hari, d.sesi) !== "selesai");
  const statusBerikut = berikut ? statusSesi(berikut.no, mulai, hari, d.sesi) : null;
  const akses = formatAkses(r.aksesTerakhir, hari);
  const wa = tautanWa(profil.whatsapp);
  const kodeUrl = `/admin/responden/${encodeURIComponent(profil.kode_pasien)}`;

  return (
    <>
      <nav aria-label="Jejak halaman" className="t-caption flex items-center gap-2">
        <Link href="/admin/responden" className="text-rose-600 hover:text-rose-700">
          ← Data Responden
        </Link>
        <span className="text-ink-muted">/</span>
        <span aria-current="page">{profil.nama}</span>
      </nav>

      <Card className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-5">
          <Avatar nama={profil.nama} size={64} />
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="t-h2">{profil.nama}</h1>
              <KodeTag kode={profil.kode_pasien} />
              <Tag tone="rose">Minggu {minggu} dari 4</Tag>
            </div>
            <p className="t-body flex flex-wrap gap-x-5 gap-y-1 text-ink-muted">
              <span>WA {formatWa(profil.whatsapp)}</span>
              {profil.tanggal_lahir && <span>Lahir {formatTanggal(profil.tanggal_lahir)} {profil.tanggal_lahir.slice(0, 4)}</span>}
              <span>Mulai program {formatTanggalPendek(mulai)}</span>
            </p>
          </div>
        </div>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="t-label inline-flex shrink-0 items-center justify-center rounded-full border-[1.5px] border-rose-100 bg-card px-[26px] py-[15px] text-rose-700 transition-colors hover:border-rose-600"
          >
            Hubungi via WhatsApp
          </a>
        )}
      </Card>

      {r.perhatian.length > 0 && (
        <div role="note" className="flex flex-col gap-2 rounded-[20px] bg-rose-50 px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
          <p className="t-label flex items-center gap-2 text-rose-700">
            <Glyph name="shield" size={18} />
            Perlu perhatian
          </p>
          <ul className="t-body flex flex-wrap gap-x-4 gap-y-1 text-rose-700">
            {r.perhatian.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon="activity" tone="violet" label="Akses minggu ini" nilai={`${kunjungan}× · ${menit} mnt`}>
          <p className="t-caption text-ink-muted">
            {akses ? `Terakhir ${akses.charAt(0).toLowerCase()}${akses.slice(1)}` : "Belum pernah membuka website"}
          </p>
        </Stat>
        <Stat icon="play" tone="teal" label="Sesi video" nilai={`${r.sesiSelesai} / 3`}>
          <p className="t-caption text-ink-muted">
            {!berikut
              ? "Semua sesi selesai"
              : statusBerikut === "terbuka"
                ? `Sesi ${berikut.no} terbuka ${formatTanggalPendek(tanggalSesi(mulai, berikut.no))}`
                : `Sesi ${berikut.no} dibuka ${formatTanggalPendek(tanggalSesi(mulai, berikut.no))}`}
          </p>
        </Stat>
        <Stat icon="notebook" tone="rose" label="Catatan harian" nilai={`${r.catatanMinggu} / 7`}>
          <p className="t-caption text-ink-muted">Minggu ini</p>
        </Stat>
        <Stat
          icon="heart-pulse"
          tone="amber"
          label="Rata-rata cemas"
          nilai={r.cemasMinggu == null ? "– / 10" : `${formatDesimal(r.cemasMinggu)} / 10`}
        >
          <Selisih
            dari={minggu > 1 ? rata[0] : null}
            ke={r.cemasMinggu}
            teks="dari minggu 1"
            kosong={r.cemasMinggu == null ? "Belum ada catatan minggu ini" : "Minggu pertama program"}
            turunClass="text-teal-600"
          />
        </Stat>
      </div>

      <div className="flex flex-col items-start gap-5 xl:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
          <RiwayatMingguan
            minggu={minggu}
            mulai={mulai}
            hari={hari}
            sesiVideo={d.sesi}
            penerapan={d.penerapan}
            catatan={d.catatan}
          />
          <Perkembangan minggu={minggu} rata={rata} />
        </div>
        <CatatanKeluhan catatan={d.catatan.slice(0, 5)} />
      </div>

      <LogAkses
        log={log}
        semua={semuaLog}
        href={kodeUrl}
        sub="Tercatat otomatis setiap kali responden menggunakan website"
      />
    </>
  );
}

function CatatanKeluhan({ catatan }: { catatan: Catatan[] }) {
  return (
    <Card className="flex w-full flex-col gap-1 p-5 sm:p-6 xl:w-[400px] xl:shrink-0">
      <div className="pb-3">
        <JudulKartu judul="Catatan keluhan harian" sub="Diisi mandiri oleh responden" />
      </div>
      {catatan.length === 0 ? (
        <p className="t-body border-t border-line py-4 text-ink-muted">Belum ada catatan.</p>
      ) : (
        <ul>
          {catatan.map((c) => (
            <li key={c.id} className="flex gap-3 border-t border-line py-4">
              <IconWrap tone={tonePerasaan(c.perasaan)} size={36} radius={999}>
                <Glyph name="smile" size={18} />
              </IconWrap>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="t-label">
                    {formatHariPendek(c.tanggal)}, {formatTanggalPendek(c.tanggal)} · {PERASAAN[c.perasaan - 1]}
                  </p>
                  <Tag tone={toneCemas(c.cemas)}>Cemas {c.cemas}</Tag>
                </div>
                <p className="t-caption text-ink-muted">
                  {c.keluhan.length ? c.keluhan.map((k) => k.split(" / ")[0]).join(" · ") : "Tidak ada keluhan"}
                </p>
                {c.catatan && (
                  <p className="t-caption rounded-xl bg-page px-3.5 py-2.5 text-ink">“{c.catatan}”</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
