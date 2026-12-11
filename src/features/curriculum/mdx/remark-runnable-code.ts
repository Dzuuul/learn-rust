import type { Code, Root } from "mdast";
import { visit } from "unist-util-visit";

const RUN_FLAG = /(^|\s)run(\s|$)/;
/** Contoh ini memang sengaja gagal dikompilasi: dicek skrip verifikasi dan ditandai di halaman. */
const EXPECT_ERROR_FLAG = /(^|\s)expect-error(\s|$)/;

/**
 * Blok kode ```rust run``` dibungkus komponen <RunnableCode>. Blok aslinya tetap menjadi
 * anak sehingga tetap di-highlight oleh rehype-pretty-code di server.
 */
export function remarkRunnableCode() {
  return (tree: Root) => {
    visit(tree, "code", (node: Code, index, parent) => {
      if (node.lang !== "rust" || !node.meta || !RUN_FLAG.test(node.meta)) return;
      if (!parent || index === undefined) return;

      const meta = node.meta.replace(RUN_FLAG, " ").replace(EXPECT_ERROR_FLAG, " ").trim();
      const highlighted: Code = { ...node, meta: meta || null };

      const attributes: { type: "mdxJsxAttribute"; name: string; value: string | null }[] = [
        { type: "mdxJsxAttribute", name: "code", value: node.value },
      ];
      // Atribut tanpa nilai di MDX berarti `true`, sama seperti <RunnableCode expectError />.
      if (EXPECT_ERROR_FLAG.test(node.meta)) {
        attributes.push({ type: "mdxJsxAttribute", name: "expectError", value: null });
      }

      parent.children[index] = {
        type: "mdxJsxFlowElement",
        name: "RunnableCode",
        attributes,
        children: [highlighted],
      } as unknown as Code;
    });
  };
}
