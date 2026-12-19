"use server";

import { revalidatePath } from "next/cache";
import { getPasien } from "@/lib/pasien";
import { KELUHAN } from "@/lib/program";

export type CatatanState = { ok?: boolean; error?: string; waktu?: number };

/** Simpan (atau perbarui) catatan harian untuk hari ini (WIB). */
export async function simpanCatatan(
  _prev: CatatanState,
  formData: FormData,
): Promise<CatatanState> {
  const perasaan = Number(formData.get("perasaan"));
  const cemas = Number(formData.get("cemas"));
  const keluhan = formData
    .getAll("keluhan")
    .map(String)
    .filter((k): k is (typeof KELUHAN)[number] => (KELUHAN as readonly string[]).includes(k));
  const catatan = String(formData.get("catatan") ?? "").trim();

  if (!Number.isInteger(perasaan) || perasaan < 1 || perasaan > 5) {
    return { error: "Pilih dulu perasaan Anda hari ini." };
  }
  if (!Number.isInteger(cemas) || cemas < 0 || cemas > 10) {
    return { error: "Tingkat cemas harus di antara 0 sampai 10." };
  }
  if (catatan.length > 2000) {
    return { error: "Catatan terlalu panjang (maksimal 2.000 karakter)." };
  }

  const { supabase, profil, hari } = await getPasien();
  const { error } = await supabase.from("catatan_harian").upsert(
    {
      user_id: profil.id,
      tanggal: hari,
      perasaan,
      keluhan: [...new Set(keluhan)],
      cemas,
      catatan: catatan || null,
    },
    { onConflict: "user_id,tanggal" },
  );
  if (error) return { error: "Catatan belum tersimpan. Periksa koneksi lalu coba lagi." };

  revalidatePath("/", "layout");
  return { ok: true, waktu: Date.now() };
}
