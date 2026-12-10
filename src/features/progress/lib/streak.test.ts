import { describe, expect, it } from "vitest";
import { currentStreak, dayInTimeZone, previousDay } from "./streak";

describe("streak", () => {
  it("menghitung hari berturut-turut sampai hari ini", () => {
    expect(
      currentStreak(["2026-12-10", "2026-12-09", "2026-12-08", "2026-12-05"], "2026-12-10"),
    ).toBe(3);
  });

  it("tetap hidup jika hari ini belum aktif tetapi kemarin aktif", () => {
    expect(currentStreak(["2026-12-09", "2026-12-08"], "2026-12-10")).toBe(2);
  });

  it("putus jika kemarin tidak aktif", () => {
    expect(currentStreak(["2026-12-08"], "2026-12-10")).toBe(0);
  });

  it("melewati batas bulan dan tahun", () => {
    expect(previousDay("2027-01-01")).toBe("2026-12-31");
    expect(previousDay("2028-03-01")).toBe("2028-02-29");
  });

  it("memakai zona waktu Asia/Jakarta untuk menentukan tanggal", () => {
    expect(dayInTimeZone(new Date("2026-12-09T18:30:00Z"))).toBe("2026-12-10");
  });
});
