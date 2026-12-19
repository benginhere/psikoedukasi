/* Tata letak bersama halaman 01a · Masuk dan 01b · Daftar (Figma 36:395, 36:456). */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <div className="flex min-h-screen flex-col bg-page lg:flex-row">{children}</div>;
}
