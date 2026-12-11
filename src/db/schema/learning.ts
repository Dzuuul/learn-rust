import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

const userId = () =>
  text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/** Pelajaran yang sudah ditandai selesai. `lessonId` = "<kursus>/<modul>/<pelajaran>". */
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: userId(),
    lessonId: text("lesson_id").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

/** Setiap kali pengguna menekan "Periksa" pada latihan. */
export const exerciseSubmissions = pgTable(
  "exercise_submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: userId(),
    exerciseId: text("exercise_id").notNull(),
    code: text("code").notNull(),
    passed: boolean("passed").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("exercise_submissions_user_exercise_idx").on(t.userId, t.exerciseId)],
);

export const quizAttempts = pgTable(
  "quiz_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: userId(),
    moduleId: text("module_id").notNull(),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    answers: jsonb("answers").$type<number[]>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("quiz_attempts_user_module_idx").on(t.userId, t.moduleId)],
);

/** Satu baris per hari aktif (zona waktu Asia/Jakarta), dipakai untuk streak. */
export const dailyActivity = pgTable(
  "daily_activity",
  {
    userId: userId(),
    day: date("day", { mode: "string" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);
