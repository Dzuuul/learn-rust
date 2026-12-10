import GithubSlugger from "github-slugger";

export type Heading = {
  depth: 2 | 3;
  text: string;
  id: string;
};

const HEADING = /^(#{2,3})\s+(.+?)\s*#*$/;
const FENCE = /^(`{3,}|~{3,})/;

function toPlainText(markdown: string): string {
  return markdown
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, "$1")
    .trim();
}

/**
 * Ambil heading level 2-3 untuk daftar isi. Slug dibuat dengan github-slugger,
 * sama seperti rehype-slug, sehingga id selalu cocok dengan elemen di halaman.
 */
export function extractHeadings(markdown: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  // Penanda pembuka blok kode yang sedang aktif. Sesuai CommonMark, blok hanya ditutup
  // oleh penanda sejenis yang minimal sama panjang, jadi ```` boleh berisi ```.
  let openFence: string | null = null;

  for (const line of markdown.split("\n")) {
    const fence = FENCE.exec(line.trim())?.[1];
    if (fence && !openFence) {
      openFence = fence;
      continue;
    }
    if (openFence) {
      const closes = fence && fence[0] === openFence[0] && fence.length >= openFence.length;
      if (closes && line.trim() === fence) openFence = null;
      continue;
    }

    const match = HEADING.exec(line);
    if (!match) continue;

    const text = toPlainText(match[2]);
    headings.push({ depth: match[1].length as 2 | 3, text, id: slugger.slug(text) });
  }

  return headings;
}
