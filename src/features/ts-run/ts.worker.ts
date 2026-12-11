import { compile, execute } from "./compile";

export type TsRequest = { id: number; libUrl: string; code: string; check: string };
export type TsResponse = { id: number } & (
  | { ok: true; diagnostics: string[]; output: string[]; error: string | null }
  | { ok: false; error: string }
);

let libs: Promise<Record<string, string>> | undefined;

async function loadLibs(url: string): Promise<Record<string, string>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Pustaka tipe gagal diunduh.");
  return response.json();
}

self.onmessage = async (event: MessageEvent<TsRequest>) => {
  const { id, libUrl, code, check } = event.data;
  try {
    libs ??= loadLibs(libUrl);
    const { diagnostics, js } = compile(await libs, code, check);
    // Seperti `tsc` dengan noEmitOnError: kode yang salah tipe tidak dijalankan.
    const run = diagnostics.length ? { output: [], error: null } : execute(js);
    self.postMessage({ id, ok: true, diagnostics, ...run } satisfies TsResponse);
  } catch (error) {
    libs = undefined;
    const message = error instanceof Error ? error.message : String(error);
    self.postMessage({ id, ok: false, error: message } satisfies TsResponse);
  }
};
