import Link from "next/link";
import { NAV_ITEMS } from "./nav-items";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t text-sm text-muted-foreground">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto]">
        <div className="max-w-xl space-y-2">
          <p>
            Urutan materi mengikuti{" "}
            <a className="underline underline-offset-2" href="https://doc.rust-lang.org/book/">
              The Rust Programming Language
            </a>
            . Kode dijalankan lewat{" "}
            <a className="underline underline-offset-2" href="https://play.rust-lang.org">
              Rust Playground
            </a>
            .
          </p>
          <p>
            Rust adalah merek dagang Rust Foundation. Situs ini tidak berafiliasi dengan Rust
            Foundation.
          </p>
        </div>
        <nav aria-label="Navigasi footer" className="flex flex-wrap gap-x-5 gap-y-2 md:flex-col">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
