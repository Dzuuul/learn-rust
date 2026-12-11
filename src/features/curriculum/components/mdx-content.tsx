import { MDXContent } from "@content-collections/mdx/react";
import { RunnableCode } from "@/features/runner/components/runnable-code";
import { Visual } from "@/features/visuals/visual";
import { Callout } from "./callout";
import { Fact } from "./fact";

const components = { Callout, Fact, RunnableCode, Visual };

export function MdxContent({ code }: { code: string }) {
  return (
    <div className="prose-lesson">
      <MDXContent code={code} components={components} />
    </div>
  );
}
