import type { ReactNode } from "react";

/**
 * Satu alasan berbasis data, lengkap dengan sumbernya. Dipakai lewat MDX di pengantar kursus:
 * <Fact figure="72%" source="Nama sumber, tanggal" href="https://...">Penjelasan</Fact>
 */
export function Fact({
  figure,
  source,
  href,
  children,
}: {
  figure: string;
  source: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <figure
      data-reveal
      className="grid gap-x-10 gap-y-3 border-t-2 border-foreground pt-6 pb-2 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]"
    >
      <p className="font-stencil text-[clamp(2.75rem,6vw,4.5rem)] leading-[0.85] font-black break-words text-flare">
        {figure}
      </p>
      <div className="[&_p]:m-0">
        {children}
        <figcaption className="mt-3 text-sm text-muted-foreground">
          Sumber:{" "}
          <a href={href} target="_blank" rel="noreferrer">
            {source}
          </a>
        </figcaption>
      </div>
    </figure>
  );
}
