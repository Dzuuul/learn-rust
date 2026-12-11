"use client";

import { PlayIcon, Share2Icon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CourseMark } from "@/features/curriculum/components/course-mark";
import { RunError } from "@/features/exercises/components/browser-workspace";
import { CodeEditor } from "@/features/runner/components/code-editor";
import { RunOutput } from "@/features/runner/components/run-output";
import { cn } from "@/lib/utils";
import { isPlaygroundLanguage, LANGUAGES } from "../languages";
import { decodeCode, encodeCode, readSharedParam, SHARE_PARAM } from "../lib/share-code";
import type { PlaygroundLanguage } from "../paths";

const LANGUAGE_PARAM = "bahasa";
const LANGUAGE_KEY = "playground:bahasa";
/** Kunci lama, saat playground hanya untuk Rust. */
const LEGACY_RUST_KEY = "playground:kode";
const codeKey = (language: PlaygroundLanguage) => `playground:kode:${language}`;

function savedCode(language: PlaygroundLanguage): string {
  return (
    localStorage.getItem(codeKey(language)) ??
    (language === "rust" ? localStorage.getItem(LEGACY_RUST_KEY) : null) ??
    LANGUAGES[language].templates[0].code
  );
}

/** Tautan bagikan menang, lalu ?bahasa= di alamat, lalu pilihan terakhir di browser ini. */
function initialLanguage(): PlaygroundLanguage {
  const shared = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  if (shared.has(SHARE_PARAM)) {
    const language = shared.get(LANGUAGE_PARAM);
    // Tautan lama tanpa bahasa berasal dari playground yang hanya untuk Rust.
    return isPlaygroundLanguage(language) ? language : "rust";
  }
  const fromUrl = new URLSearchParams(window.location.search).get(LANGUAGE_PARAM);
  if (isPlaygroundLanguage(fromUrl)) return fromUrl;
  const saved = localStorage.getItem(LANGUAGE_KEY);
  return isPlaygroundLanguage(saved) ? saved : "rust";
}

/** Hanya dirender di browser (lihat playground-lazy), jadi aman membaca localStorage. */
export function Playground() {
  const [editor, setEditor] = useState(() => {
    const language = initialLanguage();
    return { language, code: savedCode(language) };
  });
  const [output, setOutput] = useState<ReactNode>(null);
  const [running, setRunning] = useState(false);
  // Hasil dari bahasa sebelumnya diabaikan bila pelajar sudah berganti bahasa.
  const runId = useRef(0);
  const picker = useRef<HTMLDivElement>(null);
  const { language, code } = editor;
  const spec = LANGUAGES[language];

  useEffect(() => {
    const shared = readSharedParam(window.location.hash);
    if (!shared) return;
    decodeCode(shared)
      .then((value) => setEditor((current) => ({ ...current, code: value })))
      .catch(() => toast.error("Tautan kode tidak valid atau terpotong."));
  }, []);

  // Di layar sempit deretan bahasa bisa digeser: pastikan bahasa yang aktif terlihat.
  useEffect(() => {
    const row = picker.current;
    const active = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && active)
      row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, [language]);

  function updateCode(value: string) {
    setEditor({ language, code: value });
    localStorage.setItem(codeKey(language), value);
  }

  function selectLanguage(next: PlaygroundLanguage) {
    if (next === language) return;
    runId.current++;
    setRunning(false);
    setOutput(null);
    setEditor({ language: next, code: savedCode(next) });
    localStorage.setItem(LANGUAGE_KEY, next);
    window.history.replaceState(null, "", `${window.location.pathname}?${LANGUAGE_PARAM}=${next}`);
  }

  function loadTemplate(id: string) {
    const template = spec.templates.find((t) => t.id === id);
    if (template) updateCode(template.code);
  }

  async function execute() {
    const id = ++runId.current;
    setRunning(true);
    let view: ReactNode;
    try {
      view = await spec.run(code);
    } catch {
      view = <RunError message="Kode gagal dijalankan. Muat ulang halaman lalu coba lagi." />;
    }
    if (id !== runId.current) return;
    setOutput(view);
    setRunning(false);
  }

  async function share() {
    const hash = `${SHARE_PARAM}=${await encodeCode(code)}&${LANGUAGE_PARAM}=${language}`;
    const url = `${window.location.origin}${window.location.pathname}?${LANGUAGE_PARAM}=${language}#${hash}`;
    window.history.replaceState(null, "", url);
    await navigator.clipboard.writeText(url);
    toast.success("Tautan disalin. Siapa pun yang membukanya akan melihat kode ini.");
  }

  return (
    <div className="space-y-5">
      <div>
        <div
          ref={picker}
          role="group"
          aria-label="Bahasa"
          className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {Object.entries(LANGUAGES).map(([id, item]) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === language}
              onClick={() => selectLanguage(id as PlaygroundLanguage)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border-2 py-1 pr-3.5 pl-1 text-sm font-semibold transition-[background-color,border-color,translate] duration-300 ease-(--ease-back)",
                id === language
                  ? "border-foreground bg-foreground text-background"
                  : "border-foreground/20 hover:-translate-y-0.5 hover:border-foreground/60",
              )}
            >
              <CourseMark
                title={item.label}
                logo={item.logo}
                className="size-7 border shadow-none"
              />
              {item.label}
            </button>
          ))}
        </div>
        <p className="mt-2 max-w-[75ch] text-sm text-muted-foreground">
          Untuk {spec.courses}. {spec.note}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={execute} disabled={running}>
              <PlayIcon />
              {running ? "Menjalankan…" : "Jalankan"}
            </Button>
            <Button variant="outline" onClick={share}>
              <Share2Icon />
              Bagikan
            </Button>
            <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
              Contoh
              <select
                key={language}
                className="h-8 max-w-44 rounded-md border bg-background px-2 text-foreground"
                defaultValue=""
                onChange={(event) => loadTemplate(event.target.value)}
              >
                <option value="" disabled>
                  Pilih…
                </option>
                {spec.templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <CodeEditor
            key={language}
            value={code}
            onChange={updateCode}
            onRun={execute}
            language={spec.editor}
            label={`Editor playground ${spec.label}`}
            height="min(65dvh, 36rem)"
          />
          <p className="text-xs text-muted-foreground">
            Ctrl/Cmd + Enter untuk menjalankan. Kode setiap bahasa tersimpan otomatis di browser
            ini.
          </p>
          {spec.sample && (
            <details className="rounded-lg border bg-card">
              <summary className="cursor-pointer px-4 py-2 text-sm font-semibold">
                Lihat data contoh yang sudah dimuat
              </summary>
              <pre className="max-h-72 overflow-auto border-t px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
                {spec.sample}
              </pre>
            </details>
          )}
        </div>
        <div className="min-w-0" aria-live="polite" aria-busy={running}>
          {running && language === "rust" ? (
            <RunOutput state={{ status: "running" }} />
          ) : running ? (
            <p className="animate-pulse rounded-lg border bg-code px-4 py-3 text-sm text-muted-foreground">
              Menjalankan…
            </p>
          ) : (
            (output ?? (
              <div className="grid h-full min-h-40 place-items-center rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                Hasilnya akan tampil di sini.
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
