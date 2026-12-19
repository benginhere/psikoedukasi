"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/* Mencatat halaman yang dibuka dan berapa lama dibuka (dikirim ke /api/log).
   Waktu hanya dihitung saat tab terlihat. */
export function PencatatAktivitas() {
  const path = usePathname();

  useEffect(() => {
    let id: number | null = null;
    let aktifSejak = document.visibilityState === "visible" ? Date.now() : 0;
    let total = 0;
    let terkirim = false;

    // Ditunda sebentar: kunjungan sekejap (mis. langsung dialihkan) tidak dicatat, dan saat
    // pengembangan React menjalankan efek dua kali — tanpa jeda itu muncul baris ganda berdurasi 0.
    const tunda = window.setTimeout(() => {
      fetch("/api/log", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ halaman: path }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          id = d?.id ?? null;
        })
        .catch(() => {});
    }, 500);

    const hitung = () => {
      if (aktifSejak) total += Date.now() - aktifSejak;
      aktifSejak = 0;
    };
    const kirim = () => {
      hitung();
      if (id == null || terkirim) return;
      terkirim = true;
      navigator.sendBeacon(
        "/api/log",
        new Blob([JSON.stringify({ id, durasi: Math.round(total / 1000) })], {
          type: "application/json",
        }),
      );
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        aktifSejak = Date.now();
        terkirim = false;
      } else {
        kirim();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", kirim);
    return () => {
      window.clearTimeout(tunda);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", kirim);
      kirim();
    };
  }, [path]);

  return null;
}
