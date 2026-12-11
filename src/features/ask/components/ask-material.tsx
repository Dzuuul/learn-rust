"use client";

import { MessageCircleQuestionIcon } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { createSearch, tokenize, type Answer, type Passage } from "../search";

type Search = ReturnType<typeof createSearch>;

// Indeks tiap kursus cukup diunduh sekali selama tab terbuka.
const cache = new Map<string, Promise<Search>>();

function loadSearch(courseSlug: string): Promise<Search> {
  let search = cache.get(courseSlug);
  if (!search) {
    search = fetch(`/belajar/${courseSlug}/tanya.json`).then(async (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return createSearch((await response.json()) as Passage[]);
    });
    search.catch(() => cache.delete(courseSlug));
    cache.set(courseSlug, search);
  }
  return search;
}

type State =
  | { status: "idle" }
  | { status: "searching" }
  | { status: "done"; question: string; answers: Answer[] }
  | { status: "failed" };

type Props = {
  courseSlug: string;
  courseTitle: string;
  /** Halaman yang sedang dibaca. */
  href: string;
};

export function AskMaterial({ courseSlug, courseTitle, href }: Props) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  async function ask(event: FormEvent) {
    event.preventDefault();
    const asked = question.trim();
    if (!asked) return;
    setState({ status: "searching" });
    try {
      const search = await loadSearch(courseSlug);
      setState({ status: "done", question: asked, answers: search(asked, href) });
    } catch {
      setState({ status: "failed" });
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="fixed right-4 bottom-4 z-30 h-11 rounded-full px-4 shadow-lg">
          <MessageCircleQuestionIcon />
          Tanya materi
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Tanya materi {courseTitle}</SheetTitle>
          <SheetDescription>
            Jawabannya dikutip langsung dari materi kursus ini, bukan karangan AI.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={ask} className="flex gap-2 px-4 pb-3">
          <Input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onFocus={() => void loadSearch(courseSlug).catch(() => {})}
            placeholder="Tulis pertanyaanmu"
            aria-label="Pertanyaan"
            maxLength={200}
            autoFocus
          />
          <Button type="submit" disabled={!question.trim() || state.status === "searching"}>
            Cari
          </Button>
        </form>

        <div aria-live="polite" className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          {state.status === "searching" && <p className="text-sm">Mencari…</p>}
          {state.status === "failed" && (
            <p className="text-sm text-destructive">
              Materi gagal dimuat. Periksa koneksimu lalu coba lagi.
            </p>
          )}
          {state.status === "done" && state.answers.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Tidak ada bagian materi yang cocok. Coba kata kunci yang lebih spesifik, misalnya nama
              perintah atau istilahnya.
            </p>
          )}
          {state.status === "done" && state.answers.length > 0 && (
            <ol className="space-y-3">
              {state.answers.map((answer, index) => (
                <li key={index} className="rounded-lg border bg-card p-3">
                  <p className="text-xs text-muted-foreground">
                    {answer.source === "glosarium" ? "Glosarium" : answer.title}
                  </p>
                  <h3 className="font-semibold">
                    <Link
                      href={answer.href}
                      onClick={() => setOpen(false)}
                      className="underline-offset-2 hover:underline"
                    >
                      {answer.source === "glosarium"
                        ? answer.title
                        : (answer.heading ?? answer.title)}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm break-words">
                    <Highlight text={answer.excerpt} question={state.question} />
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Highlight({ text, question }: { text: string; question: string }) {
  const terms = new Set(tokenize(question));
  return text.split(/([\p{L}\p{N}_]+)/u).map((part, index) =>
    tokenize(part).some((t) => terms.has(t)) ? (
      <mark key={index} className="rounded-sm bg-signal/50 text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
