import "server-only";
import { getDb } from "@/db";
import { dailyActivity } from "@/db/schema";
import { dayInTimeZone } from "./lib/streak";

export async function recordActivity(userId: string): Promise<void> {
  await getDb()
    .insert(dailyActivity)
    .values({ userId, day: dayInTimeZone() })
    .onConflictDoNothing();
}
