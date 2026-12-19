"use server";

import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import {
  normalizeKode,
  patientEmail,
  patientPassword,
} from "@/lib/patient-auth";

export type FormState = {
  error?: string;
  fields?: Record<string, string>;
};

const KODE_RE = /^[A-Z0-9-]{2,20}$/;

function read(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function masuk(_prev: FormState, formData: FormData): Promise<FormState> {
  const nama = read(formData, "nama");
  const kode = normalizeKode(read(formData, "kode"));
  const fields = { nama, kode };

  if (!nama || !kode) {
    return { error: "Isi nama lengkap dan kode pasien.", fields };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: patientEmail(kode),
    password: patientPassword(kode, nama),
  });

  if (error || !data.user) {
    return {
      error:
        "Nama atau kode pasien tidak cocok. Periksa kembali, atau hubungi petugas Puskesmas.",
      fields,
    };
  }

  // Admin (peneliti/petugas) langsung ke dashboard admin.
  const { data: profil } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single<{ role: string }>();
  redirect(profil?.role === "admin" ? "/admin" : "/beranda");
}

export async function daftar(_prev: FormState, formData: FormData): Promise<FormState> {
  const nama = read(formData, "nama").replace(/\s+/g, " ");
  const kode = normalizeKode(read(formData, "kode"));
  const whatsapp = read(formData, "whatsapp").replace(/[^\d+]/g, "");
  const tanggalLahir = read(formData, "tanggal_lahir");
  const fields = { nama, kode, whatsapp: read(formData, "whatsapp"), tanggal_lahir: tanggalLahir };

  if (nama.length < 3) return { error: "Tulis nama lengkap Anda.", fields };
  if (!KODE_RE.test(kode))
    return { error: "Kode pasien tidak valid. Contoh yang benar: R-07.", fields };
  if (!/^(\+62|62|0)8\d{7,12}$/.test(whatsapp))
    return { error: "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.", fields };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalLahir))
    return { error: "Isi tanggal lahir Anda.", fields };

  const admin = createAdminClient();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: patientEmail(kode),
    password: patientPassword(kode, nama),
    email_confirm: true,
    user_metadata: { nama },
  });

  if (createError || !created.user) {
    const taken =
      createError?.code === "email_exists" || /already/i.test(createError?.message ?? "");
    return {
      error: taken
        ? "Kode pasien ini sudah terdaftar. Silakan masuk, atau hubungi petugas bila bukan milik Anda."
        : "Pendaftaran gagal. Coba lagi beberapa saat lagi.",
      fields,
    };
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.user.id,
    nama,
    kode_pasien: kode,
    whatsapp,
    tanggal_lahir: tanggalLahir,
  });

  if (profileError) {
    // Batalkan akun agar pasien bisa mencoba lagi dengan kode yang sama.
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: "Pendaftaran gagal. Coba lagi beberapa saat lagi.", fields };
  }

  const supabase = await createClient();
  await supabase.auth.signInWithPassword({
    email: patientEmail(kode),
    password: patientPassword(kode, nama),
  });
  redirect("/beranda");
}

export async function keluar() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/masuk");
}
