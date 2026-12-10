import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  getModules,
  getPublishedLessons,
  getPublishedModules,
} from "@/features/curriculum/content";
import { lessonHref, moduleHref } from "@/features/curriculum/paths";
import { CompilerDemo } from "@/features/landing/components/compiler-demo";
import { cn } from "@/lib/utils";

const APPROACH = [
  {
    title: "Baca",
    body: "Materi singkat berbahasa Indonesia, mengikuti urutan The Rust Programming Language. Istilah teknis tetap ditulis dalam bahasa Inggris.",
  },
  {
    title: "Jalankan",
    body: "Setiap contoh kode punya tombol Jalankan. Ubah kodenya, lihat apa yang dikatakan kompilator, dan coba lagi.",
  },
  {
    title: "Periksa",
    body: "Latihan dinilai dengan cargo test sungguhan. Ada petunjuk bertahap, dan solusi baru terbuka setelah kamu mencoba.",
  },
];

export default function HomePage() {
  const modules = getModules();
  const firstLesson = getPublishedLessons()[0];
  const publishedCount = getPublishedModules().length;

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:pt-20">
        <div>
          <h1 className="max-w-[16ch] text-[2.35rem] leading-[1.05] font-extrabold tracking-[-0.025em] sm:text-6xl">
            Belajar Rust, dengan kompilator sebagai guru.
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-muted-foreground">
            Kursus Rust berbahasa Indonesia dari nol sampai concurrency. Pesan error Rust terkenal
            panjang tapi jujur. Di sini kamu belajar membacanya, langsung di browser, tanpa perlu
            memasang apa pun.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {firstLesson && (
              <Button asChild size="lg" className="h-11 px-5 text-base">
                <Link href={lessonHref(firstLesson.id)}>Mulai dari modul 1</Link>
              </Button>
            )}
            <Button asChild size="lg" variant="outline" className="h-11 px-5 text-base">
              <Link href="/playground">Buka playground</Link>
            </Button>
          </div>
        </div>
        <CompilerDemo />
      </section>

      <section aria-labelledby="cara-belajar" className="border-y bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 id="cara-belajar" className="text-2xl font-bold">
            Cara belajar di sini
          </h2>
          <div className="mt-8 grid gap-10 md:grid-cols-3">
            {APPROACH.map((item) => (
              <div key={item.title}>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="kurikulum" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="kurikulum" className="text-2xl font-bold">
              Kurikulum
            </h2>
            <p className="mt-2 text-muted-foreground">
              {modules.length} modul, {publishedCount} sudah bisa dipelajari. Kerjakan berurutan.
            </p>
          </div>
          <Link href="/belajar" className="font-semibold underline underline-offset-4">
            Lihat semua materi
          </Link>
        </div>
        <ol className="mt-10 grid gap-x-10 sm:grid-cols-2">
          {modules.map((courseModule) => {
            const isDraft = courseModule.status === "draft";
            return (
              <li key={courseModule.slug} className="border-t">
                <Link
                  href={moduleHref(courseModule.slug)}
                  className={cn(
                    "group flex items-baseline gap-4 py-3.5",
                    isDraft && "text-muted-foreground",
                  )}
                >
                  <span className="w-6 shrink-0 text-right text-muted-foreground tabular-nums">
                    {courseModule.order}
                  </span>
                  <span className="flex-1 font-semibold group-hover:underline">
                    {courseModule.title}
                  </span>
                  {isDraft && <span className="text-sm">segera</span>}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
