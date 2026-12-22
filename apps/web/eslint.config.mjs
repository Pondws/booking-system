import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { rules: { "func-style": ["error", "declaration"] } },
  {
    // โค้ดของ shadcn: ไม่บังคับกฎการเขียนของเรา จะได้อัปเดตด้วย shadcn add ได้โดยไม่มี diff
    files: ["src/components/ui/**", "src/hooks/use-mobile.ts"],
    rules: { "func-style": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
