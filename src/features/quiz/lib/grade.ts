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

export function gradeAnswer(question: GradableQuestion, choice: number): QuestionResult {
  return {
    correct: choice === question.answer,
    answer: question.answer,
    explanation: question.explanation,
  };
}

export function gradeQuiz(questions: GradableQuestion[], answers: number[]): QuizGrade {
  const results = questions.map((question, index) => gradeAnswer(question, answers[index]));

  return {
    score: results.filter((r) => r.correct).length,
    total: questions.length,
    results,
  };
}
