import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCourses, getModule, getModules } from "@/features/curriculum/content";
import { CourseSidebar } from "@/features/curriculum/components/course-sidebar";
import { CourseSidebarWithProgress } from "@/features/curriculum/components/course-sidebar-with-progress";
import { PageTransition } from "@/features/motion/components/page-transition";

export function generateStaticParams() {
  return getCourses().flatMap((course) =>
    getModules(course.slug).map((m) => ({ courseSlug: course.slug, moduleSlug: m.slug })),
  );
}

export default async function ModuleLayout({
  children,
  params,
}: LayoutProps<"/belajar/[courseSlug]/[moduleSlug]">) {
  const { courseSlug, moduleSlug } = await params;
  const courseModule = getModule(courseSlug, moduleSlug);
  if (!courseModule) notFound();

  const sidebar = (
    <Suspense
      fallback={<CourseSidebar courseSlug={courseSlug} currentModuleId={courseModule.id} />}
    >
      <CourseSidebarWithProgress courseSlug={courseSlug} currentModuleId={courseModule.id} />
    </Suspense>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      <aside className="hidden lg:block">
        <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-8 pr-2">
          {sidebar}
        </div>
      </aside>
      <div className="min-w-0 py-8">
        <details className="mb-6 rounded-lg border lg:hidden">
          <summary className="cursor-pointer px-4 py-2.5 font-semibold">
            Daftar modul & pelajaran
          </summary>
          <div className="border-t p-3">{sidebar}</div>
        </details>
        <PageTransition depth={4}>{children}</PageTransition>
      </div>
    </div>
  );
}
