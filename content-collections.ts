import { defineCollection, defineConfig, defineSingleton } from "@content-collections/core";
import { compileMDX } from "@content-collections/mdx";
import { z } from "zod";
import { extractHeadings } from "./src/features/curriculum/lib/headings";
import { parseOrderedName } from "./src/features/curriculum/lib/ordered-name";
import { mdxOptions } from "./src/features/curriculum/mdx/options";

/**
 * Struktur konten:
 *   content/modules/<NN-modul>/module.yaml              metadata modul + kuis
 *   content/modules/<NN-modul>/<NN-pelajaran>.mdx       materi
 *   content/modules/<NN-modul>/exercises/<NN-x>.yaml    latihan (kode awal, test, solusi)
 */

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
  directory: "content/modules",
  include: "*/module.yaml",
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
    const { order, slug } = parseOrderedName(doc._meta.directory);
    return { ...doc, order, slug };
  },
});

const lessons = defineCollection({
  name: "lessons",
  directory: "content/modules",
  include: "*/*.mdx",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Perkiraan waktu belajar dalam menit. */
    duration: z.number().int().positive(),
    content: z.string(),
  }),
  transform: async (doc, context) => {
    const moduleName = parseOrderedName(doc._meta.directory);
    const lessonName = parseOrderedName(doc._meta.fileName.replace(/\.mdx$/, ""));
    const body = await compileMDX(context, doc, mdxOptions);

    return {
      id: `${moduleName.slug}/${lessonName.slug}`,
      slug: lessonName.slug,
      order: lessonName.order,
      moduleSlug: moduleName.slug,
      title: doc.title,
      description: doc.description,
      duration: doc.duration,
      headings: extractHeadings(doc.content),
      body,
      _meta: doc._meta,
    };
  },
});

const exercises = defineCollection({
  name: "exercises",
  directory: "content/modules",
  include: "*/exercises/*.yaml",
  parser: "yaml",
  schema: z.object({
    title: z.string(),
    /** Slug pelajaran (tanpa nomor) di modul yang sama. */
    lesson: z.string(),
    prompt: z.string(),
    starter: z.string(),
    /** Modul #[cfg(test)] yang ditempel di belakang kode pengguna. Tidak pernah dikirim ke browser. */
    tests: z.string(),
    solution: z.string(),
    hints: z.array(z.string()).default([]),
  }),
  transform: async (doc, context) => {
    const moduleDir = doc._meta.directory.split("/")[0];
    const moduleSlug = parseOrderedName(moduleDir).slug;
    const { order, slug } = parseOrderedName(doc._meta.fileName.replace(/\.ya?ml$/, ""));

    const lessonExists = context
      .documents(lessons)
      .some(
        (lesson) =>
          lesson._meta?.directory === moduleDir &&
          parseOrderedName(lesson._meta.fileName.replace(/\.mdx$/, "")).slug === doc.lesson,
      );
    if (!lessonExists) {
      throw new Error(`Latihan ${doc._meta.filePath}: pelajaran "${doc.lesson}" tidak ditemukan.`);
    }

    return {
      id: `${moduleSlug}/${slug}`,
      order,
      moduleSlug,
      lessonId: `${moduleSlug}/${doc.lesson}`,
      title: doc.title,
      prompt: doc.prompt,
      starter: doc.starter,
      tests: doc.tests,
      solution: doc.solution,
      hints: doc.hints,
    };
  },
});

const glossary = defineSingleton({
  name: "glossary",
  filePath: "content/glossary.yaml",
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
});

const cheatsheet = defineSingleton({
  name: "cheatsheet",
  filePath: "content/cheatsheet.mdx",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    content: z.string(),
  }),
  transform: async (doc, context) => ({
    title: doc.title,
    description: doc.description,
    headings: extractHeadings(doc.content),
    body: await compileMDX(context, doc, mdxOptions),
  }),
});

export default defineConfig({
  content: [modules, lessons, exercises, glossary, cheatsheet],
});
