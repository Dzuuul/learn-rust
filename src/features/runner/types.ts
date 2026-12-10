export type RunMode = "run" | "test";

/** Hasil mentah dari Rust Playground setelah dibersihkan dari log cargo. */
export type Execution = {
  success: boolean;
  stdout: string;
  stderr: string;
};

export type TestCase = {
  name: string;
  passed: boolean;
};

export type TestReport = {
  /** false jika kode gagal dikompilasi sehingga test tidak sempat berjalan. */
  compiled: boolean;
  passedCount: number;
  failedCount: number;
  tests: TestCase[];
  /** Bagian "failures:" dari output, berisi pesan assert yang gagal. */
  failureDetails: string;
};
