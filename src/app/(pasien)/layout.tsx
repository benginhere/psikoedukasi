import { PencatatAktivitas } from "@/components/pencatat-aktivitas";

/* Semua halaman pasien: catat aktivitas akses secara otomatis (log keterlibatan). */
export default function PasienLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <PencatatAktivitas />
      {children}
    </>
  );
}
