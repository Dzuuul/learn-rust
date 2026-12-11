import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getCourse, getModuleLessons, getModules } from "../content";
import {
  cheatsheetHref,
  courseHref,
  glossaryHref,
  lessonHref,
  moduleHref,
  quizHref,
} from "../paths";
import { getCheatsheet, getGlossary } from "../content";
import { SidebarLink } from "./sidebar-link";

type Props = {
  courseSlug: string;
  currentModuleId: string;
  completedLessonIds?: string[];
};

/**
 * Semua modul satu kursus ditampilkan; hanya modul yang sedang dibuka yang memperlihatkan
 * daftar pelajarannya.
 */
export function CourseSidebar({ courseSlug, currentModuleId, completedLessonIds = [] }: Props) {
  const completed = new Set(completedLessonIds);
  const course = getCourse(courseSlug);
  const extras = [
    getCheatsheet(courseSlug) && { href: cheatsheetHref(courseSlug), label: "Cheatsheet" },
    getGlossary(courseSlug) && { href: glossaryHref(courseSlug), label: "Glosarium" },
  ].filter((item) => item !== undefined);

  return (
    <nav aria-label="Daftar modul">
      {course && (
        <Link
          href={courseHref(courseSlug)}
          className="mb-3 block px-2 font-display text-2xl leading-none font-extrabold hover:text-flare"
        >
          {course.title}
        </Link>
      )}
      <ol className="space-y-1">
        {getModules(courseSlug).map((courseModule) => {
          const isCurrent = courseModule.id === currentModuleId;
          const isDraft = courseModule.status === "draft";

          return (
            <li key={courseModule.id}>
              <Link
                href={moduleHref(courseModule.id)}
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
                  {getModuleLessons(courseModule.id).map((lesson) => (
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
                      <SidebarLink href={quizHref(courseModule.id)}>Kuis modul</SidebarLink>
                    </li>
                  )}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      {extras.length > 0 && (
        <ul className="mt-4 space-y-1 border-t pt-3">
          {extras.map((item) => (
            <li key={item.href}>
              <SidebarLink href={item.href}>{item.label}</SidebarLink>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
