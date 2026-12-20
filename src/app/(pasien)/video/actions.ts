"use server";

import { revalidatePath } from "next/cache";
import { demoAktif } from "@/lib/demo";
import { getPasien } from "@/lib/pasien";
import { BATAS_DITONTON, VIDEO_DURASI } from "@/lib/program";

/** Simpan posisi dan jumlah detik yang sudah ditonton HARI INI (satu baris per hari).
    ditonton_detik tidak pernah turun; dihitung ditonton bila >= 90% durasi sudah diputar hari itu. */
export async function simpanProgres(posisi: number, ditonton: number) {
  if (demoAktif()) return { selesai: false }; // mode contoh: tidak ada database
  const bersih = (n: number) =>
    Number.isFinite(n) ? Math.max(0, Math.min(VIDEO_DURASI, Math.round(n))) : 0;

  const { supabase, profil, hari } = await getPasien();
  const { data: lama } = await supabase
    .from("tontonan_video")
    .select("ditonton_detik, selesai")
    .eq("user_id", profil.id)
    .eq("tanggal", hari)
    .maybeSingle<{ ditonton_detik: number; selesai: boolean }>();

  const ditontonBaru = Math.max(lama?.ditonton_detik ?? 0, bersih(ditonton));
  const selesai = Boolean(lama?.selesai) || ditontonBaru >= VIDEO_DURASI * BATAS_DITONTON;

  const { error } = await supabase.from("tontonan_video").upsert(
    {
      user_id: profil.id,
      tanggal: hari,
      posisi_detik: bersih(posisi),
      ditonton_detik: ditontonBaru,
      selesai,
      diperbarui: new Date().toISOString(),
    },
    { onConflict: "user_id,tanggal" },
  );
  if (error) return { selesai: Boolean(lama?.selesai) };

  // Perbarui halaman lain (beranda, jadwal, pemantauan) hanya saat hari ini baru terhitung ditonton.
  if (selesai && !lama?.selesai) revalidatePath("/", "layout");
  return { selesai };
}
