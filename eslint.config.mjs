import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    files: ["src/**/*.{ts,tsx,js,jsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='style']",
          message:
            "Use shared CSS tokens and classes instead of inline styles.",
        },
        {
          selector: "AssignmentExpression[left.object.property.name='style']",
          message: "Use CSS classes or data attributes instead of DOM styles.",
        },
        {
          selector: "CallExpression[callee.object.property.name='style']",
          message: "Use CSS classes or data attributes instead of DOM styles.",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "generated/**",
    "out/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
    "research/captures/**",
  ]),
]);
