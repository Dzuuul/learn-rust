import { APP_TIME_ZONE } from "@/lib/constants";

/** Tanggal "YYYY-MM-DD" menurut zona waktu aplikasi. */
export function dayInTimeZone(date: Date = new Date(), timeZone: string = APP_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function previousDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Jumlah hari berturut-turut yang aktif sampai hari ini.
 * Streak dianggap masih hidup jika hari ini belum aktif tetapi kemarin aktif.
 */
export function currentStreak(activeDays: Iterable<string>, today: string): number {
  const days = new Set(activeDays);
  let cursor = days.has(today) ? today : previousDay(today);
  let streak = 0;

  while (days.has(cursor)) {
    streak += 1;
    cursor = previousDay(cursor);
  }

  return streak;
}

/** Rekor hari aktif berturut-turut terpanjang sepanjang masa. */
export function longestStreak(activeDays: Iterable<string>): number {
  const days = [...new Set(activeDays)].sort();
  let best = 0;
  let run = 0;
  days.forEach((day, index) => {
    run = index > 0 && previousDay(day) === days[index - 1] ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}
