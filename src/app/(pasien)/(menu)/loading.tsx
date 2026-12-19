/* Kerangka saat halaman pasien dimuat (juga menjadi batas Suspense tiap halaman). */
export default function Memuat() {
  return (
    <div className="flex flex-col gap-3" aria-busy>
      <div className="h-4 w-48 animate-pulse rounded bg-rose-100" />
      <div className="h-12 w-80 max-w-full animate-pulse rounded-xl bg-rose-100/70" />
      <div className="mt-4 h-64 animate-pulse rounded-[28px] bg-card" />
    </div>
  );
}
