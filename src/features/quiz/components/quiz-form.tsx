"use client";

import { CheckIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { InlineMarkdown } from "@/components/inline-markdown";
import { Button } from "@/components/ui/button";
import { celebrate } from "@/features/motion/lib/celebrate";
import { announceReward } from "@/features/rewards/components/announce-reward";
import { cn } from "@/lib/utils";
import { submitQuiz } from "../actions";
import type { QuizGrade } from "../lib/grade";
import type { PublicQuestion } from "../types";

type Props = {
  moduleId: string;
  questions: PublicQuestion[];
  nextHref?: string;
  nextLabel?: string;
};

export function QuizForm({ moduleId, questions, nextHref, nextLabel }: Props) {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() =>
    questions.map(() => undefined),
  );
  const [grade, setGrade] = useState<QuizGrade | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const unanswered = answers.filter((a) => a === undefined).length;
  const scoreCard = useRef<HTMLDivElement>(null);
  const perfect = grade !== null && grade.score === grade.total;

  useEffect(() => {
    if (perfect && scoreCard.current) celebrate(scoreCard.current, 56);
  }, [grade, perfect]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (unanswered > 0) {
      setError(`Masih ada ${unanswered} pertanyaan yang belum dijawab.`);
      return;
    }
    setPending(true);
    setError(null);
    const result = await submitQuiz(moduleId, answers as number[]);
    setPending(false);
    if (result.ok) {
      setGrade(result.data);
      if (result.data.reward) announceReward(result.data.reward, "Kuis dinilai.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setError(result.error);
    }
  }

  function retry() {
    setGrade(null);
    setAnswers(questions.map(() => undefined));
  }

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      {grade && (
        <div
          ref={scoreCard}
          aria-live="polite"
          className="animate-line-in relative rounded-xl border-2 border-foreground bg-card px-5 py-4 shadow-[0_6px_0_0_var(--foreground)]"
        >
          {perfect && (
            <span aria-hidden className="stamp absolute top-4 right-5 text-2xl text-verdigris">
              SEMPURNA
            </span>
          )}
          <p className="font-display text-4xl font-extrabold">
            Skor: {grade.score}/{grade.total}
          </p>
          <p className="mt-1 text-muted-foreground">
            {grade.score === grade.total
              ? "Semua jawaban benar."
              : "Baca penjelasan di setiap pertanyaan, lalu coba lagi jika perlu."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={retry}>
              Coba lagi
            </Button>
            {nextHref && (
              <Button asChild>
                <Link href={nextHref}>{nextLabel}</Link>
              </Button>
            )}
          </div>
        </div>
      )}

      <ol className="space-y-10">
        {questions.map((question, qIndex) => {
          const result = grade?.results[qIndex];
          return (
            <li key={qIndex}>
              <fieldset disabled={grade !== null}>
                <legend className="text-lg font-semibold">
                  <span className="mr-2 text-muted-foreground tabular-nums">{qIndex + 1}.</span>
                  {question.question}
                </legend>
                {question.code && (
                  <pre className="mt-3 overflow-x-auto rounded-lg border bg-code px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
                    {question.code}
                  </pre>
                )}
                <div className="mt-3 space-y-2">
                  {question.options.map((option, oIndex) => {
                    const chosen = answers[qIndex] === oIndex;
                    const isAnswer = result?.answer === oIndex;
                    return (
                      <label
                        key={oIndex}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-lg border-2 px-4 py-3 transition-[border-color,background-color,translate,box-shadow] duration-300 ease-(--ease-back) has-[:focus-visible]:outline-2",
                          !result && "hover:-translate-y-0.5 hover:border-foreground/50",
                          chosen &&
                            !result &&
                            "-translate-y-0.5 border-foreground shadow-[0_4px_0_0_var(--foreground)]",
                          result && isAnswer && "border-verdigris bg-verdigris/10",
                          result && chosen && !isAnswer && "border-oxide bg-oxide/10",
                        )}
                      >
                        <input
                          type="radio"
                          name={`q-${qIndex}`}
                          className="mt-1 accent-primary"
                          checked={chosen}
                          onChange={() =>
                            setAnswers((prev) =>
                              prev.map((value, i) => (i === qIndex ? oIndex : value)),
                            )
                          }
                        />
                        <InlineMarkdown text={option} className="flex-1" />
                        {result && isAnswer && (
                          <CheckIcon className="size-5 text-verdigris" aria-label="jawaban benar" />
                        )}
                        {result && chosen && !isAnswer && (
                          <XIcon className="size-5 text-oxide" aria-label="jawabanmu" />
                        )}
                      </label>
                    );
                  })}
                </div>
                {result && (
                  <div
                    className={cn(
                      "mt-3 border-l-4 pl-4",
                      result.correct
                        ? "animate-line-in border-verdigris"
                        : "animate-shake border-oxide",
                    )}
                    style={{ "--i": qIndex } as CSSProperties}
                  >
                    <p className="font-semibold">{result.correct ? "Benar." : "Belum tepat."}</p>
                    <InlineMarkdown
                      text={result.explanation}
                      className="mt-1 text-muted-foreground"
                    />
                  </div>
                )}
              </fieldset>
            </li>
          );
        })}
      </ol>

      {!grade && (
        <div className="space-y-3">
          {error && (
            <p key={error} role="alert" className="animate-shake text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Menilai…" : "Kirim jawaban"}
          </Button>
        </div>
      )}
    </form>
  );
}
