"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormError } from "@/components/field";
import { Button, Icon } from "@/components/ui";
import { masuk, type FormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(masuk, {});

  return (
    <form action={action} className="flex w-full max-w-[420px] flex-col gap-5">
      <div className="flex flex-col gap-2 pb-1">
        <p className="t-overline text-rose-600">Masuk</p>
        <h1 className="t-h2">Selamat datang kembali</h1>
        <p className="t-body text-ink-muted">
          Masuk dengan nama lengkap dan kode pasien dari petugas.
        </p>
      </div>

      <Field
        id="nama"
        name="nama"
        label="Nama lengkap"
        placeholder="Contoh: Sari Rahayu"
        autoComplete="name"
        required
        defaultValue={state.fields?.nama}
      />
      <Field
        id="kode"
        name="kode"
        label="Kode pasien"
        placeholder="Contoh: R-07"
        autoCapitalize="characters"
        autoComplete="off"
        required
        defaultValue={state.fields?.kode}
      />

      <FormError message={state.error} />

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Memproses…" : "Masuk"}
      </Button>

      <p className="t-body flex justify-center gap-1.5 text-ink-muted">
        Belum punya akun?
        <Link href="/daftar" className="t-label text-rose-700 hover:underline">
          Daftar di sini
        </Link>
      </p>

      <p className="t-caption flex items-center gap-2.5 rounded-[14px] bg-rose-50 px-3.5 py-3 text-ink-muted">
        <Icon src="/icons/shield.svg" size={18} />
        Lupa kode pasien? Hubungi petugas Puskesmas Mlati yang mendampingi Anda.
      </p>
    </form>
  );
}
