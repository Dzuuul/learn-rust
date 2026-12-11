import { getPassages } from "@/features/ask";
import { getCourses, isCoursePublished } from "@/features/curriculum/content";

export function generateStaticParams() {
  return getCourses()
    .filter((course) => isCoursePublished(course.slug))
    .map((course) => ({ courseSlug: course.slug }));
}

/** Indeks "Tanya materi"; dibuat saat build, jadi server tidak menghitung apa pun. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/belajar/[courseSlug]/tanya.json">,
) {
  return Response.json(getPassages((await params).courseSlug));
}
