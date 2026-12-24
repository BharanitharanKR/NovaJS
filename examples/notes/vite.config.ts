import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import nova from "@nova_js/vite-plugin";

// The same turnkey setup as ../hackernews, plus the one piece a read-only app
// never needs: `serverFunctions.serverSetup` names a module evaluated in the
// server-function handler graph, where this app registers the router's
// single-flight collector. With it, a mutation's response carries the
// redirect, the invalidated data, AND the invalidated server-component
// markup in one round trip.
export default defineConfig({
  resolve: {
    alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) }
  },
  server: { port: 3006 },
  plugins: [
    nova({
      start: {},
      ssr: true,
      serverFunctions: { components: true, serverSetup: "src/server-config.ts" }
    })
  ]
});
