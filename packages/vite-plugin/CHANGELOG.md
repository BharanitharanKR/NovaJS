# @nova_js/vite-plugin

## 3.0.3

### Patch Changes

- a7a2428: Refresh the npm package pages: READMEs, badges and links now point at NovaJS, and the package metadata lists NovaJS only. `@nova_js/babel-plugin` no longer ships its build logs or its tsconfig and Vite config.
- Updated dependencies [7aee69a]
- Updated dependencies [a7a2428]
  - @nova_js/compiler@2.0.7
  - @nova_js/core@2.0.8
  - @nova_js/web@2.0.8
  - @nova_js/babel-plugin@2.0.7

## 3.0.2

### Patch Changes

- 0d95031: The packages publish under the `@nova_js` npm organization. The core runtime is `@nova_js/core` (npm refuses `nova-js` as too close to an existing package), alongside `@nova_js/web`, `@nova_js/vite-plugin`, `@nova_js/router` and the rest, with JSX compiled against `@nova_js/web` (`jsxImportSource: "@nova_js/web"`). `create-novajs` keeps its name.
- 78229cc: Server components that import a `server-only` module no longer fail the client build. With `serverFunctions: { components: true }`, the client build loads the modules a `'use server'` function reaches to collect their stylesheets; loading them resolved their `server-only` marker in the client environment and tripped the boundary guard, although the client compile had already removed that code. A marker imported by a module only that crawl loaded is now checked against the written bundle instead, so the build still fails when server-only code really reaches the client.
- Updated dependencies [0d95031]
- Updated dependencies [098aafd]
- Updated dependencies [88526b2]
  - @nova_js/core@2.0.7
  - @nova_js/web@2.0.7
  - @nova_js/compiler@2.0.6
  - @nova_js/babel-plugin@2.0.6
