import { describe, expect, it } from "vitest";
import { gradeAnswer, gradeQuiz } from "./grade";

describe("gradeQuiz", () => {
  it("menilai setiap jawaban dan menyertakan penjelasan", () => {
    const grade = gradeQuiz(
      [
        { answer: 1, explanation: "A" },
        { answer: 0, explanation: "B" },
      ],
      [1, 2],
    );
    expect(grade.score).toBe(1);
    expect(grade.total).toBe(2);
    expect(grade.results.map((r) => r.correct)).toEqual([true, false]);
    expect(grade.results[1]).toMatchObject({ answer: 0, explanation: "B" });
  });
});

describe("gradeAnswer", () => {
  it("menilai satu jawaban sama seperti gradeQuiz", () => {
    const question = { answer: 2, explanation: "C" };
    expect(gradeAnswer(question, 2)).toEqual({ correct: true, answer: 2, explanation: "C" });
    expect(gradeAnswer(question, 0)).toEqual(gradeQuiz([question], [0]).results[0]);
  });
});
