import { Logo } from "@/components/ui";

/* Panel merah di kiri halaman Masuk/Daftar. */
export function BrandPanel({
  title,
  emphasis,
  body,
}: {
  title: string;
  emphasis: string;
  body: string;
}) {
  return (
    <aside className="relative flex shrink-0 flex-col justify-between gap-10 overflow-hidden bg-rose-600 px-6 py-8 text-on-brand sm:px-14 sm:py-12 lg:min-h-screen lg:w-[620px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/auth/panel-circle-1.svg"
        alt=""
        className="pointer-events-none absolute top-[-180px] left-[300px] size-[520px] max-w-none"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/auth/panel-circle-2.svg"
        alt=""
        className="pointer-events-none absolute top-[560px] left-[-140px] size-[360px] max-w-none"
      />
      <div className="relative">
        <Logo onBrand />
      </div>
      <div className="relative flex flex-col gap-6 max-lg:hidden">
        <Illustration />
        <p className="t-h2">
          {title} <em>{emphasis}</em>.
        </p>
        <p className="t-body-lg opacity-90">{body}</p>
      </div>
      <p className="t-caption relative opacity-80 max-lg:hidden">
        Media psikoedukasi berbasis web · penelitian skripsi
      </p>
    </aside>
  );
}

/* Ilustrasi 2D (Figma 36:408), kotak 508 × 300 */
function Illustration() {
  const art = (src: string, l: number, t: number, s: number) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className="absolute max-w-none"
      style={{ left: l, top: t, width: s, height: s }}
    />
  );
  return (
    <div className="relative h-[300px] w-full overflow-hidden rounded-[28px] bg-rose-100" aria-hidden>
      {art("/auth/ill-sun.svg", 340, -60, 200)}
      {art("/auth/ill-hill-left.svg", -100, 170, 380)}
      {art("/auth/ill-hill-right.svg", 330, 170, 240)}
      <div className="absolute top-[170px] left-[140px] h-[140px] w-[120px] rounded-[60px] bg-rose-600" />
      {art("/auth/ill-head-1.svg", 163, 104, 74)}
      <div className="absolute top-[180px] left-[270px] h-[130px] w-[110px] rounded-[55px] bg-violet-600" />
      {art("/auth/ill-head-2.svg", 292, 120, 66)}
      <span className="absolute top-[60px] left-[232px] flex size-11 items-center justify-center rounded-full bg-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/heart-pulse.svg" alt="" width={22} height={22} />
      </span>
    </div>
  );
}
