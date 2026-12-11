-- Semua ID konten kini diawali slug kursus: "ownership/referensi" menjadi "rust/ownership/referensi".
-- Sebelum migrasi ini hanya ada kursus Rust, jadi setiap ID tanpa awalan milik Rust.
-- Aman dijalankan ulang, dan aman jika kode baru sempat menulis baris berawalan sebelum migrasi:
-- baris lama yang sudah punya pasangan berawalan dihapus alih-alih bentrok dengan primary key.
UPDATE "lesson_progress" AS old
SET "lesson_id" = 'rust/' || old."lesson_id"
WHERE old."lesson_id" NOT LIKE 'rust/%'
  AND NOT EXISTS (
    SELECT 1 FROM "lesson_progress" AS migrated
    WHERE migrated."user_id" = old."user_id"
      AND migrated."lesson_id" = 'rust/' || old."lesson_id"
  );
--> statement-breakpoint
DELETE FROM "lesson_progress" WHERE "lesson_id" NOT LIKE 'rust/%';
--> statement-breakpoint
UPDATE "exercise_submissions" SET "exercise_id" = 'rust/' || "exercise_id" WHERE "exercise_id" NOT LIKE 'rust/%';
--> statement-breakpoint
UPDATE "quiz_attempts" SET "module_id" = 'rust/' || "module_id" WHERE "module_id" NOT LIKE 'rust/%';
