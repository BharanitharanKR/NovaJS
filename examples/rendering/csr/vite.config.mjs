import { defineConfig } from "vite";
// Exercises the current @nova_js/vite-plugin pipeline: native JSX compiler by
// default, native lazy/refresh passes, @nova_js/core/refresh HMR runtime.
import nova from "@nova_js/vite-plugin";

export default defineConfig({
  root: import.meta.dirname,
  publicDir: "../shared/static",
  plugins: [nova()],
  server: { port: 3000 },
  preview: { port: 3000 }
});
