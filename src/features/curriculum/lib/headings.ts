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

export type Section = {
  /** Anchor di halaman; null untuk teks sebelum heading pertama. */
  id: string | null;
  heading: string | null;
  /** Markdown di bawah heading itu, termasuk isi blok kode. */
  lines: string[];
};

/**
 * Memotong markdown per heading level 2-3. Slug dibuat dengan github-slugger, sama seperti
 * rehype-slug, sehingga id selalu cocok dengan elemen di halaman.
 */
export function splitSections(markdown: string): Section[] {
  const slugger = new GithubSlugger();
  let current: Section = { id: null, heading: null, lines: [] };
  const sections = [current];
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
      else current.lines.push(line);
      continue;
    }

    const match = HEADING.exec(line);
    if (!match) {
      current.lines.push(line);
      continue;
    }

    const heading = toPlainText(match[2]);
    current = { id: slugger.slug(heading), heading, lines: [] };
    sections.push(current);
    // Level heading disimpan agar daftar isi bisa menjorokkan h3.
    depths.set(current, match[1].length as 2 | 3);
  }

  return sections;
}

const depths = new WeakMap<Section, 2 | 3>();

/** Heading level 2-3 untuk daftar isi. */
export function extractHeadings(markdown: string): Heading[] {
  return splitSections(markdown)
    .filter((section) => section.heading !== null)
    .map((section) => ({
      depth: depths.get(section)!,
      text: section.heading!,
      id: section.id!,
    }));
}
