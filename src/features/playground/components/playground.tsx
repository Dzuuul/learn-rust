"use client";

import { PlayIcon, Share2Icon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/features/runner/components/code-editor";
import { RunOutput } from "@/features/runner/components/run-output";
import { useRunner } from "@/features/runner/hooks/use-runner";
import { decodeCode, encodeCode, readSharedParam, SHARE_PARAM } from "../lib/share-code";
import { DEFAULT_TEMPLATE, TEMPLATES } from "../templates";

const STORAGE_KEY = "playground:kode";

/** Hanya dirender di browser (lihat playground-lazy), jadi aman membaca localStorage. */
export function Playground() {
  const [code, setCode] = useState(
    () => localStorage.getItem(STORAGE_KEY) ?? DEFAULT_TEMPLATE.code,
  );
  const { state, run, running } = useRunner();

  useEffect(() => {
    const shared = readSharedParam(window.location.hash);
    if (!shared) return;
    decodeCode(shared)
      .then(setCode)
      .catch(() => toast.error("Tautan kode tidak valid atau terpotong."));
  }, []);

  function updateCode(value: string) {
    setCode(value);
    localStorage.setItem(STORAGE_KEY, value);
  }

  function loadTemplate(id: string) {
    const template = TEMPLATES.find((t) => t.id === id);
    if (template) updateCode(template.code);
  }

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}#${SHARE_PARAM}=${await encodeCode(code)}`;
    window.history.replaceState(null, "", url);
    await navigator.clipboard.writeText(url);
    toast.success("Tautan disalin. Siapa pun yang membukanya akan melihat kode ini.");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => run(code)} disabled={running}>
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
              className="h-8 rounded-md border bg-background px-2 text-foreground"
              defaultValue=""
              onChange={(event) => loadTemplate(event.target.value)}
            >
              <option value="" disabled>
                Pilih…
              </option>
              {TEMPLATES.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <CodeEditor
          value={code}
          onChange={updateCode}
          onRun={() => run(code)}
          label="Editor playground Rust"
          height="min(65dvh, 36rem)"
        />
        <p className="text-xs text-muted-foreground">
          Ctrl/Cmd + Enter untuk menjalankan. Kode tersimpan otomatis di browser ini.
        </p>
      </div>
      <div className="min-w-0">
        {state.status === "idle" ? (
          <div className="grid h-full min-h-40 place-items-center rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            Output program dan pesan kompilator akan tampil di sini.
          </div>
        ) : (
          <RunOutput state={state} />
        )}
      </div>
    </div>
  );
}
