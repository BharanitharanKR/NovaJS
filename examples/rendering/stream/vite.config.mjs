import { defineConfig } from "vite";
// Exercises the current @nova_js/vite-plugin pipeline: native JSX compiler by
// default, native lazy/refresh passes, @nova_js/core/refresh HMR runtime, and
// the built-in lazy() manifest handling (`virtual:nova-manifest`).
import nova from "@nova_js/vite-plugin";

export default defineConfig({
  root: import.meta.dirname,
  publicDir: "../shared/static",
  plugins: [nova({ ssr: true })],
  build: {
    // The plugin reads the client manifest from <root>/dist/client, so the
    // client build must use `--outDir dist/client` (see package.json).
    manifest: true,
    rollupOptions: {
      input: new URL("./client.tsx", import.meta.url).pathname
    }
  },
  server: { port: 3000 }
});
