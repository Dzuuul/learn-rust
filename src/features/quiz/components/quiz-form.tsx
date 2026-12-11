"use client";

import { CheckIcon, Volume2Icon, VolumeXIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { InlineMarkdown } from "@/components/inline-markdown";
import { Button } from "@/components/ui/button";
import { celebrate } from "@/features/motion/lib/celebrate";
import { prefersReducedMotion } from "@/features/motion/lib/gsap";
import { announceReward } from "@/features/rewards/components/announce-reward";
import { cn } from "@/lib/utils";
import { checkAnswer, submitQuiz } from "../actions";
import { playAnswerSound, primeSound, useQuizSound, vibrateAnswer } from "../lib/feedback";
import type { QuestionResult, QuizGrade } from "../lib/grade";
import type { PublicQuestion } from "../types";

type Props = {
  moduleId: string;
  questions: PublicQuestion[];
  nextHref?: string;
  nextLabel?: string;
};

type Answered = { choice: number; result: QuestionResult };

/**
 * Kuis yang dinilai per pertanyaan: begitu satu pilihan diklik, server memeriksanya dan
 * pertanyaan itu terkunci. Setelah semua terjawab, skornya dikirim sekali untuk dicatat.
 */
export function QuizForm({ moduleId, questions, nextHref, nextLabel }: Props) {
  const empty = () => questions.map((): Answered | undefined => undefined);
  const [answered, setAnswered] = useState(empty);
  const [checking, setChecking] = useState<{ question: number; option: number } | null>(null);
  const [questionError, setQuestionError] = useState<{ question: number; message: string } | null>(
    null,
  );
  const [streak, setStreak] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [grade, setGrade] = useState<QuizGrade | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [sound, setSound] = useQuizSound();
  const scoreCard = useRef<HTMLDivElement>(null);

  const done = answered.filter(Boolean).length;
  const correct = answered.filter((a) => a?.result.correct).length;
  const perfect = grade !== null && grade.score === grade.total;

  useEffect(() => {
    if (!grade || !scoreCard.current) return;
    scoreCard.current.scrollIntoView({
      block: "center",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    if (grade.score === grade.total) celebrate(scoreCard.current, 64);
  }, [grade]);

  async function finish(choices: number[]) {
    setSaving(true);
    setSaveError(null);
    try {
      const result = await submitQuiz(moduleId, choices);
      if (result.ok) {
        setGrade(result.data);
        if (result.data.reward) announceReward(result.data.reward, "Kuis selesai.");
      } else {
        setSaveError(result.error);
      }
    } catch {
      setSaveError("Skor belum tersimpan karena koneksi terputus.");
    } finally {
      setSaving(false);
    }
  }

  async function choose(question: number, option: number, origin: HTMLElement) {
    if (checking || answered[question]) return;
    if (sound) primeSound();
    setChecking({ question, option });
    setQuestionError(null);

    let result: QuestionResult;
    try {
      const response = await checkAnswer(moduleId, question, option);
      if (!response.ok) throw new Error(response.error);
      result = response.data;
    } catch (error) {
      setChecking(null);
      setQuestionError({
        question,
        message:
          error instanceof Error && error.message
            ? `${error.message} Pilih lagi untuk mencoba.`
            : "Jawaban belum terperiksa. Periksa koneksi, lalu pilih lagi.",
      });
      return;
    }

    const nextStreak = result.correct ? streak + 1 : 0;
    const next = answered.map((a, i) => (i === question ? { choice: option, result } : a));
    setChecking(null);
    setAnswered(next);
    setStreak(nextStreak);
    setAnnouncement(
      `Pertanyaan ${question + 1}: ${result.correct ? "benar" : "belum tepat"}.` +
        (nextStreak >= 2 ? ` ${nextStreak} benar berturut-turut.` : ""),
    );

    if (sound) playAnswerSound(result.correct, nextStreak);
    vibrateAnswer(result.correct);
    if (result.correct) celebrate(origin, 20 + Math.min(nextStreak, 5) * 6);

    if (next.every(Boolean)) void finish(next.map((a) => a!.choice));
  }

  function retry() {
    setAnswered(empty());
    setGrade(null);
    setStreak(0);
    setSaveError(null);
    setQuestionError(null);
    setAnnouncement("");
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  return (
    <div>
      <div className="sticky top-14 z-30 -mx-4 mb-8 border-b bg-background/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-b-xl sm:border-x">
        <div className="flex items-center gap-3">
          <p className="text-sm font-semibold tabular-nums">
            {done} dari {questions.length} dijawab, {correct} benar
          </p>
          {streak >= 2 && (
            <span
              key={streak}
              className="animate-pop rounded-full bg-signal px-2.5 py-0.5 text-sm font-bold text-signal-foreground"
            >
              {streak} benar beruntun
            </span>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="ml-auto size-8"
            aria-pressed={sound}
            aria-label="Suara efek"
            title={sound ? "Matikan suara efek" : "Nyalakan suara efek"}
            onClick={() => setSound(!sound)}
          >
            {sound ? <Volume2Icon /> : <VolumeXIcon />}
          </Button>
        </div>
        <ol aria-hidden className="mt-2 flex gap-1">
          {answered.map((a, i) => (
            <li
              key={i}
              className={cn(
                "h-2 flex-1 rounded-full bg-foreground/10 transition-colors duration-300",
                checking?.question === i && "animate-pulse bg-foreground/40",
                a?.result.correct && "bg-verdigris",
                a && !a.result.correct && "bg-oxide",
              )}
            />
          ))}
        </ol>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <ol className="space-y-10">
        {questions.map((question, qIndex) => {
          const answer = answered[qIndex];
          const result = answer?.result;
          return (
            <li key={qIndex}>
              <fieldset disabled={answer !== undefined} aria-busy={checking?.question === qIndex}>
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
                    const pending = checking?.question === qIndex && checking.option === oIndex;
                    const chosen = answer?.choice === oIndex || pending;
                    const isAnswer = result?.answer === oIndex;
                    return (
                      <label
                        key={oIndex}
                        className={cn(
                          "flex items-start gap-3 rounded-lg border-2 px-4 py-3 transition-[border-color,background-color,translate,box-shadow,opacity] duration-300 ease-(--ease-back) has-[:focus-visible]:outline-2",
                          !result &&
                            "cursor-pointer hover:-translate-y-0.5 hover:border-foreground/50",
                          pending && "-translate-y-0.5 animate-pulse border-foreground",
                          result &&
                            isAnswer &&
                            "border-verdigris bg-verdigris/10 shadow-[0_4px_0_0_var(--verdigris)]",
                          result && chosen && !isAnswer && "animate-shake border-oxide bg-oxide/10",
                          result && !chosen && !isAnswer && "opacity-55",
                        )}
                      >
                        <input
                          type="radio"
                          name={`q-${qIndex}`}
                          className="mt-1 accent-primary"
                          checked={chosen}
                          onChange={(event) => {
                            const label = event.currentTarget.closest("label");
                            if (label) void choose(qIndex, oIndex, label);
                          }}
                        />
                        <InlineMarkdown text={option} className="flex-1" />
                        {pending && (
                          <span className="text-sm text-muted-foreground">memeriksa…</span>
                        )}
                        {result && isAnswer && (
                          <CheckIcon
                            className="animate-pop size-5 shrink-0 text-verdigris"
                            aria-label="jawaban benar"
                          />
                        )}
                        {result && chosen && !isAnswer && (
                          <XIcon
                            className="animate-pop size-5 shrink-0 text-oxide"
                            aria-label="jawabanmu"
                          />
                        )}
                      </label>
                    );
                  })}
                </div>
                {questionError?.question === qIndex && (
                  <p role="alert" className="animate-shake mt-3 text-sm text-destructive">
                    {questionError.message}
                  </p>
                )}
                {result && (
                  <div
                    className={cn(
                      "animate-line-in mt-3 border-l-4 pl-4",
                      result.correct ? "border-verdigris" : "border-oxide",
                    )}
                  >
                    <p className="font-semibold">{result.correct ? "Benar!" : "Belum tepat."}</p>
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

      {saving && <p className="mt-10 text-muted-foreground">Menyimpan skor…</p>}
      {saveError && (
        <div className="mt-10 space-y-3">
          <p role="alert" className="text-sm text-destructive">
            {saveError}
          </p>
          <Button type="button" onClick={() => finish(answered.map((a) => a!.choice))}>
            Simpan skor lagi
          </Button>
        </div>
      )}

      {grade && (
        <div
          ref={scoreCard}
          aria-live="polite"
          className="animate-line-in relative mt-12 overflow-hidden rounded-xl border-2 border-foreground bg-card px-5 py-4 shadow-[0_6px_0_0_var(--foreground)]"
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
            {perfect
              ? "Semua jawaban benar."
              : "Baca lagi penjelasan jawaban yang belum tepat, lalu coba lagi jika perlu."}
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
    </div>
  );
}
