-- 0007 · Hapus tabel lama sesi_video
-- Datanya sudah dipindah ke tontonan_video oleh 0006.
-- PERHATIAN: menghapus permanen tabel sesi_video. Jalankan hanya setelah 0006 dan setelah
-- versi website terbaru sudah online di Vercel. Aman dijalankan berulang kali.

drop table if exists public.sesi_video;
