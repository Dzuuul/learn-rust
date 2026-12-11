import { cn } from "@/lib/utils";

export type CommandLine = { input: string; output: string; error: boolean };

/** Perintah dan keluarannya, baris demi baris, seperti di terminal (simulator Redis dan Git). */
export function CommandLog({ prompt, lines }: { prompt: string; lines: CommandLine[] }) {
  return (
    <pre className="max-h-80 overflow-auto rounded-lg border bg-code px-4 py-3 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap">
      {lines.length === 0 && "(belum ada perintah)"}
      {lines.map((line, i) => (
        <span key={i} className="block">
          <span className="text-muted-foreground">
            {prompt} {line.input}
          </span>
          {line.output && (
            <>
              {"\n"}
              <span className={cn(line.error && "text-oxide")}>{line.output}</span>
            </>
          )}
        </span>
      ))}
    </pre>
  );
}
