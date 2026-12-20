-- 0006 · Tontonan video per hari
-- Aturan baru: satu paket video (4 modul) ditonton 3-2-2-3 kali per minggu selama 4 minggu.
-- Satu baris = satu hari menonton. Dihitung "ditonton" bila >= 90% video sudah diputar hari itu.
-- Aman dijalankan berulang kali. Jalankan SEBELUM versi website baru online.

create table if not exists public.tontonan_video (
  id              bigint generated always as identity primary key,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  tanggal         date not null,
  posisi_detik    integer not null default 0 check (posisi_detik >= 0),
  ditonton_detik  integer not null default 0 check (ditonton_detik >= 0),
  selesai         boolean not null default false,
  diperbarui      timestamptz not null default now(),
  unique (user_id, tanggal)
);

-- RLS: pasien hanya melihat dan menulis datanya sendiri; admin/peneliti membaca semua.
alter table public.tontonan_video enable row level security;
drop policy if exists "baca milik sendiri atau admin" on public.tontonan_video;
create policy "baca milik sendiri atau admin" on public.tontonan_video for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists "tulis milik sendiri" on public.tontonan_video;
create policy "tulis milik sendiri" on public.tontonan_video for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "ubah milik sendiri" on public.tontonan_video;
create policy "ubah milik sendiri" on public.tontonan_video for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, insert, update on public.tontonan_video to authenticated;
grant all on public.tontonan_video to service_role;

-- Pindahkan data lama (tabel sesi_video) bila masih ada: setiap sesi menjadi satu hari tontonan.
do $$
begin
  if to_regclass('public.sesi_video') is not null then
    insert into public.tontonan_video (user_id, tanggal, posisi_detik, ditonton_detik, selesai, diperbarui)
    select user_id, (diperbarui at time zone 'Asia/Jakarta')::date, posisi_detik, ditonton_detik, selesai, diperbarui
    from public.sesi_video
    on conflict (user_id, tanggal) do nothing;
  end if;
end $$;
