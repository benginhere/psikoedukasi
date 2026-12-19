import { Suspense } from "react";
import Memuat from "../loading";
import type { Metadata } from "next";
import { FormCatatan } from "@/components/form-catatan";
import { Card, PageHeader, Progress } from "@/components/pasien-ui";
import { LogAkses, Perkembangan, RiwayatMingguan, Selisih, Stat } from "@/components/pemantauan-ui";
import { ButtonLink } from "@/components/ui";
import { hitungKunjungan, MINGGU_KE, rataCemas, rentang } from "@/lib/pantau";
import {
  getCatatan,
  getLog,
  getLogSejak,
  getPasien,
  getPenerapan,
  getSesiVideo,
  progresProgram,
} from "@/lib/pasien";
import { formatDesimal, formatHariTanggal, panggilan, salam } from "@/lib/program";

export const metadata: Metadata = { title: "Pemantauan · Psikoedukasi" };

/* Halaman 04 · Pemantauan, Figma node 6:93 */
/* Isi halaman dimuat di dalam Suspense agar kerangka tampil seketika saat berpindah halaman. */
export default function PemantauanPage(props: Parameters<typeof PemantauanPageIsi>[0]) {
  return (
    <Suspense fallback={<Memuat />}>
      <PemantauanPageIsi {...props} />
    </Suspense>
  );
}

async function PemantauanPageIsi({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const semuaLog = (await searchParams).log === "semua";
  const [{ profil, hari, minggu }, sesiVideo, penerapan, catatan, log] =
    await Promise.all([
      getPasien(),
      getSesiVideo(),
      getPenerapan(),
      getCatatan(60),
      getLog(semuaLog ? 100 : 5),
    ]);
  const mulai = profil.mulai_program;

  // Waktu akses minggu berjalan (batas minggu dihitung dalam WIB).
  const { awal: awalMinggu } = rentang(mulai, minggu);
  const rows = await getLogSejak(`${awalMinggu}T00:00:00+07:00`);
  const menitAkses = Math.round(rows.reduce((n, r) => n + r.durasi_detik, 0) / 60);
  const kunjungan = hitungKunjungan(rows);

  const sesiSelesai = sesiVideo.filter((s) => s.selesai).length;
  const persen = progresProgram(mulai, hari);
  const rata = MINGGU_KE.map((w) => (w <= minggu ? rataCemas(catatan, mulai, w) : null));
  const rataIni = rata[minggu - 1];
  const rataLalu = minggu > 1 ? rata[minggu - 2] : null;
  const catatanHariIni = catatan.find((c) => c.tanggal === hari) ?? null;

  return (
    <>
      <PageHeader
        overline={`Minggu ke-${minggu} dari 4 · ${formatHariTanggal(hari)}`}
        title={`${salam()}, ${panggilan(profil.nama)}`}
        subtitle="Terima kasih sudah kembali. Yuk lihat perkembangan Anda minggu ini."
        actions={
          <>
            <ButtonLink href="/video" variant="secondary">
              Putar Video
            </ButtonLink>
            <ButtonLink href="/catatan">Isi Catatan Hari Ini</ButtonLink>
          </>
        }
      />

      {/* Ringkasan */}
      <div className="grid gap-5 md:grid-cols-3">
        <Stat icon="check-circle" tone="rose" label="Progres program" nilai={`${persen}%`}>
          <Progress value={persen / 100} label="Progres program" />
          <p className="t-caption text-ink-muted">Sesi {sesiSelesai} dari 3 selesai</p>
        </Stat>
        <Stat icon="activity" tone="violet" label="Waktu akses minggu ini" nilai={`${menitAkses} menit`}>
          <p className="t-caption text-ink-muted">{kunjungan} kali membuka website</p>
        </Stat>
        <Stat
          icon="heart-pulse"
          tone="teal"
          label="Rata-rata cemas harian"
          nilai={rataIni == null ? "– / 10" : `${formatDesimal(rataIni)} / 10`}
        >
          <Selisih
            dari={rataLalu}
            ke={rataIni}
            teks="dari minggu lalu"
            kosong={rataIni == null ? "Belum ada catatan minggu ini" : "Belum ada pembanding minggu lalu"}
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
            sesiVideo={sesiVideo}
            penerapan={penerapan}
            catatan={catatan}
          />
          <Perkembangan minggu={minggu} rata={rata} />
          <LogAkses log={log} semua={semuaLog} href="/pemantauan" />
        </div>

        <Card className="flex w-full flex-col gap-[22px] p-5 sm:p-7 xl:w-[400px] xl:shrink-0" as="section">
          <div className="flex flex-col gap-1">
            <h2 className="t-h3">Catatan Harian</h2>
            <p className="t-caption text-ink-muted">
              Cukup satu menit. Isi dengan jujur — tidak ada jawaban benar atau salah.
            </p>
          </div>
          <FormCatatan compact awal={catatanHariIni} />
        </Card>
      </div>
    </>
  );
}
