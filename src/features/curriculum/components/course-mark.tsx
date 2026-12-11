import { cn } from "@/lib/utils";

/**
 * Penanda kursus berbentuk stiker bundar. Logo teknologi dipakai apa adanya (tidak diwarnai
 * ulang atau dianimasikan) di atas dasar terang, supaya tetap terbaca di mode gelap.
 * Berkas logo ada di public/brand (Devicon, MIT; ikon topik bergaya Lucide). Logo tetap milik
 * pemilik mereknya. Kursus tanpa logo memakai huruf depannya.
 */
export function CourseMark({
  title,
  logo,
  className,
}: {
  title: string;
  logo?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid aspect-square shrink-0 place-items-center rounded-full border-2 border-foreground shadow-[0_4px_0_0_var(--foreground)]",
        logo ? "bg-white" : "bg-flare text-flare-foreground",
        className,
      )}
    >
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- SVG statis kecil, tidak perlu dioptimasi
        <img src={logo} alt="" className="size-full" />
      ) : (
        <span className="font-stencil text-[2.4em] leading-none font-black">{title[0]}</span>
      )}
    </span>
  );
}
