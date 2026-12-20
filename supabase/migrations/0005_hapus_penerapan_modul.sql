-- 0005 · Hapus fitur tugas penerapan modul
-- Pasien tidak lagi menandai tugas modul ("Sudah dilakukan") di website.
--
-- PERHATIAN: perintah ini MENGHAPUS PERMANEN semua data tugas modul yang sudah tersimpan.
-- Jalankan hanya setelah versi website terbaru sudah online di Vercel.
-- Aman dijalankan berulang kali.

drop table if exists public.penerapan_modul;
