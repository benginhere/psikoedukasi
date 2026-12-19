"use server";

import { revalidatePath } from "next/cache";
import { getPasien } from "@/lib/pasien";

/** Tandai satu tugas penerapan modul sudah dilakukan (minggu berjalan). */
export async function tandaiPenerapan(modul: number) {
  if (![1, 2, 3, 4].includes(modul)) return;
  const { supabase, profil, minggu } = await getPasien();
  await supabase.from("penerapan_modul").insert({ user_id: profil.id, modul, minggu });
  revalidatePath("/", "layout");
}

/** Batalkan tanda tugas terakhir untuk modul ini (minggu berjalan), bila keliru menekan. */
export async function batalkanPenerapan(modul: number) {
  if (![1, 2, 3, 4].includes(modul)) return;
  const { supabase, profil, minggu } = await getPasien();
  const { data } = await supabase
    .from("penerapan_modul")
    .select("id")
    .eq("user_id", profil.id)
    .eq("modul", modul)
    .eq("minggu", minggu)
    .order("dilakukan", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (data) await supabase.from("penerapan_modul").delete().eq("id", data.id);
  revalidatePath("/", "layout");
}
