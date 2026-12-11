import { sql } from "drizzle-orm";
import { boolean, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";

/**
 * Profil papan peringkat. Ikut papan peringkat bersifat opt-in: hanya baris dengan
 * `visible = true` yang tampil, dan yang tampil hanya nama panggilan, bukan nama asli atau email.
 */
export const leaderboardProfile = pgTable(
  "leaderboard_profile",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    nickname: text("nickname").notNull(),
    visible: boolean("visible").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("leaderboard_profile_nickname_lower_idx").on(sql`lower(${t.nickname})`)],
);
