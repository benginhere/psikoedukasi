# Psikoedukasi

Website psikoedukasi untuk pasien kanker payudara di wilayah Puskesmas Mlati.
Dibangun dari desain Figma dengan Next.js, Tailwind CSS, dan Supabase, lalu di-deploy ke Vercel.

## Menjalankan di laptop

```powershell
npm install
npm run dev
```

Buka http://localhost:3000. Halaman publik bisa dibuka tanpa Supabase. Fitur Masuk/Daftar butuh langkah di bawah.

### Mode contoh (tanpa Supabase)

Untuk melihat area pasien sebelum Supabase siap, isi `.env.local` dengan `PSIKO_DEMO=1` saja,
lalu jalankan `npm run dev` dan buka http://localhost:3000/beranda. Semua halaman pasien tampil
dengan data contoh "Sari Rahayu", dan http://localhost:3000/admin menampilkan dashboard admin
dengan 30 responden fiktif. Menyimpan data tidak berfungsi di mode ini, dan mode ini
otomatis mati di Vercel (hanya aktif saat `npm run dev`). Hapus baris itu setelah Supabase diatur.

## Menyiapkan Supabase

1. Buat proyek baru di https://supabase.com (region Singapore paling dekat).
2. Buka **SQL Editor**, lalu jalankan berurutan (tempel isinya, klik **Run**):
   - `supabase/migrations/0001_profiles.sql`
   - `supabase/migrations/0002_area_pasien.sql`
   - `supabase/migrations/0006_tontonan_video.sql`
   - `supabase/migrations/0004_hapus_log_aktivitas.sql` (hanya untuk proyek yang dulu sudah
     menjalankan `0003_admin.sql`; menghapus tabel log akses lama)
   - `supabase/migrations/0005_hapus_penerapan_modul.sql` (hanya untuk proyek lama; menghapus
     tabel tugas modul)
   - `supabase/migrations/0007_hapus_sesi_video.sql` (hanya untuk proyek lama, setelah 0006;
     menghapus tabel sesi lama)
3. Salin `.env.example` menjadi `.env.local`, lalu isi:
   - `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dari **Project Settings → API Keys**
   - `SUPABASE_SECRET_KEY` dari tempat yang sama (kunci rahasia, jangan dibagikan)
   - `PATIENT_AUTH_SECRET`: buat dengan perintah di bawah, lalu jangan diubah lagi setelah ada pasien terdaftar
     ```powershell
     node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
     ```
   - Opsional, `NEXT_PUBLIC_VIDEO_URL`: alamat file video MP4. Bila kosong, pemutar menampilkan
     animasi ilustrasi sesuai desain. `NEXT_PUBLIC_VIDEO_CAPTIONS_URL` untuk takarir (.vtt).
4. Hapus `PSIKO_DEMO=1` bila ada, lalu jalankan ulang `npm run dev`.

### Menjadikan akun sebagai admin

Setelah mendaftar lewat website, jalankan di SQL Editor (ganti kodenya):

```sql
update public.profiles set role = 'admin' where kode_pasien = 'ADMIN-01';
```

Setelah itu masuk dengan nama dan kode tersebut; admin langsung diarahkan ke `/admin`.
Dashboard admin hanya bisa dibuka akun berperan admin. Pasien yang membuka `/admin` dialihkan
ke Beranda, dan aturan RLS di database tetap membatasi pasien pada datanya sendiri.

Responden ditandai **Perlu perhatian** bila: cemas ≥ 8 pada minimal 3 dari 5 catatan terakhir,
tidak ada aktivitas ≥ 5 hari (menonton video atau mengisi catatan; atau belum pernah sama
sekali), atau belum mengisi catatan
harian sampai hari ke-4 minggu berjalan. Aturannya ada di `src/lib/admin.ts` (fungsi `ringkas`).

## Deploy ke Vercel

1. Push proyek ini ke GitHub.
2. Di https://vercel.com: **Add New → Project**, pilih repositori ini.
3. Di **Environment Variables**, masukkan semua isi `.env.local`.
4. Klik **Deploy**. Setiap push berikutnya akan otomatis ter-deploy.

## Cara masuk pasien

Sesuai desain, pasien masuk dengan **nama lengkap + kode pasien** (tanpa email/kata sandi).
Di belakang layar, server membuat email dan kata sandi Supabase dari kedua data itu
(lihat `src/lib/patient-auth.ts`). Artinya, siapa pun yang tahu nama dan kode pasien
seseorang bisa masuk ke akunnya, jadi kode pasien sebaiknya tidak mudah ditebak.

## Struktur

| Lokasi | Isi |
|---|---|
| `src/app/page.tsx` | Tidak ada halaman depan: `/` langsung ke Masuk (atau Beranda bila sudah masuk) |
| `src/app/(auth)/masuk`, `daftar` | 01a · Masuk, 01b · Daftar |
| `src/app/(auth)/actions.ts` | Proses masuk, daftar, keluar |
| `src/app/(pasien)/(menu)/beranda` | 02 · Beranda Pasien |
| `src/app/(pasien)/(menu)/modul` | 03 · Modul Saya |
| `src/app/(pasien)/video` | 04 · Pemutar Video (simpan progres tiap 15 detik) |
| `src/app/(pasien)/(menu)/pemantauan` | 05 · Pemantauan |
| `src/app/(pasien)/(menu)/catatan` | 06 · Catatan Harian |
| `src/app/(pasien)/(menu)/jadwal` | 07 · Jadwal Menonton |
| `src/app/(pasien)/(menu)/akun` | Akun Saya |
| `src/app/admin` | 08 · Admin: Ringkasan, Data Responden, Detail Responden, Akun |
| `src/lib/admin.ts` | Data semua responden dan aturan "Perlu perhatian" |
| `src/lib/program.ts` | Isi modul, target menonton 3-2-2-3 kali, dan perhitungan tanggal (WIB) |
| `src/lib/pasien.ts` | Pengambilan data pasien dari Supabase |
| `src/components` | Tombol, kartu modul, kolom formulir, logo |
| `src/app/globals.css` | Token warna dan gaya teks dari Figma |
| `src/proxy.ts` | Menjaga halaman pasien/admin agar hanya bisa dibuka setelah masuk |
| `supabase/migrations` | Struktur tabel database dan aturan keamanan (RLS) |
