import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Tailwind color utilities that use a raw palette color
// Feature code should use semantic tokens instead
const PALETTE_COLORS =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTILITIES =
  "bg|text|border|ring|outline|divide|fill|stroke|from|via|to|placeholder|shadow|accent|caret|decoration";
const RAW_PALETTE_REGEX = `/\\b(${UTILITIES})-((${PALETTE_COLORS})-\\d+|white|black)\\b/`;
const RAW_PALETTE_MESSAGE =
  "Use a semantic color token (bg-surface, text-content-muted, ...) instead of a raw palette color. See ADR 0001."

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.tsx",  "*.module.css"],
    ignores: ["app/components/ui/**", "**/*.test.tsx"],
    rules: {
      "no-restricted-syntax": [
        "warn",
        {
          selector: `Literal[value=${RAW_PALETTE_REGEX}]`,
          message: RAW_PALETTE_MESSAGE,
        },
        {
          selector: `TemplateElement[value.raw=${RAW_PALETTE_REGEX}]`,
          message: RAW_PALETTE_MESSAGE,
        },
        {
          selector: "JSXAttribute[name.name='style']",
          message:
            "Avoid inline style. Use classes, or a shared color component for database colors. See ADR 0003.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "app/generated/**",
  ]),
]);

export default eslintConfig;
