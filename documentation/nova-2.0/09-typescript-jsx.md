# RFC: TypeScript and JSX ownership

> **Frozen design record (2.0.0, 2026-11-17).** This RFC is history: it records why 2.0 is shaped this way, and later changes are not folded back in. Current behavior is on the docs site (https://docs.solidjs.com), in [`MIGRATION.md`](MIGRATION.md) and, for async semantics, in `packages/signals/docs/RULES-FUNDAMENTALS.md` / `RULES-DERIVED.md`.

**Start here:** If you're migrating an app, read the migration guide first: [MIGRATION.md](MIGRATION.md)

## Summary

Nova 2.0 moves JSX type ownership out of `@nova_js/core` and into renderer packages. The core package owns renderer-neutral component and child types. `@nova_js/web`, `@nova_js/h`, and custom renderers own their JSX namespaces, intrinsic elements, and `jsx-runtime` / `jsx-dev-runtime` type entries.

For web apps, TypeScript should resolve JSX from `@nova_js/web`:

```json
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "@nova_js/web"
  }
}
```

## Motivation

`@nova_js/core` is the renderer-neutral UI core, but its old TypeScript surface implicitly depended on DOM JSX types. That made non-web renderers and DOM-free TypeScript environments inherit web types even when they did not import `@nova_js/web`.

Renderer-owned JSX keeps the dependency direction aligned with runtime ownership:

```text
@nova_js/core              // component model and renderer-neutral renderable values
@nova_js/web          // DOM JSX namespace and DOM intrinsic elements
@nova_js/h            // hyperscript JSX namespace
@nova_js/universal    // custom renderer primitive, renderer supplies JSX types
```

## Detailed design

### `@nova_js/core` owns renderer-neutral renderable types

Core component and child APIs use `Element` from `@nova_js/core`. It represents values Nova can carry through component trees without naming DOM node types.

```ts
import type { Element, Component, ParentComponent } from "@nova_js/core";

const App: Component = () => "hello";
const Layout: ParentComponent = props => props.children;
```

Use this type for renderer-neutral component APIs. Do not import `JSX` from `@nova_js/core`; it is no longer exported.

### Renderer packages own JSX namespaces

For DOM JSX, import renderer-specific helper types from `@nova_js/web`:

```ts
import type { ComponentProps, JSX } from "@nova_js/web";

type ButtonProps = ComponentProps<"button">;
type ClickHandler = JSX.EventHandler<HTMLButtonElement, MouseEvent>;
```

`@nova_js/web/jsx-runtime` and `@nova_js/web/jsx-dev-runtime` provide the TypeScript JSX namespace for web projects. `@nova_js/core/jsx-runtime` and `@nova_js/core/jsx-dev-runtime` are removed.

### Hyperscript JSX uses `@nova_js/h`

Projects using the automatic JSX transform with hyperscript should point `jsxImportSource` at `@nova_js/h`:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@nova_js/h"
  }
}
```

`@nova_js/h` keeps its distinct JSX element surface because hyperscript can represent function elements in ways DOM JSX should not.

### Custom renderers provide their own JSX runtime types

Custom renderer packages should expose `./jsx-runtime` and `./jsx-dev-runtime` type entries and define their own `JSX` namespace. See [`@nova_js/universal`](../../packages/universal/README.md#typescript-jsx) for a minimal template.

Renderer packages that ship JSX declarations can specialize `JSX.Element` at build time with the JSX customize generator in `@nova_js/web`.

## Migration / replacement

| 1.x / earlier 2.0 betas                    | Replacement                                     |
| ------------------------------------------ | ----------------------------------------------- |
| `"jsxImportSource": "@nova_js/core"`            | `"jsxImportSource": "@nova_js/web"` for web JSX |
| `@nova_js/core/jsx-runtime`                     | `@nova_js/web/jsx-runtime`                      |
| `@nova_js/core/jsx-dev-runtime`                 | `@nova_js/web/jsx-dev-runtime`                  |
| `import type { JSX } from "@nova_js/core"`      | `import type { JSX } from "@nova_js/web"`       |
| `ComponentProps<"button">` from `@nova_js/core` | `ComponentProps<"button">` from `@nova_js/web`  |
| Renderer-neutral `JSX.Element` annotations | `Element` from `@nova_js/core`                       |

## Removals

| Removed from `@nova_js/core`            | Replacement / notes                                              |
| ---------------------------------- | ---------------------------------------------------------------- |
| `JSX` namespace export             | Import renderer JSX types from the renderer package              |
| `JSXElement` alias                 | Use `Element` from `@nova_js/core` for renderer-neutral values        |
| `@nova_js/core/jsx-runtime`             | Use the renderer runtime, usually `@nova_js/web/jsx-runtime`     |
| `@nova_js/core/jsx-dev-runtime`         | Use the renderer runtime, usually `@nova_js/web/jsx-dev-runtime` |
| DOM intrinsic element helper types | Import DOM helper types from `@nova_js/web`                      |

## Alternatives considered

- Keeping a renderer-neutral `JSX` namespace in `@nova_js/core` was rejected because TypeScript's JSX namespace still becomes the source of renderer-specific intrinsic element and element-type behavior.
- Keeping `@nova_js/core/jsx-runtime` as a compatibility re-export was rejected because it would continue to make `@nova_js/core` look like the JSX owner and hide incorrect `jsxImportSource` configuration.
