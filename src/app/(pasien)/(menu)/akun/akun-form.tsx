"use client";

import { useActionState } from "react";
import { Field, FormError } from "@/components/field";
import { Button, Glyph } from "@/components/ui";
import { simpanAkun, type AkunState } from "./actions";

/* Formulir "Data diri" (Figma 52:954). Varian admin: "Data akun" tanpa tanggal lahir (Figma 53:615). */
export function AkunForm({
  nama,
  kode,
  whatsapp,
  tanggalLahir,
  admin = false,
}: {
  nama: string;
  kode: string;
  whatsapp: string;
  tanggalLahir: string;
  admin?: boolean;
}) {
  const [state, action, pending] = useActionState<AkunState, FormData>(simpanAkun, {});
  const f = state.fields ?? { nama, whatsapp, tanggal_lahir: tanggalLahir };

  return (
    <form
      action={action}
      className="flex flex-col gap-[18px] rounded-[24px] border border-line bg-card p-5 sm:p-7"
    >
      <div className="flex flex-col gap-0.5">
        <h2 className="t-h3">{admin ? "Data akun" : "Data diri"}</h2>
        {!admin && <p className="t-caption text-ink-muted">Sesuai data saat pendaftaran</p>}
      </div>

      <Field
        id="nama"
        name="nama"
        label={admin ? "Nama" : "Nama lengkap"}
        autoComplete="name"
        required
        minLength={3}
        defaultValue={f.nama}
      />

      <div className={`flex gap-[18px] sm:gap-4 ${admin ? "flex-col-reverse sm:flex-row-reverse" : "flex-col sm:flex-row"}`}>
        <Field
          id="whatsapp"
          name="whatsapp"
          label="Nomor WhatsApp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08xx xxxx xxxx"
          required
          defaultValue={f.whatsapp}
        />
        {/* Hanya-baca: kode diubah oleh petugas lewat database. */}
        <div className="w-full [&_input]:cursor-not-allowed [&_input]:bg-page [&_input]:focus:border-line">
          <Field id="kode" label={admin ? "Kode admin" : "Kode pasien"} value={kode} readOnly aria-readonly />
        </div>
      </div>

      {admin ? (
        <div className="flex flex-col gap-2">
          <p className="t-label">Peran</p>
          <span className="t-label-sm self-start rounded-full bg-violet-100 px-2.5 py-1.5 text-violet-600">
            Peneliti · akses semua data responden
          </span>
        </div>
      ) : (
        <p className="t-caption flex items-start gap-2 text-ink-muted">
          <Glyph name="shield" size={14} className="mt-[3px] text-ink-muted" />
          Nama lengkap dan kode pasien dipakai untuk masuk. Kode pasien hanya dapat diubah oleh
          petugas.
        </p>
      )}

      {!admin && <Field
        id="tanggal_lahir"
        name="tanggal_lahir"
        label="Tanggal lahir"
        type="date"
        autoComplete="bday"
        required
        min="1900-01-01"
        defaultValue={f.tanggal_lahir}
      />}

      <FormError message={state.error} />
      {state.sukses && (
        <p role="status" className="t-caption w-full rounded-[14px] bg-teal-100 px-3.5 py-3 text-teal-600">
          {state.sukses}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <Button type="reset" variant="ghost" disabled={pending}>
          Batal
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}
