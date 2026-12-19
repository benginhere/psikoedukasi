-- Data area pasien. Jalankan setelah 0001_profiles.sql.

-- Tanggal mulai program (Sesi 1). Minggu ke-n dihitung dari tanggal ini.
alter table public.profiles
  add column if not exists mulai_program date not null default (now() at time zone 'Asia/Jakarta')::date;

-- Pasien boleh mengubah data dirinya sendiri (nama, WhatsApp, tanggal lahir).
-- Kode pasien, peran, dan tanggal mulai hanya diubah lewat server/admin (lihat trigger di bawah).
drop policy if exists "profil: ubah milik sendiri" on public.profiles;
create policy "profil: ubah milik sendiri"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create or replace function public.lindungi_kolom_profil()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.is_admin() then
    if new.kode_pasien is distinct from old.kode_pasien
       or new.role is distinct from old.role
       or new.mulai_program is distinct from old.mulai_program then
      raise exception 'Kolom ini hanya dapat diubah oleh petugas.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists lindungi_kolom_profil on public.profiles;
create trigger lindungi_kolom_profil
  before update on public.profiles
  for each row execute function public.lindungi_kolom_profil();

-- Progres menonton video per sesi (Sesi 1 = minggu 1, Sesi 2 = minggu 3, Sesi 3 = minggu 4).
create table if not exists public.sesi_video (
  user_id         uuid not null references public.profiles (id) on delete cascade,
  sesi            smallint not null check (sesi between 1 and 3),
  posisi_detik    integer not null default 0 check (posisi_detik >= 0),
  ditonton_detik  integer not null default 0 check (ditonton_detik >= 0),
  selesai         boolean not null default false,
  diperbarui      timestamptz not null default now(),
  primary key (user_id, sesi)
);

-- Tugas penerapan modul: satu baris setiap kali pasien menandai tugas sudah dilakukan.
create table if not exists public.penerapan_modul (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  modul       smallint not null check (modul between 1 and 4),
  minggu      smallint not null check (minggu between 1 and 4),
  dilakukan   timestamptz not null default now()
);
create index if not exists penerapan_modul_user_idx on public.penerapan_modul (user_id, minggu);

-- Catatan keluhan harian (satu per hari, bisa diperbarui di hari yang sama).
create table if not exists public.catatan_harian (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  tanggal     date not null,
  perasaan    smallint not null check (perasaan between 1 and 5),
  keluhan     text[] not null default '{}',
  cemas       smallint not null check (cemas between 0 and 10),
  catatan     text check (char_length(catatan) <= 2000),
  dibuat      timestamptz not null default now(),
  unique (user_id, tanggal)
);

-- Log aktivitas akses (user engagement log), diisi otomatis oleh website.
create table if not exists public.log_aktivitas (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  halaman       text not null,
  aktivitas     text not null,
  perangkat     text,
  mulai         timestamptz not null default now(),
  durasi_detik  integer not null default 0 check (durasi_detik >= 0)
);
create index if not exists log_aktivitas_user_idx on public.log_aktivitas (user_id, mulai desc);

-- RLS: pasien hanya melihat dan menulis datanya sendiri; admin/peneliti membaca semua.
do $$
declare t text;
begin
  foreach t in array array['sesi_video', 'penerapan_modul', 'catatan_harian', 'log_aktivitas'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "baca milik sendiri atau admin" on public.%I', t);
    execute format(
      'create policy "baca milik sendiri atau admin" on public.%I for select to authenticated
         using (user_id = (select auth.uid()) or (select public.is_admin()))', t);
    execute format('drop policy if exists "tulis milik sendiri" on public.%I', t);
    execute format(
      'create policy "tulis milik sendiri" on public.%I for insert to authenticated
         with check (user_id = (select auth.uid()))', t);
    execute format('drop policy if exists "ubah milik sendiri" on public.%I', t);
    execute format(
      'create policy "ubah milik sendiri" on public.%I for update to authenticated
         using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Pasien boleh membatalkan tanda tugas yang keliru.
drop policy if exists "hapus milik sendiri" on public.penerapan_modul;
create policy "hapus milik sendiri" on public.penerapan_modul for delete to authenticated
  using (user_id = (select auth.uid()));

-- Hak akses Data API (lihat catatan di 0001). Pengguna tanpa login tidak diberi akses.
grant select, insert, update on public.sesi_video, public.catatan_harian, public.log_aktivitas
  to authenticated;
grant select, insert, update, delete on public.penerapan_modul to authenticated;
grant all on public.sesi_video, public.penerapan_modul, public.catatan_harian, public.log_aktivitas
  to service_role;
