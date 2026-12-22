import { defineConfig } from "vite";
// Exercises the current @novajs/vite-plugin pipeline: native JSX compiler by
// default, native lazy/refresh passes, nova-js/refresh HMR runtime.
import nova from "@novajs/vite-plugin";

export default defineConfig({
  root: import.meta.dirname,
  publicDir: "../shared/static",
  plugins: [nova()],
  server: { port: 3000 },
  preview: { port: 3000 }
});
