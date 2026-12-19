import { redirect } from "next/navigation";

/* Tidak ada halaman depan: pengunjung langsung diarahkan ke halaman Masuk.
   (Proxy biasanya sudah mengalihkan lebih dulu, termasuk ke Beranda bila sudah masuk.) */
export default function Home() {
  redirect("/masuk");
}
