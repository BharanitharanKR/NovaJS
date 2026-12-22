import { defineConfig } from "vite";
import nova from "@novajs/vite-plugin";

export default defineConfig({
  plugins: [nova()],
  server: { port: 3007 },
  preview: { port: 3007 }
});
