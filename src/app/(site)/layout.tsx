import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageTransition } from "@/features/motion/components/page-transition";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#konten"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Lompat ke konten
      </a>
      <SiteHeader />
      <main id="konten" className="flex-1">
        {/* Satu modul berbagi kunci, jadi sidebar-nya tidak di-mount ulang antarpelajaran. */}
        <PageTransition depth={2}>{children}</PageTransition>
      </main>
      <SiteFooter />
    </div>
  );
}
