/// <reference types="vitest" />

import { defineConfig } from "vitest/config";
// Test JSX compiles with the native Rust compiler by default;
// `JSX_COMPILER=babel` switches to the Babel transform for A/B.
import novaPlugin from "@nova_js/vite-plugin";

const compiler = process.env.JSX_COMPILER === "babel" ? "babel" : "native";
import { resolve } from "path";

const rootDir = resolve(__dirname);

export default defineConfig({
  plugins: [novaPlugin({ compiler })],
  define: {
    __DEV__: "true",
    __OBSERVE__: "true",
    __TEST__: "true"
  },
  test: {
    environment: "jsdom",
    pool: "threads",
    globals: true,
    exclude: ["**/node_modules/**"]
  },
  resolve: {
    conditions: ["development", "browser"],
    alias: {
      "@nova_js/signals": [resolve(rootDir, "../signals/src")],
      "@nova_js/core": [resolve(rootDir, "../nova/src")],
      "@nova_js/web": [resolve(rootDir, "../web/src")]
    }
  }
});
