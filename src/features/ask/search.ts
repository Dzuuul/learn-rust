/** Pencarian jawaban di dalam materi (BM25). Bukan AI generatif: hasilnya kutipan materi. */
export type Passage = {
  href: string;
  /** Judul pelajaran atau istilah. */
  title: string;
  heading: string | null;
  text: string;
  source: "materi" | "glosarium";
};

const STOPWORDS = new Set(
  (
    "apa itu ini yang di ke dari dan atau untuk dengan adalah pada dalam jika kalau saat agar " +
    "bagaimana gimana cara kenapa mengapa kapan apakah bisa dapat boleh tidak saya aku kamu " +
    "beda bedanya perbedaan antara pakai memakai menggunakan gunakan buat membuat melakukan " +
    "jelaskan maksud arti tolong sih ya dong mencegah cegah menghindari atasi mengatasi " +
    "the is a an of to how what why"
  ).split(" "),
);

/** Istilah Indonesia dan Inggris yang di materi dipakai bergantian. */
const SYNONYMS: Record<string, string> = {
  function: "fungsi",
  variable: "variabel",
  loop: "perulangan",
  ulang: "perulangan",
  larik: "array",
  kueri: "query",
  antrean: "queue",
  index: "indeks",
  borrow: "pinjam",
  kepemilikan: "ownership",
  galat: "error",
  kesalahan: "error",
  expire: "kedaluwarsa",
};

/** Pemotongan imbuhan sederhana; diterapkan sama ke pertanyaan dan materi. */
function stem(word: string): string {
  let w = word.replace(/(?<=.{4})(lah|kah|nya|pun)$/, "");
  w = w.replace(/^(meng|meny|men|mem|me|peng|peny|pen|pem|ber|ter|di)(?=.{4})/, "");
  return w.replace(/(?<=.{4})(kan|an)$/, "");
}

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}_]+/gu) ?? [])
    .filter((word) => !STOPWORDS.has(word))
    .map((word) => stem(SYNONYMS[word] ?? word));
}

export type Answer = Passage & { excerpt: string; score: number };

export function createSearch(passages: Passage[]) {
  const docs = passages.map((passage) => {
    const counts = new Map<string, number>();
    const add = (text: string, weight: number) => {
      for (const t of tokenize(text)) counts.set(t, (counts.get(t) ?? 0) + weight);
    };
    add(passage.title, 3);
    add(passage.heading ?? "", 3);
    add(passage.text, 1);
    const length = [...counts.values()].reduce((sum, n) => sum + n, 0);
    return { passage, counts, length };
  });
  const average = docs.reduce((sum, d) => sum + d.length, 0) / (docs.length || 1);
  const frequency = new Map<string, number>();
  for (const { counts } of docs)
    for (const t of counts.keys()) frequency.set(t, (frequency.get(t) ?? 0) + 1);

  /** `boostHref`: halaman yang sedang dibaca, sedikit diutamakan. */
  return function search(question: string, boostHref = "", limit = 4): Answer[] {
    const terms = [...new Set(tokenize(question))];
    if (terms.length === 0) return [];
    return docs
      .map(({ passage, counts, length }) => {
        let score = 0;
        let matched = 0;
        for (const t of terms) {
          const tf = counts.get(t);
          if (!tf) continue;
          matched++;
          const df = frequency.get(t)!;
          const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
          score += (idf * (tf * 2.2)) / (tf + 1.2 * (0.25 + 0.75 * (length / average)));
        }
        // Kurang dari separuh kata kunci cocok dianggap bukan jawaban.
        if (matched * 2 < terms.length) return null;
        score *= (matched / terms.length) ** 2;
        if (boostHref && passage.href.split("#")[0] === boostHref) score *= 1.25;
        return { ...passage, score, excerpt: excerpt(passage.text, terms) };
      })
      .filter((answer) => answer !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  };
}

const EXCERPT = 240;

/** Potongan teks yang paling banyak memuat kata kunci. */
function excerpt(text: string, terms: string[]): string {
  if (text.length <= EXCERPT) return text;
  const sentences = text.split(/(?<=[.?!:;])\s+/);
  const hits = sentences.map((s) => new Set(tokenize(s).filter((t) => terms.includes(t))).size);
  let result = "";
  for (let i = hits.indexOf(Math.max(...hits)); i < sentences.length; i++) {
    result += (result ? " " : "") + sentences[i];
    if (result.length >= EXCERPT) break;
  }
  return result.length > EXCERPT + 60 ? `${result.slice(0, EXCERPT).trimEnd()}…` : result;
}
