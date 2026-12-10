type Options = {
  limit: number;
  windowMs: number;
  now?: () => number;
};

/**
 * Sliding-window rate limiter di memori. Cukup untuk satu instance aplikasi;
 * jika nanti di-scale ke banyak instance, ganti dengan penyimpanan bersama (mis. Postgres/Redis).
 */
export class RateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly now: () => number;

  constructor({ limit, windowMs, now = Date.now }: Options) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.now = now;
  }

  /** Mengembalikan true jika request boleh diproses (dan mencatatnya). */
  consume(key: string): boolean {
    const now = this.now();
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);

    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }

    recent.push(now);
    this.hits.set(key, recent);
    this.pruneIfLarge(now);
    return true;
  }

  private pruneIfLarge(now: number) {
    if (this.hits.size < 10_000) return;
    for (const [key, times] of this.hits) {
      if (times.every((t) => now - t >= this.windowMs)) this.hits.delete(key);
    }
  }
}
