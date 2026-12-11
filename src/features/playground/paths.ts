import type { PublicExercise } from "@/features/curriculum/content";

/** Bahasa playground sama dengan jenis latihan: setiap jenis punya mesin untuk menjalankannya. */
export type PlaygroundLanguage = PublicExercise["kind"];

export const playgroundHref = (language: PlaygroundLanguage) => `/playground?bahasa=${language}`;
