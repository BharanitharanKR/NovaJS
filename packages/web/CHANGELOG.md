# @nova_js/web

## 2.0.8

### Patch Changes

- a7a2428: Refresh the npm package pages: READMEs, badges and links now point at NovaJS, and the package metadata lists NovaJS only. `@nova_js/babel-plugin` no longer ships its build logs or its tsconfig and Vite config.
- Updated dependencies [a7a2428]
  - @nova_js/core@2.0.8

## 2.0.7

### Patch Changes

- 0d95031: The packages publish under the `@nova_js` npm organization. The core runtime is `@nova_js/core` (npm refuses `nova-js` as too close to an existing package), alongside `@nova_js/web`, `@nova_js/vite-plugin`, `@nova_js/router` and the rest, with JSX compiled against `@nova_js/web` (`jsxImportSource: "@nova_js/web"`). `create-novajs` keeps its name.
- 098aafd: Performance tracks label the document's server spans correctly again: the `nova-shell` metric from the navigation entry showed as ` · server` instead of `shell · server`, and a `nova-boundary` metric showed its raw owner path instead of `boundary <path> · server`.
- Updated dependencies [0d95031]
- Updated dependencies [88526b2]
  - @nova_js/core@2.0.7
