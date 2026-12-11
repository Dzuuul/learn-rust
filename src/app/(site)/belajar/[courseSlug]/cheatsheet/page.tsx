import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCheatsheet, getCourses } from "@/features/curriculum/content";
import { MdxContent } from "@/features/curriculum/components/mdx-content";
import { TableOfContents } from "@/features/curriculum/components/table-of-contents";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Reveal } from "@/features/motion/components/reveal";

type Props = PageProps<"/belajar/[courseSlug]/cheatsheet">;

export function generateStaticParams() {
  return getCourses()
    .filter((c) => getCheatsheet(c.slug))
    .map((c) => ({ courseSlug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cheatsheet = getCheatsheet((await params).courseSlug);
  return cheatsheet ? { title: cheatsheet.title, description: cheatsheet.description } : {};
}

export default async function CheatsheetPage({ params }: Props) {
  const cheatsheet = getCheatsheet((await params).courseSlug);
  if (!cheatsheet) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-12">
      <article className="min-w-0">
        <KineticText
          text={cheatsheet.title}
          className="font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[0.9] font-extrabold"
        />
        <p className="mt-3 mb-10 max-w-[65ch] text-lg text-muted-foreground">
          {cheatsheet.description}
        </p>
        <Reveal>
          <MdxContent code={cheatsheet.body} />
        </Reveal>
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-22">
          <TableOfContents headings={cheatsheet.headings} />
        </div>
      </aside>
    </div>
  );
}
