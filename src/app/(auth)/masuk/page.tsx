import type { Metadata } from "next";
import { BrandPanel } from "@/components/brand-panel";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk · Psikoedukasi" };

/* Halaman 01a · Masuk, Figma node 36:395 */
export default function MasukPage() {
  return (
    <>
      <BrandPanel
        title="Pelan-pelan, kita hadapi"
        emphasis="bersama"
        body="Lanjutkan menonton video psikoedukasi dan pantau perkembangan Anda setiap minggu."
      />
      <main className="flex flex-1 items-center justify-center px-6 py-14 sm:px-20">
        <LoginForm />
      </main>
    </>
  );
}
