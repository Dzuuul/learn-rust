import { MDXContent } from "@content-collections/mdx/react";
import { RunnableCode } from "@/features/runner/components/runnable-code";
import { Callout } from "./callout";

const components = { Callout, RunnableCode };

export function MdxContent({ code }: { code: string }) {
  return (
    <div className="prose-lesson">
      <MDXContent code={code} components={components} />
    </div>
  );
}
