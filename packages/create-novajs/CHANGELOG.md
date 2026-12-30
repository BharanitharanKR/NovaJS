# create-novajs

## 0.2.0

### Minor Changes

- c737d99: Add a `three` template: a full-window Three.js scene with a NovaJS HUD on top (`npm create novajs@latest my-scene -- --template three`).

## 0.1.1

### Patch Changes

- 0d95031: The packages publish under the `@nova_js` npm organization. The core runtime is `@nova_js/core` (npm refuses `nova-js` as too close to an existing package), alongside `@nova_js/web`, `@nova_js/vite-plugin`, `@nova_js/router` and the rest, with JSX compiled against `@nova_js/web` (`jsxImportSource: "@nova_js/web"`). `create-novajs` keeps its name.
