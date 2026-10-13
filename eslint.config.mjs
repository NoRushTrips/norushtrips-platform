import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

// Single flat config for the monorepo. Each workspace runs `eslint .` and
// ESLint resolves this file by walking up from the workspace directory.
export default defineConfig([
  globalIgnores([
    "**/node_modules/**",
    "**/.next/**",
    "**/.turbo/**",
    "**/dist/**",
    "**/next-env.d.ts",
  ]),
  {
    files: ["packages/**/*.{ts,tsx}"],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },
  {
    files: ["apps/**/*.{js,mjs,ts,tsx}"],
    // settings.next.rootDir defaults to the cwd, i.e. each app's own directory.
    extends: [nextVitals, nextTs],
  },
]);
