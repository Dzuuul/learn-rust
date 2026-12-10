import { cacheLife } from "next/cache";
import { codeToHtml } from "shiki";
import { shikiTheme } from "@/features/curriculum/mdx/shiki-theme";
import { BROKEN_CODE, COMPILER_ERROR, FIXED_CODE, FIXED_OUTPUT } from "../demo-content";
import { CompilerDemoToggle } from "./compiler-demo-toggle";

async function highlight(code: string) {
  return codeToHtml(code, { lang: "rust", theme: shikiTheme });
}

/** Highlight dilakukan sekali saat build lalu di-cache, sehingga beranda tetap statis. */
export async function CompilerDemo() {
  "use cache";
  cacheLife("max");
  const [brokenHtml, fixedHtml] = await Promise.all([
    highlight(BROKEN_CODE),
    highlight(FIXED_CODE),
  ]);

  return (
    <CompilerDemoToggle
      brokenHtml={brokenHtml}
      fixedHtml={fixedHtml}
      compilerError={COMPILER_ERROR}
      fixedOutput={FIXED_OUTPUT}
    />
  );
}
