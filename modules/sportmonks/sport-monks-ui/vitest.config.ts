/// <reference types="vitest" />

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: false,
    environment: "node",
    include: ["src/tests/**/*.{test,spec}.ts"],
    fileParallelism: true,
    forceRerunTriggers: ["**/.test-environments/source-test-build/**"],
    typecheck: {
      enabled: true,
      tsconfig: "./tsconfig.test.json",
      include: ["src/tests/**/*.{test,spec}.ts"],
    },
  },
});