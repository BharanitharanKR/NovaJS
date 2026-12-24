<p align="center">
  <img src="assets/logo.svg" alt="NovaJS" width="120" height="120" />
</p>

<h1 align="center">NovaJS</h1>

<p align="center">
  A fine-grained reactive JavaScript framework. No virtual DOM — templates compile to real DOM, and only the code that depends on a piece of state re-runs when it changes.
</p>

NovaJS is built on the [SolidJS](https://github.com/solidjs/solid) 2.0 codebase (see [NOTICE.md](NOTICE.md)). It ships everything an app needs from one monorepo: the reactive runtime, the web renderer, a native Rust JSX compiler, a Vite plugin, a router, and a project generator.

## Quick start

```sh
npm create novajs@latest my-app
cd my-app
npm install
npm run dev
```

Pick a template with `--template basic` (signals, stores, async) or `--template router` (multi-page SPA).

> **Before the packages are on npm**, scaffold against this checkout instead:
>
> ```sh
> pnpm install && pnpm build:all          # in this repository
> node packages/create-novajs/index.js ../my-app --local .
> cd ../my-app && pnpm install && pnpm dev
> ```

### Add NovaJS to an existing Vite project

Every package is under the `@nova_js/` npm scope (with an underscore): the core runtime is `@nova_js/core`. The project generator is `create-novajs`.

```sh
npm i @nova_js/core @nova_js/web
npm i -D vite @nova_js/vite-plugin
```

```ts
// vite.config.ts
import { defineConfig } from "vite";
import nova from "@nova_js/vite-plugin";

export default defineConfig({
  plugins: [nova()]
});
```

```json
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "@nova_js/web"
  }
}
```

## At a glance

```tsx
import { createSignal } from "@nova_js/core";
import { render } from "@nova_js/web";

function Counter() {
  const [count, setCount] = createSignal(0);
  const doubled = () => count() * 2;

  // The component body runs once. Only `{doubled()}` updates when count changes.
  return <button onClick={() => setCount(c => c + 1)}>{doubled()}</button>;
}

render(() => <Counter />, document.getElementById("app")!);
```

<details>
<summary>What does that compile to?</summary>

The component runs once on mount; reactivity is per expression, not per render. `{doubled()}` compiles to a tracked insert that touches only that one DOM position when `count()` changes.

```js
import { template, delegateEvents, insert } from "@nova_js/web";
import { createSignal } from "@nova_js/core";

const _tmpl$ = /*#__PURE__*/ template(`<button>`);

function Counter() {
  const [count, setCount] = createSignal(0);
  const doubled = () => count() * 2;

  return (() => {
    const _el$ = _tmpl$();
    _el$._$$click = () => setCount(c => c + 1);
    insert(_el$, doubled);
    return _el$;
  })();
}
delegateEvents(["click"]);
```

Reads update on the next microtask (or call `flush()` for synchronous interop). Effects are split into a tracking `compute` phase and a side-effecting `apply` phase.

</details>

## Features

- Fine-grained updates to the real DOM — no virtual DOM diff.
- Reactive primitives: `createSignal`, `createMemo`, `createStore`, `createProjection`.
- Render-once components — a component is a plain function that runs once.
- First-class async: any computation can return a `Promise` or `AsyncIterable`; `<Loading>` is the boundary, `isPending` reports refetches.
- Optimistic UI (`createOptimistic`, `createOptimisticStore`) and `action(...)` mutations.
- Streaming SSR, progressive hydration, and server functions through the Vite plugin.
- Native Oxc-based JSX compiler written in Rust, with a Babel fallback.
- Router with config-object routes, typed params, lazy routes and preloading.
- Custom renderers through `@nova_js/universal`; Web Components through `@nova_js/element`.
- TypeScript-first, JSX-first.

## Learn

- [`packages/nova/CHEATSHEET.md`](packages/nova/CHEATSHEET.md) — the whole API on one page.
- [`packages/nova/skills/nova-2.0/SKILL.md`](packages/nova/skills/nova-2.0/SKILL.md) — the short primer, including the mistakes people (and AI tools) make most.
- [`documentation/nova-2.0/`](documentation/nova-2.0/) — design notes per topic, and the [migration guide](documentation/nova-2.0/MIGRATION.md) for Solid 1.x code.
- [`packages/router/README.md`](packages/router/README.md) and [`packages/vite-plugin/README.md`](packages/vite-plugin/README.md).
- [`examples/`](examples/) — todos, hackernews (SPA and server components), chat, notes, canvas, and more.

The API matches SolidJS 2.0, so the [SolidJS docs](https://docs.solidjs.com) also apply: read `solid-js` as `@nova_js/core` and `@solidjs/*` as `@nova_js/*`.

## Packages

| Package                 | Path                     | Purpose                                                               |
| ----------------------- | ------------------------ | --------------------------------------------------------------------- |
| `@nova_js/core`         | `packages/nova`          | Core runtime — components, flow controls, context, hydration.         |
| `@nova_js/signals`      | `packages/signals`       | Reactive primitives — signals, memos, effects, stores.                |
| `@nova_js/web`          | `packages/web`           | Web platform runtime — `render`, `hydrate`, SSR, `Portal`, `dynamic`. |
| `@nova_js/router`       | `packages/router`        | Universal router.                                                     |
| `@nova_js/vite-plugin`  | `packages/vite-plugin`   | Vite integration — JSX compile, HMR, SSR, server functions.           |
| `@nova_js/compiler`     | `packages/compiler`      | Native (Rust/Oxc) JSX compiler.                                       |
| `@nova_js/babel-plugin` | `packages/babel-plugin`  | Babel JSX compiler.                                                   |
| `@nova_js/h`            | `packages/h`             | Hyperscript / JSX factory.                                            |
| `@nova_js/html`         | `packages/html`          | Build-less tagged template literals.                                  |
| `@nova_js/universal`    | `packages/universal`     | Runtime for custom renderers.                                         |
| `@nova_js/element`      | `packages/element`       | Web Components wrapper.                                               |
| `@nova_js/diagnostics`  | `packages/diagnostics`   | Dev-only diagnostics harness for tests and agents.                    |
| `create-novajs`         | `packages/create-novajs` | Project generator (`npm create novajs`).                              |

## Developing NovaJS

Requirements: Node.js 22.12+, pnpm 11, and a Rust toolchain (1.95+, via [rustup](https://rustup.rs)) for the native compiler.

```sh
pnpm install
pnpm build:compiler   # native JSX compiler (Rust) — needed by the Vite plugin, tests and examples
pnpm build            # every JS package and example
pnpm test             # unit, type and typecheck suites
```

Run an example with `pnpm --filter todos-example dev`.

The core runtime (`@nova_js/core`, `@nova_js/signals`, `@nova_js/web`, `@nova_js/universal`, `@nova_js/diagnostics`) always shares one version; release with [changesets](.changeset/README.md) (`pnpm bump`, then `pnpm version-packages`).

## Browser support

The last two years of Firefox, Safari, Chrome and Edge (desktop and mobile). On the server: Node LTS, the latest Deno, and Cloudflare Workers.

## License

MIT. NovaJS keeps the SolidJS copyright notices; see [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
