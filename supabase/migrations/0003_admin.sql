-- 0003 · Dashboard admin
-- Jalankan setelah 0002_area_pasien.sql.

-- Ringkasan akses per responden per hari (WIB). Dashboard admin memakai ini agar tidak
-- perlu mengambil seluruh baris log_aktivitas. security_invoker = true membuat view ini
-- tunduk pada RLS log_aktivitas: pasien hanya melihat miliknya, admin melihat semua.
create or replace view public.akses_harian
with (security_invoker = true) as
select
  user_id,
  (mulai at time zone 'Asia/Jakarta')::date as tanggal,
  count(*)::int as jumlah,
  coalesce(sum(durasi_detik), 0)::int as durasi_detik,
  max(mulai) as terakhir
from public.log_aktivitas
group by user_id, (mulai at time zone 'Asia/Jakarta')::date;

grant select on public.akses_harian to authenticated, service_role;

-- Mempercepat pencarian log per responden dan per waktu.
create index if not exists log_aktivitas_user_mulai_idx
  on public.log_aktivitas (user_id, mulai desc);
