import { getCurrentUser } from "@/features/auth/session";
import { getCompletedLessonIds } from "@/features/progress/queries";
import { CourseSidebar } from "./course-sidebar";

/** Versi sidebar dengan tanda centang; dirender di balik <Suspense> karena membaca sesi. */
export async function CourseSidebarWithProgress({
  currentModuleSlug,
}: {
  currentModuleSlug: string;
}) {
  const user = await getCurrentUser();
  const completed = user ? await getCompletedLessonIds(user.id) : [];
  return <CourseSidebar currentModuleSlug={currentModuleSlug} completedLessonIds={completed} />;
}
