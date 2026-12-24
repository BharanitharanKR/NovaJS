/// <reference types="vitest" />

// Tier-1 SSR-lane bench config. Mirrors `vite.config.server.mjs` (node
// environment, SSR-mode JSX compile, server-build aliases) but only picks up
// `*.bench.tsx` files in `test/server/`. Run via `pnpm bench:server`.

import { defineConfig } from "vitest/config";
// Test JSX compiles with the native Rust compiler by default;
// `JSX_COMPILER=babel` switches to the Babel transform for A/B.
import novaPlugin from "@nova_js/vite-plugin";

const compiler = process.env.JSX_COMPILER === "babel" ? "babel" : "native";
import codspeedPlugin from "@codspeed/vitest-plugin";
import { resolve } from "path";

const rootDir = resolve(import.meta.dirname);

export default defineConfig({
  plugins: [
    // Vitest compiles with `dev: true`, and `sourceNames` follows `dev` in
    // both compilers — which, for SSR output, keeps `createComponent(Comp,
    // props, "Name")` in place of the inlined `Comp(props)` so the dev/observe
    // runtime can run each component under a labelled transparent owner.
    // That owner is the diagnostics tier's cost, not the SSR runtime cost
    // this lane tracks (search-results: 50 items is ~24% of the render under
    // CodSpeed). Pinned off so the lane keeps measuring the production
    // component shape the way it did before the default followed `dev`.
    novaPlugin({ compiler, nova: { generate: "ssr", hydratable: true, sourceNames: false } }),
    codspeedPlugin()
  ],
  test: {
    // Unpinned tiering makes some counts flip between two levels from run to run (#5141).
    execArgv: ["--always-sparkplug"],
    environment: "node",
    include: ["test/server/**/*.bench.tsx"],
    globals: true,
    benchmark: {
      include: ["test/server/**/*.bench.tsx"],
      exclude: ["**/node_modules/**", "test/*.bench.tsx"]
    }
  },
  resolve: {
    conditions: ["node"],
    alias: {
      // as in vite.config.server.mjs: the server-function runtime and the
      // codec subpaths it imports, ahead of the bare "@nova_js/web" alias
      "@nova_js/web/server-functions/server": resolve(rootDir, "server-functions/dist/server.js"),
      "@nova_js/web/serialization/decode": resolve(rootDir, "serialization/dist/decode.js"),
      "@nova_js/web/serialization": resolve(rootDir, "serialization/dist/serialization.js"),
      "@nova_js/web": resolve(rootDir, "src/index.server.ts"),
      // Before "@nova_js/core": a string alias prefix-matches its subpaths.
      "@nova_js/core/internal": resolve(rootDir, "../nova/src/internal.ts"),
      "@nova_js/core": resolve(rootDir, "../nova/src/server/index.ts")
    }
  }
});
