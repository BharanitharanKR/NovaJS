import { defineConfig } from "vite";
import nova from "@nova_js/vite-plugin";

export default defineConfig({
  plugins: [nova()],
  server: { port: 3007 },
  preview: { port: 3007 }
});
