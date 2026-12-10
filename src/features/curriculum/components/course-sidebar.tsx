import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getModuleLessons, getModules } from "../content";
import { lessonHref, moduleHref, quizHref } from "../paths";
import { SidebarLink } from "./sidebar-link";

type Props = {
  currentModuleSlug: string;
  completedLessonIds?: string[];
};

/** Semua modul ditampilkan; hanya modul yang sedang dibuka yang memperlihatkan daftar pelajarannya. */
export function CourseSidebar({ currentModuleSlug, completedLessonIds = [] }: Props) {
  const completed = new Set(completedLessonIds);

  return (
    <nav aria-label="Daftar modul">
      <ol className="space-y-1">
        {getModules().map((courseModule) => {
          const isCurrent = courseModule.slug === currentModuleSlug;
          const isDraft = courseModule.status === "draft";

          return (
            <li key={courseModule.slug}>
              <Link
                href={moduleHref(courseModule.slug)}
                className={cn(
                  "flex gap-2 rounded-md px-2 py-1.5 text-[0.9rem] leading-snug",
                  isCurrent ? "bg-secondary font-bold" : "hover:bg-secondary/60",
                  isDraft && "text-muted-foreground",
                )}
              >
                <span className="w-5 shrink-0 text-right text-muted-foreground tabular-nums">
                  {courseModule.order}
                </span>
                <span>
                  {courseModule.title}
                  {isDraft && <span className="block text-xs font-normal">Segera hadir</span>}
                </span>
              </Link>

              {isCurrent && !isDraft && (
                <ul className="mt-1 mb-3 ml-9 border-l">
                  {getModuleLessons(courseModule.slug).map((lesson) => (
                    <li key={lesson.id}>
                      <SidebarLink href={lessonHref(lesson.id)}>
                        <span className="flex-1">{lesson.title}</span>
                        {completed.has(lesson.id) && (
                          <CheckIcon
                            className="mt-0.5 size-4 shrink-0 text-verdigris"
                            aria-label="selesai"
                          />
                        )}
                      </SidebarLink>
                    </li>
                  ))}
                  {courseModule.quiz.length > 0 && (
                    <li>
                      <SidebarLink href={quizHref(courseModule.slug)}>Kuis modul</SidebarLink>
                    </li>
                  )}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
