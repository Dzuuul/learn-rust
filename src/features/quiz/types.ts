/** Pertanyaan kuis tanpa kunci jawaban, aman dikirim ke browser. */
export type PublicQuestion = {
  question: string;
  code?: string;
  options: string[];
};
