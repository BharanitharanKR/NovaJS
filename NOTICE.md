# Notice

NovaJS is a fork of [SolidJS](https://github.com/solidjs/solid), created by
Ryan Carniato and the Solid contributors, and released under the MIT License.

This repository started from these upstream sources:

| NovaJS package                                         | Upstream source                                                                                  | Commit    |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | --------- |
| `@nova_js/core`, `@nova_js/*` runtime, compilers, diagnostics | [solidjs/solid](https://github.com/solidjs/solid) (`solid-js` 2.0.6)                             | `3f71998` |
| `@nova_js/vite-plugin`                                  | [solidjs/solid-vite-plugin](https://github.com/solidjs/solid-vite-plugin) (`@solidjs/vite-plugin` 3.0.1) | `cbc6ce2` |
| `@nova_js/router`                                       | [solidjs/solid-router](https://github.com/solidjs/solid-router) (`@solidjs/router` 2.0.1)        | `7347290` |

The original copyright notices are kept in every `LICENSE` file, as the MIT
License requires.

"Solid" and "SolidJS" are names of the upstream project. NovaJS is an
independent project and is not affiliated with or endorsed by the SolidJS team.

## Upstream references

Package names were changed (`solid-js` → `@nova_js/core`, `@solidjs/*` → `@nova_js/*`),
but the API is the same as SolidJS 2.0. Links to `docs.solidjs.com` and to
upstream GitHub issues are kept on purpose: they are still the most complete
reference for the shared API. Read `solid-js` as `@nova_js/core` and `@solidjs/web`
as `@nova_js/web` when following them. Mentions of "Solid 1.x" refer to the
upstream 1.x line that the 2.0 API replaced.
