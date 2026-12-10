import type { Code, Root } from "mdast";
import { visit } from "unist-util-visit";

const RUN_FLAG = /(^|\s)run(\s|$)/;
/** Penanda untuk skrip verifikasi: contoh ini memang sengaja gagal dikompilasi. */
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

      parent.children[index] = {
        type: "mdxJsxFlowElement",
        name: "RunnableCode",
        attributes: [{ type: "mdxJsxAttribute", name: "code", value: node.value }],
        children: [highlighted],
      } as unknown as Code;
    });
  };
}
