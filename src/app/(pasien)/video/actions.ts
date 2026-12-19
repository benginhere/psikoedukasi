"use server";

import { revalidatePath } from "next/cache";
import { getPasien } from "@/lib/pasien";
import { VIDEO_DURASI } from "@/lib/program";

/** Simpan posisi dan jumlah detik yang sudah ditonton untuk satu sesi video.
    ditonton_detik tidak pernah turun; sesi selesai bila ≥ 90% durasi sudah ditonton. */
export async function simpanProgres(sesi: number, posisi: number, ditonton: number) {
  if (![1, 2, 3].includes(sesi)) return { selesai: false };
  const bersih = (n: number) =>
    Number.isFinite(n) ? Math.max(0, Math.min(VIDEO_DURASI, Math.round(n))) : 0;

  const { supabase, profil } = await getPasien();
  const { data: lama } = await supabase
    .from("sesi_video")
    .select("ditonton_detik, selesai")
    .eq("user_id", profil.id)
    .eq("sesi", sesi)
    .maybeSingle<{ ditonton_detik: number; selesai: boolean }>();

  const ditontonBaru = Math.max(lama?.ditonton_detik ?? 0, bersih(ditonton));
  const selesai = Boolean(lama?.selesai) || ditontonBaru >= VIDEO_DURASI * 0.9;

  const { error } = await supabase.from("sesi_video").upsert(
    {
      user_id: profil.id,
      sesi,
      posisi_detik: bersih(posisi),
      ditonton_detik: ditontonBaru,
      selesai,
      diperbarui: new Date().toISOString(),
    },
    { onConflict: "user_id,sesi" },
  );
  if (error) return { selesai: Boolean(lama?.selesai) };

  // Perbarui halaman lain (beranda, modul, jadwal) hanya saat status sesi berubah.
  if (selesai && !lama?.selesai) revalidatePath("/", "layout");
  return { selesai };
}
