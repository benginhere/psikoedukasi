import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { demoAktif } from "@/lib/demo";

/* Log aktivitas akses. POST { halaman } membuat baris baru dan mengembalikan id;
   POST { id, durasi } memperbarui durasi (detik) baris milik pengguna itu sendiri (RLS). */

const AKTIVITAS: [RegExp, string][] = [
  [/^\/beranda/, "Membuka beranda"],
  [/^\/modul/, "Membuka halaman Modul Saya"],
  [/^\/video/, "Menonton video psikoedukasi"],
  [/^\/pemantauan/, "Membuka dashboard pemantauan"],
  [/^\/catatan/, "Membuka catatan harian"],
  [/^\/jadwal/, "Membuka jadwal sesi"],
  [/^\/akun/, "Membuka pengaturan akun"],
];

function perangkat(ua: string) {
  if (/iPad|Tablet|(Android(?!.*Mobile))/i.test(ua)) return "Tablet";
  if (/Mobi|Android|iPhone/i.test(ua)) return "Ponsel";
  return "Komputer";
}

export async function POST(request: NextRequest) {
  if (demoAktif()) return NextResponse.json({ id: null });
  const body = (await request.json().catch(() => null)) as
    | { halaman?: unknown; id?: unknown; durasi?: unknown }
    | null;
  if (!body) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const userId = auth.claims.sub;

  if (typeof body.id === "number" && typeof body.durasi === "number") {
    const durasi = Math.max(0, Math.min(6 * 3600, Math.round(body.durasi)));
    await supabase
      .from("log_aktivitas")
      .update({ durasi_detik: durasi })
      .eq("id", body.id)
      .eq("user_id", userId);
    return NextResponse.json({ ok: true });
  }

  if (typeof body.halaman !== "string" || !body.halaman.startsWith("/")) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const halaman = body.halaman.slice(0, 200);
  const aktivitas = AKTIVITAS.find(([re]) => re.test(halaman))?.[1] ?? "Membuka website";

  const { data, error } = await supabase
    .from("log_aktivitas")
    .insert({
      user_id: userId,
      halaman,
      aktivitas,
      perangkat: perangkat(request.headers.get("user-agent") ?? ""),
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "gagal" }, { status: 500 });
  return NextResponse.json({ id: data.id });
}
