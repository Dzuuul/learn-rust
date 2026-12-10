export type ModuleOutline = {
  slug: string;
  title: string;
  lessonIds: string[];
  exerciseIds: string[];
};

export type ModuleProgress = {
  slug: string;
  title: string;
  lessonsDone: number;
  lessonsTotal: number;
  exercisesDone: number;
  exercisesTotal: number;
  percent: number;
};

function countIn(ids: string[], done: ReadonlySet<string>): number {
  return ids.filter((id) => done.has(id)).length;
}

/** Persentase dihitung dari pelajaran + latihan, keduanya berbobot sama per item. */
export function summarizeModule(
  outline: ModuleOutline,
  completedLessons: ReadonlySet<string>,
  passedExercises: ReadonlySet<string>,
): ModuleProgress {
  const lessonsDone = countIn(outline.lessonIds, completedLessons);
  const exercisesDone = countIn(outline.exerciseIds, passedExercises);
  const total = outline.lessonIds.length + outline.exerciseIds.length;

  return {
    slug: outline.slug,
    title: outline.title,
    lessonsDone,
    lessonsTotal: outline.lessonIds.length,
    exercisesDone,
    exercisesTotal: outline.exerciseIds.length,
    percent: total === 0 ? 0 : Math.round(((lessonsDone + exercisesDone) / total) * 100),
  };
}

export function overallPercent(modules: ModuleProgress[]): number {
  const done = modules.reduce((sum, m) => sum + m.lessonsDone + m.exercisesDone, 0);
  const total = modules.reduce((sum, m) => sum + m.lessonsTotal + m.exercisesTotal, 0);
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

/** Pelajaran pertama (dalam urutan kurikulum) yang belum selesai. */
export function firstUnfinished(
  orderedLessonIds: string[],
  completedLessons: ReadonlySet<string>,
): string | undefined {
  return orderedLessonIds.find((id) => !completedLessons.has(id));
}
