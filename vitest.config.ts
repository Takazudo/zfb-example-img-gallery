import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
  // zudo-react JSX for the .tsx files in the `ssr` project. Island and
  // ClientRouter import the zudo-react jsx-runtime themselves.
  oxc: { jsx: { runtime: "automatic", importSource: "@takazudo/zfb/zudo-react" } },
  ssr: {
    noExternal: ["@takazudo/zfb", "@takazudo/zfb-runtime"],
  },
  test: {
    // Vitest v4 compatibility: preserve mock call history.
    // Remove after tests no longer rely on calls from setup or earlier tests.
    // https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
    // https://vitest.dev/guide/migration/#clearmocks-is-enabled-by-default
    clearMocks: false,
    // Vitest v4 compatibility: keep separate Vite servers for inline projects.
    // Remove when plugins and config hooks can run once for shared projects.
    // https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
    // https://vitest.dev/guide/migration/#inline-projects-share-the-vite-server-by-default
    sharedViteServer: false,
    passWithNoTests: true,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/unit/**/*.test.ts"],
          exclude: ["e2e/**"],
        },
      },
      {
        extends: true,
        test: {
          name: "ssr",
          environment: "node",
          setupFiles: ["tests/helpers/island-build.ts"],
          include: ["tests/ssr/**/*.test.tsx"],
          exclude: ["e2e/**"],
        },
      },
      {
        extends: true,
        test: {
          name: "handlers",
          environment: "node",
          setupFiles: ["tests/helpers/island-build.ts"],
          include: ["tests/handlers/**/*.test.ts"],
          exclude: ["e2e/**"],
        },
      },
      {
        extends: true,
        // Runs inside the real Workers runtime with this repo's bindings.
        plugins: [cloudflareTest({ wrangler: { configPath: "./wrangler.toml" } })],
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          exclude: ["e2e/**"],
        },
      },
    ],
  },
});
