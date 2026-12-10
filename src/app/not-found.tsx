import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Diagnostics } from "@/features/runner/components/diagnostics";

const NOT_FOUND_DIAGNOSTIC = `error[E0425]: cannot find page in this scope
 --> url:1:1
  |
1 | /halaman-ini
  | ^^^^^^^^^^^^ not found in this scope`;

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Alamatnya mungkin salah ketik, atau materinya sudah dipindah.
      </p>
      <div className="mt-8 rounded-lg border bg-code">
        <Diagnostics text={NOT_FOUND_DIAGNOSTIC} />
      </div>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/belajar">Lihat daftar materi</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/">Ke beranda</Link>
        </Button>
      </div>
    </main>
  );
}
