type Choice = { options: string[]; answer: number };

/** FNV-1a: angka awal yang tetap untuk teks yang sama. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** mulberry32: deret acak yang bisa diulang dari satu angka awal. */
function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], next: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Mengacak urutan pilihan satu kuis saat build, supaya posisi jawaban benar tidak bisa ditebak.
 * Posisi jawaban benar dibagi rata dalam satu kuis (acak murni bisa menumpuk di satu posisi).
 * Hasilnya tetap untuk `seed` yang sama, jadi halaman dan penilaian di server selalu sepakat.
 */
export function shuffleQuiz<T extends Choice>(seed: string, questions: T[]): T[] {
  const next = random(hash(seed));
  const slots = Math.max(0, ...questions.map((q) => q.options.length));
  const positions = shuffle(
    Array.from({ length: slots }, (_, i) => i),
    next,
  );
  const targets = shuffle(
    questions.map((_, i) => positions[i % slots]),
    next,
  );

  return questions.map((question, i) => {
    const options = shuffle(
      question.options.filter((_, index) => index !== question.answer),
      next,
    );
    const answer = targets[i] % question.options.length;
    options.splice(answer, 0, question.options[question.answer]);
    return { ...question, options, answer };
  });
}
