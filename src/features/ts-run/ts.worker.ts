import { renderToStaticMarkup } from "react-dom/server";
import { compile, execute, transpileJsx, type Compiled } from "./compile";
import { reactScope } from "./react-scope";

export type TsRequest = {
  id: number;
  mode: "ts" | "react";
  libUrl: string;
  code: string;
  check: string;
};
export type TsResponse = { id: number } & (
  | {
      ok: true;
      diagnostics: string[];
      output: string[];
      error: string | null;
      /** Kode pelajar saja (tanpa pemeriksaan), untuk pratinjau React. */
      previewJs: string | null;
    }
  | { ok: false; error: string }
);

let libs: Promise<Record<string, string>> | undefined;

async function loadLibs(url: string): Promise<Record<string, string>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Pustaka tipe gagal diunduh.");
  return response.json();
}

/** Seperti `tsc` dengan noEmitOnError: kode yang gagal dikompilasi tidak dijalankan. */
async function run({ diagnostics, js }: Compiled, scope?: Record<string, unknown>) {
  const result = diagnostics.length ? { output: [], error: null } : await execute(js, scope);
  return { diagnostics, ...result };
}

self.onmessage = async (event: MessageEvent<TsRequest>) => {
  const { id, mode, libUrl, code, check } = event.data;
  try {
    if (mode === "react") {
      const scope = { ...reactScope, render: renderToStaticMarkup };
      const result = await run(transpileJsx(`${code}\n${check}`), scope);
      const previewJs = result.diagnostics.length ? null : transpileJsx(code).js;
      self.postMessage({ id, ok: true, ...result, previewJs } satisfies TsResponse);
    } else {
      libs ??= loadLibs(libUrl);
      const result = await run(compile(await libs, code, check));
      self.postMessage({ id, ok: true, ...result, previewJs: null } satisfies TsResponse);
    }
  } catch (error) {
    libs = undefined;
    const message = error instanceof Error ? error.message : String(error);
    self.postMessage({ id, ok: false, error: message } satisfies TsResponse);
  }
};
