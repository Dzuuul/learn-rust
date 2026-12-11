import Link from "next/link";
import { FooterStickers } from "./footer-stickers";
import { FooterWordmark } from "./footer-wordmark";
import { NAV_ITEMS } from "./nav-items";

export function SiteFooter() {
  return (
    <footer className="relative mt-32 overflow-hidden bg-night-grid text-night-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <FooterStickers />
        <div className="grid gap-8 border-t border-night-foreground/15 pt-10 pb-12 text-[0.95rem] text-night-foreground/75 md:grid-cols-[1fr_auto]">
          <div className="max-w-xl space-y-2">
            <p>
              Materi disusun dari dokumentasi resmi setiap teknologi. Kursus Rust mengikuti urutan{" "}
              <a
                className="text-night-foreground underline underline-offset-2 hover:text-signal"
                href="https://doc.rust-lang.org/book/"
              >
                The Rust Programming Language
              </a>
              , dan kodenya dijalankan lewat{" "}
              <a
                className="text-night-foreground underline underline-offset-2 hover:text-signal"
                href="https://play.rust-lang.org"
              >
                Rust Playground
              </a>
              .
            </p>
            <p>
              Rust dan logo Rust adalah merek dagang Rust Foundation. Logonya dipakai tanpa diubah
              di bawah lisensi{" "}
              <a
                className="text-night-foreground underline underline-offset-2 hover:text-signal"
                href="https://github.com/rust-lang/rust-artwork"
              >
                CC-BY
              </a>
              . Situs ini tidak berafiliasi dengan Rust Foundation. Ferris si kepiting adalah karya
              Karen Rustad Tölva yang dirilis ke domain publik (
              <a
                className="text-night-foreground underline underline-offset-2 hover:text-signal"
                href="https://rustacean.net"
              >
                rustacean.net
              </a>
              ). Logo teknologi lain berasal dari Devicon dan merupakan merek pemiliknya
              masing-masing.
            </p>
          </div>
          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap gap-x-6 gap-y-2 font-display text-2xl font-bold text-night-foreground md:flex-col md:items-end"
          >
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-signal">
                <span className="roll">
                  <span>{item.label}</span>
                  <span aria-hidden>{item.label}</span>
                </span>
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-[110rem] px-2">
        <FooterWordmark />
      </div>
    </footer>
  );
}
