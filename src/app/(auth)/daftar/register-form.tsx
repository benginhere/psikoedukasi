"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormError } from "@/components/field";
import { Button } from "@/components/ui";
import { daftar, type FormState } from "../actions";

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(daftar, {});
  const f = state.fields ?? {};

  return (
    <form action={action} className="flex w-full max-w-[460px] flex-col gap-[18px]">
      <div className="flex flex-col gap-2">
        <p className="t-overline text-rose-600">Daftar</p>
        <h1 className="t-h2">Buat akun Anda</h1>
        <p className="t-body text-ink-muted">
          Cukup isi 4 data di bawah ini. Kode pasien diberikan oleh petugas Puskesmas.
        </p>
      </div>

      <Field
        id="nama"
        name="nama"
        label="Nama lengkap"
        placeholder="Contoh: Sari Rahayu"
        autoComplete="name"
        required
        defaultValue={f.nama}
      />
      <Field
        id="kode"
        name="kode"
        label="Kode pasien"
        placeholder="Diberikan oleh petugas, contoh: R-07"
        autoCapitalize="characters"
        autoComplete="off"
        required
        defaultValue={f.kode}
      />
      <Field
        id="whatsapp"
        name="whatsapp"
        label="Nomor WhatsApp"
        placeholder="08xx xxxx xxxx"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        defaultValue={f.whatsapp}
        hint="Gunakan nomor yang aktif di WhatsApp agar petugas dapat menghubungi Anda."
      />
      <Field
        id="tanggal_lahir"
        name="tanggal_lahir"
        label="Tanggal lahir"
        type="date"
        autoComplete="bday"
        required
        min="1900-01-01"
        defaultValue={f.tanggal_lahir}
      />

      <FormError message={state.error} />

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Memproses…" : "Daftar"}
      </Button>

      <p className="t-body flex justify-center gap-1.5 text-ink-muted">
        Sudah punya akun?
        <Link href="/masuk" className="t-label text-rose-700 hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
