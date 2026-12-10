import { createCssVariablesTheme } from "shiki";

/** Warna token diambil dari CSS variable (--shiki-*) sehingga mengikuti mode terang/gelap. */
export const shikiTheme = createCssVariablesTheme({
  name: "learn-rust",
  variablePrefix: "--shiki-",
  fontStyle: true,
});
