import { MDXContent } from "@content-collections/mdx/react";
import { RunnableCode } from "@/features/runner/components/runnable-code";
import { Callout } from "./callout";
import { Fact } from "./fact";

const components = { Callout, Fact, RunnableCode };

export function MdxContent({ code }: { code: string }) {
  return (
    <div className="prose-lesson">
      <MDXContent code={code} components={components} />
    </div>
  );
}
