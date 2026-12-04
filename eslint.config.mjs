import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Сгенерированный клиент Prisma — не наш код.
    "src/generated/**",
    // Отчёты и записи сквозного прогона — не наш код.
    "e2e/report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
