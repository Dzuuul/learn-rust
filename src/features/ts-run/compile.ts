import ts from "typescript";

/** Deklarasi yang tersedia di semua latihan. `Expect<Equal<A, B>>` memeriksa tipe. */
export const GLOBALS = `declare const console: { log(...data: unknown[]): void };
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;
`;

const FILE = "latihan.ts";
const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  lib: ["lib.es2022.d.ts"],
  types: [],
  strict: true,
};

const parsedLibs = new Map<string, ts.SourceFile>();

export type Compiled = { diagnostics: string[]; js: string };

/**
 * Memeriksa tipe lalu menerjemahkan ke JavaScript, sepenuhnya di memori.
 * `check` ditempel di belakang kode pelajar (pemanggilan fungsi dan pemeriksaan tipe).
 */
export function compile(libs: Record<string, string>, code: string, check: string): Compiled {
  const files: Record<string, string> = {
    ...libs,
    "globals.d.ts": GLOBALS,
    [FILE]: `${code}\n${check}`,
  };
  const baseName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
  let js = "";

  const host: ts.CompilerHost = {
    getSourceFile(path, target) {
      const name = baseName(path);
      const text = files[name];
      if (text === undefined) return undefined;
      if (name === FILE) return ts.createSourceFile(name, text, target, true);
      let source = parsedLibs.get(name);
      if (!source) parsedLibs.set(name, (source = ts.createSourceFile(name, text, target, true)));
      return source;
    },
    writeFile: (_, text) => {
      js = text;
    },
    getDefaultLibFileName: () => "lib.es2022.d.ts",
    getCurrentDirectory: () => "",
    getCanonicalFileName: (path) => path,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (path) => baseName(path) in files,
    readFile: (path) => files[baseName(path)],
  };

  const program = ts.createProgram(["globals.d.ts", FILE], options, host);
  const ownLines = code.split("\n").length;
  const diagnostics = ts.getPreEmitDiagnostics(program).map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
    if (!diagnostic.file || diagnostic.start === undefined) return message;
    const line = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start).line + 1;
    const where = line > ownLines ? "Pemeriksaan latihan" : `Baris ${line}`;
    return `${where}: ${message}`;
  });
  program.emit();
  return { diagnostics, js };
}

function show(value: unknown): string {
  if (typeof value === "string") return value;
  return JSON.stringify(value) ?? String(value);
}

export const MAX_OUTPUT_LINES = 100;

/**
 * Latihan React: JSX diterjemahkan tanpa pemeriksaan tipe (hanya kesalahan sintaks).
 * Baris `import` dari react dan kata `export` dibuang, karena namanya sudah tersedia.
 */
export function transpileJsx(code: string): Compiled {
  const script = code
    .replace(/^\s*import\s[^\n]*?from\s+["']react["'];?[ \t]*$/gm, "")
    .replace(/^export\s+(default\s+)?/gm, "");
  const result = ts.transpileModule(script, {
    fileName: "latihan.tsx",
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React },
  });
  return {
    diagnostics: (result.diagnostics ?? []).map((d) =>
      ts.flattenDiagnosticMessageText(d.messageText, "\n"),
    ),
    js: result.outputText,
  };
}

// Konstruktor fungsi async: kode pemeriksaan boleh memakai `await` di tingkat atas.
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as FunctionConstructor;

/** Menjalankan JavaScript hasil kompilasi dan menampung `console.log`. */
export async function execute(
  js: string,
  scope: Record<string, unknown> = {},
): Promise<{ output: string[]; error: string | null }> {
  const output: string[] = [];
  const log = (...data: unknown[]) => {
    if (output.length < MAX_OUTPUT_LINES) output.push(data.map(show).join(" ").slice(0, 500));
  };
  try {
    await new AsyncFunction("console", ...Object.keys(scope), js)({ log }, ...Object.values(scope));
    return { output, error: null };
  } catch (error) {
    return { output, error: String(error) };
  }
}
