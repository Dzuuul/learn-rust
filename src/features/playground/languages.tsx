import type { ReactNode } from "react";
import { ResultTable } from "@/features/exercises/components/sql-workspace";
import { TsOutput } from "@/features/exercises/components/ts-workspace";
import { CommitGraph } from "@/features/git-sim/commit-graph";
import { commandLines, emptyRepo, MAX_COMMANDS, run as runGit } from "@/features/git-sim/repo";
import { createRedis } from "@/features/redis-sim/redis";
import { runCode } from "@/features/runner/actions";
import type { CodeEditorProps } from "@/features/runner/components/code-editor";
import { CommandLog, type CommandLine } from "@/features/runner/components/command-log";
import { RunOutput } from "@/features/runner/components/run-output";
import { runSqlInBrowser } from "@/features/sql/client";
import { runTsInBrowser } from "@/features/ts-run/client";
import type { PlaygroundLanguage } from "./paths";
import {
  GIT_TEMPLATES,
  MONGO_TEMPLATES,
  REACT_TEMPLATES,
  REDIS_TEMPLATES,
  RUST_TEMPLATES,
  SAMPLE_REDIS,
  SAMPLE_SQL,
  SQL_TEMPLATES,
  TS_TEMPLATES,
  type Template,
} from "./templates";

export type LanguageSpec = {
  label: string;
  logo: string;
  /** Kursus yang memakai bahasa ini, untuk keterangan di bawah pemilih. */
  courses: string;
  editor: NonNullable<CodeEditorProps["language"]>;
  note: string;
  /** Data yang sudah dimuat sebelum kode dijalankan, ditampilkan agar bisa dibaca. */
  sample?: string;
  templates: Template[];
  /** Menjalankan kode dan mengembalikan tampilan hasilnya. */
  run: (code: string) => Promise<ReactNode>;
};

function runGitScript(code: string): ReactNode {
  let repo = emptyRepo();
  const lines: CommandLine[] = commandLines(code)
    .slice(0, MAX_COMMANDS)
    .map((input) => {
      const step = runGit(repo, input);
      repo = step.repo;
      return { input, output: step.output, error: step.failed };
    });
  return (
    <div className="space-y-3">
      <CommandLog prompt="$" lines={lines} />
      <div className="rounded-lg border bg-card p-3">
        <p className="mb-2 text-sm font-semibold">Grafik commit</p>
        <CommitGraph repo={repo} />
      </div>
    </div>
  );
}

/** Urutan entri ini menjadi urutan tombol pemilih bahasa. */
export const LANGUAGES: Record<PlaygroundLanguage, LanguageSpec> = {
  rust: {
    label: "Rust",
    logo: "/brand/rust-logo-blk.svg",
    courses: "kursus Rust",
    editor: "rust",
    note: "Kode dikompilasi dengan Rust stable (edition 2024) di Rust Playground. Crate populer seperti rand dan serde bisa langsung dipakai.",
    templates: RUST_TEMPLATES,
    run: async (code) => {
      const result = await runCode(code);
      return (
        <RunOutput
          state={
            result.ok
              ? { status: "done", execution: result.data }
              : { status: "failed", error: result.error }
          }
        />
      );
    },
  },
  sql: {
    label: "SQL",
    logo: "/brand/sql.svg",
    courses: "kursus SQL dan PostgreSQL DBA",
    editor: "sql",
    note: "PostgreSQL sungguhan berjalan di browsermu. Setiap kali dijalankan, database dimulai lagi dari tabel contoh. Pemakaian pertama mengunduh sekitar 5 MB.",
    sample: SAMPLE_SQL,
    templates: SQL_TEMPLATES,
    run: async (code) => (
      <ResultTable result={await runSqlInBrowser({ setup: SAMPLE_SQL, query: code, check: "" })} />
    ),
  },
  ts: {
    label: "TypeScript",
    logo: "/brand/typescript.svg",
    courses: "kursus TypeScript, Struktur Data & Algoritma, API Security, dan Software Design",
    editor: "ts",
    note: "Compiler TypeScript berjalan di browsermu dengan mode strict. Hasil console.log tampil di panel hasil.",
    templates: TS_TEMPLATES,
    run: async (code) => (
      <TsOutput key={Date.now()} result={await runTsInBrowser("ts", code, "")} />
    ),
  },
  react: {
    label: "React",
    logo: "/brand/react.svg",
    courses: "kursus React dan Next.js",
    editor: "tsx",
    note: "Kode TSX berjalan di browsermu. Buat komponen bernama App untuk melihat pratinjaunya. Hook seperti useState bisa dipakai tanpa import. Fitur khusus Next.js (routing, Server Components) butuh server, jadi tidak bisa dijalankan di sini.",
    templates: REACT_TEMPLATES,
    run: async (code) => (
      // key: setiap kali dijalankan, pratinjau dimulai dari keadaan awal.
      <TsOutput key={Date.now()} result={await runTsInBrowser("react", code, "")} />
    ),
  },
  mongo: {
    label: "MongoDB",
    logo: "/brand/mongodb.svg",
    courses: "kursus MongoDB",
    editor: "ts",
    note: "Query dijalankan di browsermu dengan mingo, yang meniru bahasa query MongoDB. Buat koleksi dengan koleksi([...]), lalu pakai find dan aggregate.",
    templates: MONGO_TEMPLATES,
    run: async (code) => (
      <TsOutput key={Date.now()} result={await runTsInBrowser("mongo", code, "")} />
    ),
  },
  redis: {
    label: "Redis",
    logo: "/brand/redis.svg",
    courses: "kursus Redis",
    editor: "text",
    note: "Simulator Redis di browsermu dengan subset perintah dari materi. Satu perintah per baris; data contoh sudah dimuat setiap kali dijalankan.",
    sample: SAMPLE_REDIS,
    templates: REDIS_TEMPLATES,
    run: async (code) => {
      const redis = createRedis();
      redis(SAMPLE_REDIS);
      return <CommandLog prompt=">" lines={redis(code)} />;
    },
  },
  git: {
    label: "Git",
    logo: "/brand/git.svg",
    courses: "kursus Git & GitHub",
    editor: "text",
    note: "Simulator Git di browsermu. Satu perintah per baris, dijalankan berurutan dari folder kosong. Tulis help untuk melihat perintah yang didukung.",
    templates: GIT_TEMPLATES,
    run: async (code) => runGitScript(code),
  },
};

export function isPlaygroundLanguage(value: string | null): value is PlaygroundLanguage {
  return value !== null && Object.hasOwn(LANGUAGES, value);
}
