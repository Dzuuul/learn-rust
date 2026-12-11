/** Warna makna: own = pemilik/berhasil, borrow = meminjam, active = jalur yang dibahas. */
export type Tone = "own" | "borrow" | "active" | "warn" | "error" | "idle";

export type MemoryVisual = {
  kind: "memory";
  frames: {
    code: string;
    groups: {
      /** Variabel yang menunjuk ke satu data. `gone` = sudah dipindah atau di-drop. */
      owners: {
        name: string;
        role: "pemilik" | "pinjam" | "pinjam mutable" | "gone";
        note?: string;
      }[];
      target: { label: string; note: string };
    }[];
  }[];
};

export type BranchVisual = {
  kind: "branch";
  input: string;
  arms: { when: string; then: string; tone: Tone }[];
};

export type ChainVisual = {
  kind: "chain";
  steps: { label: string; note?: string; tone: Tone }[];
};

export type LanesVisual = {
  kind: "lanes";
  /** Judul tiap kolom, dari kiri ke kanan. */
  axis: string[];
  /** `from` dan `to` = nomor kolom mulai 1, keduanya termasuk. */
  lanes: { label: string; bars: { from: number; to: number; text: string; tone: Tone }[] }[];
};

export type VisualSpec = (MemoryVisual | BranchVisual | ChainVisual | LanesVisual) & {
  title: string;
  caption: string;
};
