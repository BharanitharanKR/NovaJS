/// <reference types="vitest" />

import { defineConfig } from "vitest/config";
// Test JSX compiles with the native Rust compiler by default;
// `JSX_COMPILER=babel` switches to the Babel transform for A/B.
import novaPlugin from "@novajs/vite-plugin";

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
      "@novajs/web/server-functions/server": resolve(rootDir, "server-functions/dist/server.js"),
      "@novajs/web/server-functions/client": resolve(rootDir, "server-functions/dist/client.js"),
      "@novajs/web/frames/server": resolve(rootDir, "frames/dist/server.js"),
      // the transport's lazy codec imports — without these the bare
      // "@novajs/web" alias below swallows the subpath
      "@novajs/web/serialization/decode": resolve(rootDir, "serialization/dist/decode.js"),
      "@novajs/web/serialization": resolve(rootDir, "serialization/dist/serialization.js"),
      "@novajs/web": resolve(rootDir, "src/index.server.ts"),
      // Before "nova-js": a string alias prefix-matches its subpaths.
      "nova-js/internal": resolve(rootDir, "../nova/src/internal.ts"),
      "nova-js": resolve(rootDir, "../nova/src/server/index.ts"),
      // The harness, from source, for the server scenario contract
      // (diagnostics-server-scenario.spec.tsx): its `@novajs/signals`
      // resolves to the one workspace package, so it shares this `OBSERVE`.
      "@novajs/diagnostics": resolve(rootDir, "../diagnostics/src/index.ts")
    }
  }
});
