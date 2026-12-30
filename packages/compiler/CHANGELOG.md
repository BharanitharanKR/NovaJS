# @nova_js/compiler

## 2.0.7

### Patch Changes

- 7aee69a: `transform()` and `transformAsync()` accept the documented `syntax` option (`"auto"`, `"jsx"`, `"tsrx"`) instead of throwing "unknown option". `syntax: "jsx"` also works on files named `.tsrx`. Any other value throws a `TypeError`.
- a7a2428: Refresh the npm package pages: READMEs, badges and links now point at NovaJS, and the package metadata lists NovaJS only. `@nova_js/babel-plugin` no longer ships its build logs or its tsconfig and Vite config.

## 2.0.6

### Patch Changes

- 0d95031: The packages publish under the `@nova_js` npm organization. The core runtime is `@nova_js/core` (npm refuses `nova-js` as too close to an existing package), alongside `@nova_js/web`, `@nova_js/vite-plugin`, `@nova_js/router` and the rest, with JSX compiled against `@nova_js/web` (`jsxImportSource: "@nova_js/web"`). `create-novajs` keeps its name.
