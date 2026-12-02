import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * The golden rule: every style comes from the design system (src/app/globals.css). Class
 * names may not set a value by hand: no arbitrary values like rounded-[10px] or
 * min-[400px], and no raw palette colors like text-red-600 or bg-white. Need a value that
 * isn't there? Add a token. Selectors like data-[state=on]: and [&_svg]: are fine.
 */
const HAND_SET_VALUE =
  "(^|[\\s:])-?(rounded|text|bg|border|ring|outline|fill|stroke|shadow|tracking|leading|font|h|w|size|min-h|min-w|max-h|max-w|p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|top|right|bottom|left|inset|inset-x|inset-y|translate-x|translate-y|scale|rotate|opacity|z|duration|delay|ease|min|max)-\\[";
const PALETTE_COLOR =
  "(^|[\\s:])(text|bg|border|ring|outline|fill|stroke|decoration|from|via|to|shadow|caret|accent)-(white|black|(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]+)";
const message =
  "Use a design-system token instead of a hand-set value (see docs/design-system.md). Add a token to globals.css if it's missing.";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    // shadcn primitives are generated; they build their values from the same tokens.
    ignores: ["src/components/ui/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=/${HAND_SET_VALUE}/]`, message },
        { selector: `TemplateElement[value.raw=/${HAND_SET_VALUE}/]`, message },
        { selector: `Literal[value=/${PALETTE_COLOR}/]`, message },
        { selector: `TemplateElement[value.raw=/${PALETTE_COLOR}/]`, message },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "coverage/**", "playwright-report/**", "next-env.d.ts"]),
]);
