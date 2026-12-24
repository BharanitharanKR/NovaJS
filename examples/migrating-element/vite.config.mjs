import { defineConfig } from "vite";
// Exercises the current @nova_js/vite-plugin pipeline: native JSX compiler by
// default, native lazy/refresh passes, @nova_js/core/refresh HMR runtime.
import nova from "@nova_js/vite-plugin";

export default defineConfig({
  plugins: [nova()],
  server: { port: 3003 },
  preview: { port: 3003 }
});
