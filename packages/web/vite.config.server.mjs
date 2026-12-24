/// <reference types="vitest" />

import { defineConfig } from "vitest/config";
// Test JSX compiles with the native Rust compiler by default;
// `JSX_COMPILER=babel` switches to the Babel transform for A/B.
import novaPlugin from "@nova_js/vite-plugin";

const compiler = process.env.JSX_COMPILER === "babel" ? "babel" : "native";
import { resolve } from "path";
// `LOWER_SHOW=1` compiles with `<Show>` lowered to a ternary, as production
// builds do (dev builds keep the component).
const lowerShow = process.env.LOWER_SHOW === "1" ? { lowerShow: true } : {};

const rootDir = resolve(import.meta.dirname);

export default defineConfig({
  // `sourceNames`: what the vite plugin's dev/observe postures pass, so
  // compiled `<Comp />` reaches the server `createComponent` with its label
  // and diagnostics carry `ownerPath` (server-diagnostics.spec.tsx pins it).
  plugins: [
    novaPlugin({
      compiler,
      nova: { generate: "ssr", hydratable: true, sourceNames: true, ...lowerShow }
    })
  ],
  test: {
    environment: "node",
    include: ["test/server/**/*.spec.tsx"],
    globals: true,
    pool: "threads"
  },
  resolve: {
    conditions: ["node"],
    alias: {
      "@nova_js/web/server-functions/server": resolve(rootDir, "server-functions/dist/server.js"),
      "@nova_js/web/server-functions/client": resolve(rootDir, "server-functions/dist/client.js"),
      "@nova_js/web/frames/server": resolve(rootDir, "frames/dist/server.js"),
      // the transport's lazy codec imports — without these the bare
      // "@nova_js/web" alias below swallows the subpath
      "@nova_js/web/serialization/decode": resolve(rootDir, "serialization/dist/decode.js"),
      "@nova_js/web/serialization": resolve(rootDir, "serialization/dist/serialization.js"),
      "@nova_js/web": resolve(rootDir, "src/index.server.ts"),
      // Before "@nova_js/core": a string alias prefix-matches its subpaths.
      "@nova_js/core/internal": resolve(rootDir, "../nova/src/internal.ts"),
      "@nova_js/core": resolve(rootDir, "../nova/src/server/index.ts"),
      // The harness, from source, for the server scenario contract
      // (diagnostics-server-scenario.spec.tsx): its `@nova_js/signals`
      // resolves to the one workspace package, so it shares this `OBSERVE`.
      "@nova_js/diagnostics": resolve(rootDir, "../diagnostics/src/index.ts")
    }
  }
});
