import type { Options as MdxOptions } from "@content-collections/mdx";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { remarkRunnableCode } from "./remark-runnable-code";
import { shikiTheme } from "./shiki-theme";

const prettyCode: PrettyCodeOptions = {
  // rehype-pretty-code membawa tipe shiki versi lama; strukturnya identik dengan shiki v4.
  theme: shikiTheme as PrettyCodeOptions["theme"],
  keepBackground: false,
  defaultLang: { block: "plaintext" },
};

export const mdxOptions: MdxOptions = {
  remarkPlugins: [remarkGfm, remarkRunnableCode],
  rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCode]],
};
