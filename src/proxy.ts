import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/* Halaman yang hanya boleh dibuka setelah masuk. */
const PROTECTED = ["/beranda", "/modul", "/video", "/pemantauan", "/catatan", "/jadwal", "/akun", "/admin"];
const AUTH_PAGES = ["/masuk", "/daftar"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Supabase belum diatur (.env.local kosong): halaman publik tetap bisa dibuka.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    },
  );

  // Memperbarui sesi bila perlu, sekaligus memeriksa apakah pengguna sudah masuk.
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;
  const path = request.nextUrl.pathname;

  // Tidak ada halaman depan: langsung ke Masuk, atau ke Beranda bila sudah masuk.
  if (path === "/") {
    const url = request.nextUrl.clone();
    url.pathname = signedIn ? "/beranda" : "/masuk";
    return NextResponse.redirect(url);
  }
  if (!signedIn && PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/masuk";
    return NextResponse.redirect(url);
  }
  if (signedIn && AUTH_PAGES.includes(path)) {
    const url = request.nextUrl.clone();
    url.pathname = "/beranda";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|landing/|auth/|media/|.*\\.svg$).*)"],
};
