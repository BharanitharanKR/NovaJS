// Local copy of @nova_js/vite-plugin's `virtual-nova-manifest.d.ts` declaration
// (the subpath .d.ts isn't reachable under moduleResolution "Bundler" because
// the plugin's `exports` map only exposes the package root).
declare module "virtual:nova-manifest" {
  import type { ViteManifest } from "@nova_js/vite-plugin";
  const manifest: ViteManifest;
  export default manifest;
}
