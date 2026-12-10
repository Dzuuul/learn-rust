/** Bentuk hasil Server Action: error yang bisa ditampilkan ke pengguna dikembalikan, bukan dilempar. */
export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };
