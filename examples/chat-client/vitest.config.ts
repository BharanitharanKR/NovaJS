import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import nova from "@nova_js/vite-plugin";

// The acceptance test runs the view against the server function in-process:
// without `serverFunctions`, `"use server"` is left alone and `reply` is a
// plain async generator, so the fake model streams straight into the
// projection, under jsdom, with the dev channels @nova_js/diagnostics reads.
export default defineConfig({
  resolve: {
    alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) },
    conditions: ["development", "browser"]
  },
  plugins: [nova()],
  test: { environment: "jsdom", dir: "test" }
});
