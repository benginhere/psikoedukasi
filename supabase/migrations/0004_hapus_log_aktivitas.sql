-- 0004 · Hapus fitur log aktivitas akses
-- Website tidak lagi mencatat halaman yang dibuka. Keaktifan responden kini dihitung dari
-- aktivitas nyata (menonton video, catatan harian, tugas modul).
--
-- PERHATIAN: perintah ini MENGHAPUS PERMANEN semua data log akses yang sudah tersimpan.
-- Jalankan hanya setelah versi website terbaru sudah online di Vercel.
-- Aman dijalankan berulang kali.

drop view if exists public.akses_harian;
drop table if exists public.log_aktivitas;
