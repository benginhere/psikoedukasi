import type { Metadata } from "next";
import { Suspense } from "react";
import Memuat from "@/app/(pasien)/(menu)/loading";
import { AkunForm } from "@/app/(pasien)/(menu)/akun/akun-form";
import { keluar } from "@/app/(auth)/actions";
import { Card, PageHeader } from "@/components/pasien-ui";
import { Glyph } from "@/components/ui";
import { getAdmin } from "@/lib/admin";

/* 08c · Admin · Akun (Figma 53:615). */
export const metadata: Metadata = { title: "Akun · Admin Psikoedukasi" };

export default function AkunAdminPage() {
  return (
    <Suspense fallback={<Memuat />}>
      <AkunAdminIsi />
    </Suspense>
  );
}

async function AkunAdminIsi() {
  const { profil } = await getAdmin();
  return (
    <>
      <PageHeader
        overline="Akun Admin"
        title="Pengaturan Akun"
        subtitle="Data akun peneliti/petugas yang mengakses dashboard admin."
      />

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <AkunForm
            admin
            nama={profil.nama}
            kode={profil.kode_pasien}
            whatsapp={profil.whatsapp ?? ""}
            tanggalLahir=""
          />
        </div>

        <div className="flex flex-col gap-5 xl:w-[340px] xl:shrink-0">
          <Card className="flex flex-col items-center gap-3 text-center">
            <span className="t-h2 flex size-20 items-center justify-center rounded-full bg-violet-100 text-violet-600">
              {profil.nama.trim().charAt(0).toUpperCase()}
            </span>
            <p className="t-h3">{profil.nama}</p>
            <span className="t-label-sm rounded-full bg-violet-100 px-2.5 py-1 text-violet-600">
              ADMIN · PENELITI
            </span>
          </Card>

          <form action={keluar}>
            <button
              type="submit"
              className="t-label flex w-full items-center justify-center gap-2.5 rounded-[18px] border-[1.5px] border-rose-100 bg-card px-5 py-4 text-rose-700 transition-colors hover:border-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              <Glyph name="lock" size={18} />
              Keluar dari akun
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
