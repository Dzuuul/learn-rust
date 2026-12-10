export type GradableQuestion = {
  answer: number;
  explanation: string;
};

export type QuestionResult = {
  correct: boolean;
  answer: number;
  explanation: string;
};

export type QuizGrade = {
  score: number;
  total: number;
  results: QuestionResult[];
};

export function gradeQuiz(questions: GradableQuestion[], answers: number[]): QuizGrade {
  const results = questions.map((question, index) => ({
    correct: answers[index] === question.answer,
    answer: question.answer,
    explanation: question.explanation,
  }));

  return {
    score: results.filter((r) => r.correct).length,
    total: questions.length,
    results,
  };
}
