import Link from "next/link";
import { Ferris } from "@/components/ferris";
import { Button } from "@/components/ui/button";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Diagnostics } from "@/features/runner/components/diagnostics";

const NOT_FOUND_DIAGNOSTIC = `error[E0425]: cannot find page in this scope
 --> url:1:1
  |
1 | /halaman-ini
  | ^^^^^^^^^^^^ not found in this scope`;

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <p
          aria-hidden
          className="font-stencil text-[clamp(7rem,30vw,13rem)] leading-[0.8] font-black text-flare"
        >
          <KineticText as="span" text="404" variant="drop" />
        </p>
        <Ferris mood="confused" className="mb-2 w-[min(38vw,11rem)] text-foreground" />
      </div>
      <KineticText
        text="Halaman tidak ditemukan"
        delay={400}
        className="mt-6 font-display text-[clamp(2.5rem,6vw,3.75rem)] leading-[0.92] font-extrabold"
      />
      <p className="mt-3 text-lg text-muted-foreground">
        Alamatnya mungkin salah ketik, atau materinya sudah dipindah.
      </p>
      <div className="mt-8 rounded-lg border bg-code">
        <Diagnostics text={NOT_FOUND_DIAGNOSTIC} />
      </div>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/belajar">Lihat daftar kursus</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/">Ke beranda</Link>
        </Button>
      </div>
    </main>
  );
}
