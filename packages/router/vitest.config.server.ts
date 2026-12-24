// Server-mode test config: node resolve conditions so @nova_js/web and
// @nova_js/core resolve to their server builds (isServer true, real request-event
// scoping via @nova_js/web/storage). Exercises the server integration in
// src/server.ts, which the jsdom suite cannot reach. The nova plugin runs
// in ssr mode so specs can hand JSX <Route> trees to the collector, and
// compiles hydratable, as apps do: the hydratable server output is what
// shapes where an async render retries from.
import { defineConfig, Plugin } from "vitest/config";
import novaPlugin from "@nova_js/vite-plugin";

export default defineConfig({
  plugins: [novaPlugin({ ssr: true, nova: { hydratable: true } }) as Plugin],
  resolve: {
    conditions: ["node", "module", "development|production"]
  },
  ssr: {
    resolve: {
      conditions: ["node", "module", "development|production"]
    }
  },
  test: {
    environment: "node",
    globals: true,
    include: ["test/server/**/*.spec.{ts,tsx}"],
    // Workspace runtime builds resolve outside node_modules, so Vitest would
    // inline them and `vi.resetModules()` would fork their module state.
    server: { deps: { external: [/\/packages\/(nova|web|signals)\/dist\//] } }
  }
});
