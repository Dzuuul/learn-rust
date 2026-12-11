// Menulis public/ts-lib.json: deklarasi pustaka standar yang dibutuhkan compiler di browser.
// Jalankan ulang (`node scripts/gen-ts-lib.mjs`) setelah memperbarui versi TypeScript.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const lib = dirname(createRequire(import.meta.url).resolve("typescript"));
const files = {};

function add(name) {
  if (name in files) return;
  const text = readFileSync(join(lib, name), "utf8");
  files[name] = text.replace(/^\s*\/\/[^/].*\n|\/\*[\s\S]*?\*\/\n?/gm, "");
  for (const [, ref] of text.matchAll(/\/\/\/ <reference lib="([^"]+)"/g)) add(`lib.${ref}.d.ts`);
}

add("lib.es2022.d.ts");
writeFileSync(new URL("../public/ts-lib.json", import.meta.url), JSON.stringify(files));
console.log(`${Object.keys(files).length} file, ${JSON.stringify(files).length} byte`);
