const CARGO_NOISE = [
  /^\s*Compiling playground v[\d.]+ \(\/playground\)$/,
  /^\s*Finished `\w+` profile .*$/,
  /^\s*Running `target\/.*`$/,
  /^\s*Running unittests .*$/,
  /^\s*Doc-tests playground$/,
  /^error: test failed, to rerun pass .*$/,
];

/** Buang baris log cargo yang tidak relevan bagi pelajar, sisakan diagnostik kompilator. */
export function cleanStderr(stderr: string): string {
  return stderr
    .split("\n")
    .filter((line) => !CARGO_NOISE.some((pattern) => pattern.test(line)))
    .join("\n")
    .trim();
}
