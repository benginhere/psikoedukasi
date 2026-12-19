"use server";

import { revalidatePath } from "next/cache";
import { getPasien } from "@/lib/pasien";
import { normalizeNama, patientPassword } from "@/lib/patient-auth";
import { createAdminClient } from "@/lib/supabase/server";

export type AkunState = {
  error?: string;
  sukses?: string;
  fields?: { nama: string; whatsapp: string; tanggal_lahir: string };
};

function read(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

/** Simpan data diri pasien. Aturan validasi sama dengan pendaftaran (`daftar`). */
export async function simpanAkun(_prev: AkunState, formData: FormData): Promise<AkunState> {
  const { supabase, profil } = await getPasien();

  const nama = read(formData, "nama").replace(/\s+/g, " ");
  const whatsapp = read(formData, "whatsapp").replace(/[^\d+]/g, "");
  const tanggalLahir = read(formData, "tanggal_lahir");
  const fields = { nama, whatsapp: read(formData, "whatsapp"), tanggal_lahir: tanggalLahir };

  if (nama.length < 3) return { error: "Tulis nama lengkap Anda.", fields };
  if (!/^(\+62|62|0)8\d{7,12}$/.test(whatsapp))
    return { error: "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.", fields };
  // Akun admin tidak menyimpan tanggal lahir.
  const admin = profil.role === "admin";
  if (!admin && !/^\d{4}-\d{2}-\d{2}$/.test(tanggalLahir))
    return { error: "Isi tanggal lahir Anda.", fields };

  // Kata sandi Supabase diturunkan dari kode + nama. Bila nama berubah, kata sandi harus ikut
  // diganti lebih dulu; kalau tidak, pasien tidak bisa masuk lagi dengan nama barunya.
  const namaBerubah = normalizeNama(nama) !== normalizeNama(profil.nama);
  const klienAdmin = namaBerubah ? createAdminClient() : null;
  if (klienAdmin) {
    const { error } = await klienAdmin.auth.admin.updateUserById(profil.id, {
      password: patientPassword(profil.kode_pasien, nama),
      user_metadata: { nama },
    });
    if (error) {
      return { error: "Perubahan gagal disimpan. Coba lagi beberapa saat lagi.", fields };
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update(admin ? { nama, whatsapp } : { nama, whatsapp, tanggal_lahir: tanggalLahir })
    .eq("id", profil.id);

  if (error) {
    // Kembalikan kata sandi lama agar nama lama tetap bisa dipakai untuk masuk.
    if (klienAdmin) {
      await klienAdmin.auth.admin.updateUserById(profil.id, {
        password: patientPassword(profil.kode_pasien, profil.nama),
        user_metadata: { nama: profil.nama },
      });
    }
    return { error: "Perubahan gagal disimpan. Coba lagi beberapa saat lagi.", fields };
  }

  revalidatePath("/", "layout");
  return {
    sukses: namaBerubah
      ? `Perubahan disimpan. Mulai sekarang, masuk dengan nama “${nama}” dan kode ${profil.kode_pasien}.`
      : "Perubahan disimpan.",
    fields: { ...fields, whatsapp },
  };
}
