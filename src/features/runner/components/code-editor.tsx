"use client";

import { javascript } from "@codemirror/lang-javascript";
import { rust } from "@codemirror/lang-rust";
import { PostgreSQL, sql } from "@codemirror/lang-sql";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import CodeMirror from "@uiw/react-codemirror";
import { useMemo, type KeyboardEvent } from "react";

/** Warna token memakai CSS variable yang sama dengan blok kode di materi (lihat globals.css). */
const highlightStyle = HighlightStyle.define([
  {
    tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.definitionKeyword, t.modifier, t.self],
    color: "var(--code-keyword)",
  },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName],
    color: "var(--code-function)",
  },
  { tag: [t.string, t.character, t.special(t.string)], color: "var(--code-string)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--code-constant)" },
  { tag: [t.typeName, t.className, t.namespace], color: "var(--code-type)" },
  {
    tag: [t.lineComment, t.blockComment, t.comment],
    color: "var(--code-comment)",
    fontStyle: "italic",
  },
  {
    tag: [t.punctuation, t.bracket, t.operator, t.derefOperator],
    color: "var(--code-punctuation)",
  },
  { tag: t.special(t.variableName), color: "var(--code-constant)" },
]);

const editorTheme = EditorView.theme({
  "&": {
    backgroundColor: "var(--code-bg)",
    color: "var(--code-fg)",
    fontSize: "0.875rem",
  },
  ".cm-content": {
    fontFamily: "var(--font-mono)",
    caretColor: "var(--code-keyword)",
    padding: "0.75rem 0",
  },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.65" },
  ".cm-gutters": { backgroundColor: "var(--code-bg)", color: "var(--code-gutter)", border: "none" },
  ".cm-activeLine": { backgroundColor: "var(--code-active-line)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--code-fg)" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection": {
    backgroundColor: "var(--code-selection) !important",
  },
  ".cm-cursor": { borderLeftColor: "var(--code-keyword)" },
  "&.cm-focused": { outline: "none" },
  ".cm-matchingBracket": { backgroundColor: "var(--code-selection)", color: "inherit" },
});

export type CodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
  /** Dipanggil saat Ctrl/Cmd + Enter ditekan. */
  onRun?: () => void;
  label: string;
  minHeight?: string;
  height?: string;
  language?: "rust" | "sql" | "ts" | "tsx" | "text";
};

const languages = {
  rust: rust(),
  sql: sql({ dialect: PostgreSQL }),
  ts: javascript({ typescript: true }),
  tsx: javascript({ typescript: true, jsx: true }),
  text: [],
};

const baseExtensions = [
  editorTheme,
  syntaxHighlighting(highlightStyle),
  indentUnit.of("    "),
  EditorView.lineWrapping,
];

export function CodeEditor({
  value,
  onChange,
  onRun,
  label,
  minHeight = "12rem",
  height,
  language = "rust",
}: CodeEditorProps) {
  const extensions = useMemo(
    () => [
      languages[language],
      ...baseExtensions,
      EditorView.contentAttributes.of({ "aria-label": label }),
    ],
    [label, language],
  );

  /** Ditangkap di fase capture agar CodeMirror tidak ikut menyisipkan baris baru. */
  function onKeyDownCapture(event: KeyboardEvent) {
    if (onRun && event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      event.stopPropagation();
      onRun();
    }
  }

  return (
    <div onKeyDownCapture={onKeyDownCapture}>
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={extensions}
        theme="none"
        minHeight={minHeight}
        height={height}
        basicSetup={{
          foldGutter: false,
          autocompletion: false,
          highlightActiveLineGutter: true,
          tabSize: 4,
        }}
        className="overflow-hidden rounded-lg border"
      />
    </div>
  );
}
