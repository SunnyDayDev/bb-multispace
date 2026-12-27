import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globalSetup: ["@get-bb/plugin-sdk/testing/vitest-global-setup"],
    silent: "passed-only",
    name: "bb-plugin-multispace",
    include: ["tests/**/*.test.{mjs,ts,tsx}"],
    exclude: ["node_modules/**"],
  },
});
