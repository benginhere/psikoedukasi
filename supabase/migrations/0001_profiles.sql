-- Profil pasien dan admin. Jalankan di Supabase: SQL Editor → New query → tempel → Run.

create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  nama          text not null,
  kode_pasien   text not null unique,
  whatsapp      text,
  tanggal_lahir date,
  role          text not null default 'pasien' check (role in ('pasien', 'admin')),
  created_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Cek peran admin tanpa memicu RLS berulang pada tabel profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Pasien hanya bisa melihat profilnya sendiri; admin/peneliti melihat semua.
drop policy if exists "profil: baca milik sendiri atau admin" on public.profiles;
create policy "profil: baca milik sendiri atau admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

-- Hanya admin yang boleh mengubah profil lewat aplikasi.
-- Pendaftaran pasien menulis lewat server (kunci rahasia), bukan dari browser.
drop policy if exists "profil: admin ubah" on public.profiles;
create policy "profil: admin ubah"
  on public.profiles for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Hak akses Data API ditulis eksplisit, jadi tetap berfungsi walau opsi
-- "Grant API access to new tables automatically" dimatikan. Pengguna tanpa login (anon)
-- sengaja tidak diberi akses; batas per baris tetap diatur RLS di atas.
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
