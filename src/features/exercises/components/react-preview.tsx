"use client";

import { Component, useState, type ComponentType, type ReactNode } from "react";
import { reactScope } from "@/features/ts-run/react-scope";

/** Mengambil komponen `App` dari kode pelajar (yang sudah diterjemahkan). */
function loadApp(js: string): ComponentType | null {
  const body = `${js}\n;return typeof App === "function" ? App : null;`;
  try {
    return new Function(...Object.keys(reactScope), body)(...Object.values(reactScope));
  } catch {
    return null;
  }
}

class Boundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };
  static getDerivedStateFromError(error: unknown) {
    return { message: String(error) };
  }
  render() {
    return this.state.message ? (
      <p className="text-sm text-oxide">{this.state.message}</p>
    ) : (
      this.props.children
    );
  }
}

/**
 * Pratinjau interaktif `App`. Yang dijalankan hanya kode yang diketik pelajar sendiri di
 * browsernya, dan sudah lebih dulu berhasil dijalankan di web worker.
 */
export function ReactPreview({ js }: { js: string }) {
  // Dibuat sekali per hasil jalankan (induknya diberi `key` baru), agar state tidak hilang.
  const [App] = useState(() => loadApp(js));
  if (!App) return null;
  return (
    <section aria-label="Pratinjau" className="rounded-lg border border-dashed bg-card p-4">
      <p className="mb-2 text-xs text-muted-foreground">Pratinjau App</p>
      <div className="[&_button]:rounded-md [&_button]:border [&_button]:px-3 [&_button]:py-1 [&_input]:rounded-md [&_input]:border [&_input]:px-2 [&_ul]:list-disc [&_ul]:pl-5">
        <Boundary>
          <App />
        </Boundary>
      </div>
    </section>
  );
}
