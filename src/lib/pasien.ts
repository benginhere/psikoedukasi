import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import * as demo from "@/lib/demo";
import { hariIni, mingguKe, tambahHari } from "@/lib/program";

export type Profil = {
  id: string;
  nama: string;
  kode_pasien: string;
  whatsapp: string | null;
  tanggal_lahir: string | null;
  role: "pasien" | "admin";
  mulai_program: string;
};

export type SesiVideo = {
  sesi: 1 | 2 | 3;
  posisi_detik: number;
  ditonton_detik: number;
  selesai: boolean;
  diperbarui: string;
};

export type Penerapan = { id: number; modul: number; minggu: number; dilakukan: string };

export type Catatan = {
  id: number;
  tanggal: string;
  perasaan: number;
  keluhan: string[];
  cemas: number;
  catatan: string | null;
};

export type Log = {
  id: number;
  halaman: string;
  aktivitas: string;
  perangkat: string | null;
  mulai: string;
  durasi_detik: number;
};

/** Pasien yang sedang masuk. Dialihkan ke /masuk bila belum masuk. Di-cache per permintaan. */
export const getPasien = cache(async () => {
  if (demo.demoAktif()) {
    await connection();
    const profil = demo.demoProfil();
    const hari = hariIni();
    // Mode contoh tidak punya database: simpan/ubah data tidak berfungsi.
    const supabase = null as unknown as SupabaseClient;
    return { supabase, profil, hari, minggu: mingguKe(profil.mulai_program, hari) };
  }
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/masuk");

  const { data: profil } = await supabase
    .from("profiles")
    .select("id, nama, kode_pasien, whatsapp, tanggal_lahir, role, mulai_program")
    .eq("id", data.claims.sub)
    .single<Profil>();
  if (!profil) redirect("/masuk");

  const hari = hariIni();
  return { supabase, profil, hari, minggu: mingguKe(profil.mulai_program, hari) };
});

export const getSesiVideo = cache(async () => {
  if (demo.demoAktif()) return connection().then(() => demo.demoSesiVideo());
  const { supabase, profil } = await getPasien();
  const { data } = await supabase
    .from("sesi_video")
    .select("sesi, posisi_detik, ditonton_detik, selesai, diperbarui")
    .eq("user_id", profil.id)
    .order("sesi");
  return (data ?? []) as SesiVideo[];
});

export const getPenerapan = cache(async () => {
  if (demo.demoAktif()) return connection().then(() => demo.demoPenerapan());
  const { supabase, profil } = await getPasien();
  const { data } = await supabase
    .from("penerapan_modul")
    .select("id, modul, minggu, dilakukan")
    .eq("user_id", profil.id)
    .order("dilakukan");
  return (data ?? []) as Penerapan[];
});

/** Catatan harian, terbaru dulu. */
export const getCatatan = cache(async (hariTerakhir = 60) => {
  if (demo.demoAktif()) return connection().then(() => demo.demoCatatan());
  const { supabase, profil, hari } = await getPasien();
  const { data } = await supabase
    .from("catatan_harian")
    .select("id, tanggal, perasaan, keluhan, cemas, catatan")
    .eq("user_id", profil.id)
    .gte("tanggal", tambahHari(hari, -hariTerakhir))
    .order("tanggal", { ascending: false });
  return (data ?? []) as Catatan[];
});

export const getLog = cache(async (batas = 20) => {
  if (demo.demoAktif()) return connection().then(() => demo.demoLog().slice(0, batas));
  const { supabase, profil } = await getPasien();
  const { data } = await supabase
    .from("log_aktivitas")
    .select("id, halaman, aktivitas, perangkat, mulai, durasi_detik")
    .eq("user_id", profil.id)
    .order("mulai", { ascending: false })
    .limit(batas);
  return (data ?? []) as Log[];
});

/** Log sejak waktu tertentu (ISO), terlama dulu. */
export const getLogSejak = cache(async (sejakIso: string) => {
  if (demo.demoAktif()) return connection().then(() => demo.demoLog().filter((l) => Date.parse(l.mulai) >= Date.parse(sejakIso)).reverse());
  const { supabase, profil } = await getPasien();
  const { data } = await supabase
    .from("log_aktivitas")
    .select("mulai, durasi_detik")
    .eq("user_id", profil.id)
    .gte("mulai", sejakIso)
    .order("mulai");
  return (data ?? []) as Pick<Log, "mulai" | "durasi_detik">[];
});

/** Jumlah tugas penerapan per modul untuk minggu tertentu. */
export function hitungPenerapan(rows: Penerapan[], minggu: number) {
  const n = [0, 0, 0, 0];
  for (const r of rows) if (r.minggu === minggu) n[r.modul - 1]++;
  return n;
}

/** Status sesi video: selesai, berjalan (sudah terbuka), atau akan datang. */
export function statusSesi(
  sesi: 1 | 2 | 3,
  mulai: string,
  hari: string,
  progres: SesiVideo[],
): "selesai" | "terbuka" | "akan-datang" {
  if (progres.find((p) => p.sesi === sesi)?.selesai) return "selesai";
  const buka = tambahHari(mulai, [0, 14, 21][sesi - 1]);
  return hari >= buka ? "terbuka" : "akan-datang";
}

/** Persentase perjalanan program: minggu ke-2 dari 4 = 50%. */
export function progresProgram(mulai: string, hari: string) {
  return Math.round((mingguKe(mulai, hari) / 4) * 100);
}
