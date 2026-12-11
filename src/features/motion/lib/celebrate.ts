import { gsap, prefersReducedMotion } from "./gsap";

const COLORS = ["var(--flare)", "var(--cobalt)", "var(--signal)", "var(--verdigris)"];
const RUST_GLYPHS = ["&", "'a", "::", "?", "{}", "<T>"];
const CODE_GLYPHS = ["{}", "()", ";", "</>", "=>", "+1"];

/** Simbol Rust hanya di halaman Rust; kursus lain memakai simbol kode yang umum. */
function glyphs(): string[] {
  return /^\/(belajar\/rust|playground)(\/|$)/.test(window.location.pathname)
    ? RUST_GLYPHS
    : CODE_GLYPHS;
}

/**
 * Serpihan warna dan simbol kode yang meletup dari sebuah elemen, untuk momen berhasil
 * (latihan lulus, pelajaran selesai, jawaban kuis benar). Tidak berjalan jika gerak dikurangi.
 */
export function celebrate(origin: Element, amount = 32) {
  if (prefersReducedMotion()) return;

  const box = origin.getBoundingClientRect();
  const symbols = glyphs();
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "celebrate-layer";
  document.body.append(layer);

  for (let i = 0; i < amount; i++) {
    const piece = document.createElement("span");
    const isGlyph = i % 4 === 0;
    piece.className = isGlyph ? "celebrate-glyph" : "celebrate-bit";
    if (isGlyph) piece.textContent = symbols[i % symbols.length];
    piece.style.left = `${box.left + gsap.utils.random(0.2, 0.8) * box.width}px`;
    piece.style.top = `${box.top + box.height / 2}px`;
    piece.style.setProperty("--c", COLORS[i % COLORS.length]);
    layer.append(piece);

    gsap.to(piece, {
      duration: gsap.utils.random(1.3, 2.1),
      physics2D: {
        velocity: gsap.utils.random(420, 820),
        angle: gsap.utils.random(-155, -25),
        gravity: 1200,
      },
      rotation: gsap.utils.random(-600, 600),
      opacity: 0,
      ease: "power2.in",
    });
  }

  gsap.delayedCall(2.3, () => layer.remove());
}
