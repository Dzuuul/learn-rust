"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Diagnostics } from "@/features/runner/components/diagnostics";
import { StatusBadge } from "@/features/runner/components/status-badge";

type Props = {
  brokenHtml: string;
  fixedHtml: string;
  compilerError: string;
  fixedOutput: string;
};

export function CompilerDemoToggle({ brokenHtml, fixedHtml, compilerError, fixedOutput }: Props) {
  const [fixed, setFixed] = useState(false);

  return (
    <figure className="min-w-0 overflow-hidden rounded-xl border bg-code shadow-[0_1px_0_var(--border),0_24px_48px_-24px_rgb(27_34_39/0.25)]">
      <figcaption className="flex items-center justify-between gap-3 border-b px-4 py-2.5 text-sm">
        <span className="font-semibold">src/main.rs</span>
        <Button size="sm" variant={fixed ? "ghost" : "default"} onClick={() => setFixed((v) => !v)}>
          {fixed ? "Kembalikan kode yang error" : "Perbaiki dengan &"}
        </Button>
      </figcaption>

      <div
        className="[&_pre]:overflow-x-auto [&_pre]:!bg-transparent [&_pre]:px-4 [&_pre]:py-3 [&_pre]:font-mono [&_pre]:text-[0.8125rem] [&_pre]:leading-relaxed"
        dangerouslySetInnerHTML={{ __html: fixed ? fixedHtml : brokenHtml }}
      />

      <div className="border-t" aria-live="polite">
        <div className="px-4 pt-2.5">
          <StatusBadge tone={fixed ? "success" : "error"}>
            {fixed ? "Berhasil dijalankan" : "Gagal dikompilasi"}
          </StatusBadge>
        </div>
        {fixed ? (
          <pre className="px-4 py-3 font-mono text-[0.8125rem]">{fixedOutput}</pre>
        ) : (
          <Diagnostics text={compilerError} className="demo-diagnostics" />
        )}
      </div>
    </figure>
  );
}
