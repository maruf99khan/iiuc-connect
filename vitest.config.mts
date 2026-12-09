import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts", "**/*.test.tsx"],
    // "**/" so a worktree's own node_modules under .claude/ is skipped too.
    exclude: ["**/node_modules/**", ".next/**", ".claude/**"],
  },
});
