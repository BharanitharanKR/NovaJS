# RFC: TypeScript and JSX ownership

> **Frozen design record (2.0.0, 2026-11-17).** This RFC is history: it records why 2.0 is shaped this way, and later changes are not folded back in. Current behavior is on the docs site (https://docs.solidjs.com), in [`MIGRATION.md`](MIGRATION.md) and, for async semantics, in `packages/signals/docs/RULES-FUNDAMENTALS.md` / `RULES-DERIVED.md`.

**Start here:** If you're migrating an app, read the migration guide first: [MIGRATION.md](MIGRATION.md)

## Summary

Nova 2.0 moves JSX type ownership out of `nova-js` and into renderer packages. The core package owns renderer-neutral component and child types. `@novajs/web`, `@novajs/h`, and custom renderers own their JSX namespaces, intrinsic elements, and `jsx-runtime` / `jsx-dev-runtime` type entries.

For web apps, TypeScript should resolve JSX from `@novajs/web`:

```json
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "@novajs/web"
  }
}
```

## Motivation

`nova-js` is the renderer-neutral UI core, but its old TypeScript surface implicitly depended on DOM JSX types. That made non-web renderers and DOM-free TypeScript environments inherit web types even when they did not import `@novajs/web`.

Renderer-owned JSX keeps the dependency direction aligned with runtime ownership:

```text
nova-js              // component model and renderer-neutral renderable values
@novajs/web          // DOM JSX namespace and DOM intrinsic elements
@novajs/h            // hyperscript JSX namespace
@novajs/universal    // custom renderer primitive, renderer supplies JSX types
```

## Detailed design

### `nova-js` owns renderer-neutral renderable types

Core component and child APIs use `Element` from `nova-js`. It represents values Nova can carry through component trees without naming DOM node types.

```ts
import type { Element, Component, ParentComponent } from "nova-js";

const App: Component = () => "hello";
const Layout: ParentComponent = props => props.children;
```

Use this type for renderer-neutral component APIs. Do not import `JSX` from `nova-js`; it is no longer exported.

### Renderer packages own JSX namespaces

For DOM JSX, import renderer-specific helper types from `@novajs/web`:

```ts
import type { ComponentProps, JSX } from "@novajs/web";

type ButtonProps = ComponentProps<"button">;
type ClickHandler = JSX.EventHandler<HTMLButtonElement, MouseEvent>;
```

`@novajs/web/jsx-runtime` and `@novajs/web/jsx-dev-runtime` provide the TypeScript JSX namespace for web projects. `nova-js/jsx-runtime` and `nova-js/jsx-dev-runtime` are removed.

### Hyperscript JSX uses `@novajs/h`

Projects using the automatic JSX transform with hyperscript should point `jsxImportSource` at `@novajs/h`:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@novajs/h"
  }
}
```

`@novajs/h` keeps its distinct JSX element surface because hyperscript can represent function elements in ways DOM JSX should not.

### Custom renderers provide their own JSX runtime types

Custom renderer packages should expose `./jsx-runtime` and `./jsx-dev-runtime` type entries and define their own `JSX` namespace. See [`@novajs/universal`](../../packages/universal/README.md#typescript-jsx) for a minimal template.

Renderer packages that ship JSX declarations can specialize `JSX.Element` at build time with the JSX customize generator in `@novajs/web`.

## Migration / replacement

| 1.x / earlier 2.0 betas                    | Replacement                                     |
| ------------------------------------------ | ----------------------------------------------- |
| `"jsxImportSource": "nova-js"`            | `"jsxImportSource": "@novajs/web"` for web JSX |
| `nova-js/jsx-runtime`                     | `@novajs/web/jsx-runtime`                      |
| `nova-js/jsx-dev-runtime`                 | `@novajs/web/jsx-dev-runtime`                  |
| `import type { JSX } from "nova-js"`      | `import type { JSX } from "@novajs/web"`       |
| `ComponentProps<"button">` from `nova-js` | `ComponentProps<"button">` from `@novajs/web`  |
| Renderer-neutral `JSX.Element` annotations | `Element` from `nova-js`                       |

## Removals

| Removed from `nova-js`            | Replacement / notes                                              |
| ---------------------------------- | ---------------------------------------------------------------- |
| `JSX` namespace export             | Import renderer JSX types from the renderer package              |
| `JSXElement` alias                 | Use `Element` from `nova-js` for renderer-neutral values        |
| `nova-js/jsx-runtime`             | Use the renderer runtime, usually `@novajs/web/jsx-runtime`     |
| `nova-js/jsx-dev-runtime`         | Use the renderer runtime, usually `@novajs/web/jsx-dev-runtime` |
| DOM intrinsic element helper types | Import DOM helper types from `@novajs/web`                      |

## Alternatives considered

- Keeping a renderer-neutral `JSX` namespace in `nova-js` was rejected because TypeScript's JSX namespace still becomes the source of renderer-specific intrinsic element and element-type behavior.
- Keeping `nova-js/jsx-runtime` as a compatibility re-export was rejected because it would continue to make `nova-js` look like the JSX owner and hide incorrect `jsxImportSource` configuration.
