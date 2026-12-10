import { Fragment, type CSSProperties, type ElementType } from "react";
import { cn } from "@/lib/utils";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** "words": tiap kata naik dari balik masker. "drop": tiap huruf jatuh seperti peti. */
  variant?: "words" | "drop";
  /** Jeda sebelum animasi dimulai, dalam milidetik. */
  delay?: number;
  id?: string;
};

/**
 * Judul yang dianimasikan murni dengan CSS (lihat .kinetic di globals.css), jadi langsung
 * bergerak saat halaman tampil tanpa menunggu JavaScript, dan diam jika gerak dikurangi.
 * Teks utuhnya tetap terbaca pembaca layar lewat span sr-only.
 */
export function KineticText({
  text,
  as: Tag = "h1",
  className,
  variant = "words",
  delay = 0,
  id,
}: Props) {
  const words = text.split(" ");
  let index = 0;

  return (
    <Tag
      id={id}
      className={cn("kinetic", className)}
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <Fragment key={w}>
            {variant === "drop" ? (
              <span className="kinetic-word">
                {[...word].map((char, c) => {
                  const i = index++;
                  return (
                    <span key={c} className="kinetic-drop" style={piece(i, ((i * 37) % 13) - 6)}>
                      {char}
                    </span>
                  );
                })}
              </span>
            ) : (
              <span className="kinetic-mask">
                <span className="kinetic-rise" style={piece(index++, 0)}>
                  {word}
                </span>
              </span>
            )}
            {w < words.length - 1 && " "}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

function piece(i: number, tilt: number): CSSProperties {
  return { "--i": i, "--tilt": `${tilt}deg` } as CSSProperties;
}
