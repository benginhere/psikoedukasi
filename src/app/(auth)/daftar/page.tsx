import type { Metadata } from "next";
import { BrandPanel } from "@/components/brand-panel";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Daftar · Psikoedukasi" };

/* Halaman 01b · Daftar, Figma node 36:456 */
export default function DaftarPage() {
  return (
    <>
      <BrandPanel
        title="Langkah pertama menuju hati yang"
        emphasis="lebih tenang"
        body="Satu video interaktif berisi 4 modul, ditonton 2–3 kali selama 4 minggu, dengan pemantauan mingguan dari rumah."
      />
      <main className="flex flex-1 items-center justify-center px-6 py-14 sm:px-20">
        <RegisterForm />
      </main>
    </>
  );
}
