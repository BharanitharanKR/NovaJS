// Pins the versions a scaffolded app installs to the NovaJS packages being
// released alongside this CLI.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const version = dir =>
  JSON.parse(readFileSync(join(pkgDir, "..", dir, "package.json"), "utf8")).version;
const versions = {
  "@nova_js/core": version("nova"),
  "@nova_js/web": version("web"),
  "@nova_js/router": version("router"),
  "@nova_js/vite-plugin": version("vite-plugin")
};
writeFileSync(join(pkgDir, "versions.json"), JSON.stringify(versions, null, 2) + "\n");
console.log("create-novajs: pinned", versions);
