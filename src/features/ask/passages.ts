import { splitSections } from "../curriculum/lib/headings";

export type PassageSection = { id: string | null; heading: string | null; text: string };

/** Markdown/MDX menjadi teks biasa; kode tetap disertakan karena sering dicari. */
function toPlain(lines: string[]): string {
  return lines
    .join("\n")
    .replace(/<[A-Z][^>]*\/>|<\/?[A-Z][^>]*>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, " ")
    .replace(/^\s*(?:[-*]|\d+\.)\s+/gm, "")
    .replace(/\*\*|`/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function toPassageSections(markdown: string): PassageSection[] {
  return splitSections(markdown)
    .map(({ id, heading, lines }) => ({ id, heading, text: toPlain(lines) }))
    .filter((section) => section.text);
}
