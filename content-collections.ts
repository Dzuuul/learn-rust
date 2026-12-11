import { defineCollection, defineConfig } from "@content-collections/core";
import { compileMDX } from "@content-collections/mdx";
import { z } from "zod";
import { extractHeadings } from "./src/features/curriculum/lib/headings";
import { toPassageSections } from "./src/features/ask/passages";
import { shuffleQuiz } from "./src/features/curriculum/lib/shuffle-quiz";
import { parseOrderedName } from "./src/features/curriculum/lib/ordered-name";
import { mdxOptions } from "./src/features/curriculum/mdx/options";

/**
 * Struktur konten (satu folder per kursus):
 *   content/courses/<kursus>/course.mdx                                  metadata + pengantar kursus
 *   content/courses/<kursus>/modules/<NN-modul>/module.yaml              metadata modul + kuis
 *   content/courses/<kursus>/modules/<NN-modul>/<NN-pelajaran>.mdx       materi
 *   content/courses/<kursus>/modules/<NN-modul>/exercises/<NN-x>.yaml    latihan (kode awal, test, solusi)
 *   content/courses/<kursus>/glossary.yaml, cheatsheet.mdx               opsional
 *
 * Semua ID diawali slug kursus: modul "rust/ownership", pelajaran "rust/ownership/referensi",
 * latihan "rust/ownership/pinjam-jangan-ambil". ID ini juga yang disimpan di database.
 */
const COURSES = "content/courses";

/** "rust/modules/03-ownership[/exercises]" menjadi slug kursus, nama folder modul, dan slug modul. */
function locate(directory: string) {
  const [courseSlug, , moduleDir] = directory.split("/");
  const { order, slug } = parseOrderedName(moduleDir);
  return {
    courseSlug,
    moduleDir,
    moduleOrder: order,
    moduleSlug: slug,
    moduleId: `${courseSlug}/${slug}`,
  };
}

const courses = defineCollection({
  name: "courses",
  directory: COURSES,
  include: "*/course.mdx",
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    level: z.enum(["pemula", "menengah", "lanjutan"]),
    order: z.number().int(),
    status: z.enum(["published", "draft"]).default("published"),
    /** Logo teknologi di public/, dipakai apa adanya sebagai penanda kursus. */
    logo: z.string().optional(),
    content: z.string(),
  }),
  transform: async (doc, context) => ({
    slug: doc._meta.directory,
    title: doc.title,
    summary: doc.summary,
    level: doc.level,
    order: doc.order,
    status: doc.status,
    logo: doc.logo,
    body: await compileMDX(context, doc, mdxOptions),
  }),
});

const quizQuestion = z
  .object({
    question: z.string(),
    code: z.string().optional(),
    options: z.array(z.string()).min(2),
    answer: z.number().int().min(0),
    explanation: z.string(),
  })
  .refine((q) => q.answer < q.options.length, {
    message: "Indeks `answer` melebihi jumlah pilihan.",
  });

const modules = defineCollection({
  name: "modules",
  directory: COURSES,
  include: "*/modules/*/module.yaml",
  parser: "yaml",
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    status: z.enum(["published", "draft"]).default("published"),
    /** Rencana pelajaran untuk modul yang masih draft. */
    outline: z.array(z.string()).default([]),
    quiz: z.array(quizQuestion).default([]),
  }),
  transform: (doc) => {
    const { courseSlug, moduleOrder, moduleSlug, moduleId } = locate(doc._meta.directory);
    const quiz = shuffleQuiz(moduleId, doc.quiz);
    return { ...doc, quiz, id: moduleId, courseSlug, order: moduleOrder, slug: moduleSlug };
  },
});

const lessons = defineCollection({
  name: "lessons",
  directory: COURSES,
  include: "*/modules/*/*.mdx",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Perkiraan waktu belajar dalam menit. */
    duration: z.number().int().positive(),
    content: z.string(),
  }),
  transform: async (doc, context) => {
    const { courseSlug, moduleSlug, moduleId } = locate(doc._meta.directory);
    const lessonName = parseOrderedName(doc._meta.fileName.replace(/\.mdx$/, ""));
    const body = await compileMDX(context, doc, mdxOptions);

    return {
      id: `${moduleId}/${lessonName.slug}`,
      slug: lessonName.slug,
      order: lessonName.order,
      courseSlug,
      moduleId,
      moduleSlug,
      title: doc.title,
      description: doc.description,
      duration: doc.duration,
      headings: extractHeadings(doc.content),
      /** Teks per bagian untuk fitur "Tanya materi". */
      sections: toPassageSections(doc.content),
      body,
      _meta: doc._meta,
    };
  },
});

const exercises = defineCollection({
  name: "exercises",
  directory: COURSES,
  include: "*/modules/*/exercises/*.yaml",
  parser: "yaml",
  schema: z
    .object({
      title: z.string(),
      /** Slug pelajaran (tanpa nomor) di modul yang sama. */
      lesson: z.string(),
      prompt: z.string(),
      /**
       * "rust": kode diuji dengan `cargo test`.
       * "git": `starter` berisi perintah penyiapan, `solution` perintah contoh; dinilai simulator.
       * "sql": `starter` berisi tabel dan data awal, `tests` hasil yang diharapkan (JSON).
       * "ts": `check` ditempel di belakang kode, `tests` output yang diharapkan.
       * "react": seperti "ts" tetapi JSX tanpa pemeriksaan tipe; `check` memanggil `render(...)`.
       * "mongo": JavaScript dengan `koleksi(data)` (mingo); penilaian seperti "ts".
       * "redis": `starter` data awal, `check` perintah pemeriksa; dinilai simulator.
       */
      kind: z.enum(["rust", "git", "sql", "ts", "react", "mongo", "redis"]).default("rust"),
      starter: z.string().default(""),
      /** Modul #[cfg(test)] yang ditempel di belakang kode pengguna. Tidak pernah dikirim ke browser. */
      tests: z.string().default(""),
      /** Dijalankan sesudah jawaban (wajib untuk ts/react, opsional untuk sql). Terlihat pelajar. */
      check: z.string().default(""),
      solution: z.string(),
      hints: z.array(z.string()).default([]),
    })
    .refine((e) => e.kind === "git" || e.kind === "redis" || (e.starter && e.tests), {
      message: "Latihan Rust, SQL, dan TypeScript wajib punya `starter` dan `tests`.",
    })
    .refine((e) => !["ts", "react", "mongo", "redis"].includes(e.kind) || e.check, {
      message: "Latihan TypeScript, React, MongoDB, dan Redis wajib punya `check`.",
    }),
  transform: async (doc, context) => {
    const { courseSlug, moduleDir, moduleSlug, moduleId } = locate(doc._meta.directory);
    const { order, slug } = parseOrderedName(doc._meta.fileName.replace(/\.ya?ml$/, ""));

    const lessonExists = context
      .documents(lessons)
      .some(
        (lesson) =>
          lesson._meta?.directory === `${courseSlug}/modules/${moduleDir}` &&
          parseOrderedName(lesson._meta.fileName.replace(/\.mdx$/, "")).slug === doc.lesson,
      );
    if (!lessonExists) {
      throw new Error(`Latihan ${doc._meta.filePath}: pelajaran "${doc.lesson}" tidak ditemukan.`);
    }

    return {
      id: `${moduleId}/${slug}`,
      order,
      courseSlug,
      moduleId,
      moduleSlug,
      lessonId: `${moduleId}/${doc.lesson}`,
      title: doc.title,
      prompt: doc.prompt,
      kind: doc.kind,
      starter: doc.starter,
      tests: doc.tests,
      check: doc.check,
      solution: doc.solution,
      hints: doc.hints,
    };
  },
});

const glossaries = defineCollection({
  name: "glossaries",
  directory: COURSES,
  include: "*/glossary.yaml",
  parser: "yaml",
  schema: z.object({
    terms: z.array(
      z.object({
        term: z.string(),
        english: z.string().optional(),
        definition: z.string(),
      }),
    ),
  }),
  transform: (doc) => ({ courseSlug: doc._meta.directory, terms: doc.terms }),
});

const cheatsheets = defineCollection({
  name: "cheatsheets",
  directory: COURSES,
  include: "*/cheatsheet.mdx",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    content: z.string(),
  }),
  transform: async (doc, context) => ({
    courseSlug: doc._meta.directory,
    title: doc.title,
    description: doc.description,
    headings: extractHeadings(doc.content),
    body: await compileMDX(context, doc, mdxOptions),
  }),
});

export default defineConfig({
  content: [courses, modules, lessons, exercises, glossaries, cheatsheets],
});
