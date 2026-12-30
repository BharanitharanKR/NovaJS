<h1 align="center">
  <img src="assets/banner.png" alt="NovaJS" width="640" />
</h1>

<p align="center">
  A fine-grained reactive UI framework. JSX compiles to real DOM, components run once, and when state changes only the code that reads it runs again.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@nova_js/core"><img src="https://img.shields.io/npm/v/@nova_js/core?label=%40nova_js%2Fcore" alt="npm version" /></a>
  <a href="https://github.com/BharanitharanKR/NovaJS/actions/workflows/main-ci.yml"><img src="https://github.com/BharanitharanKR/NovaJS/actions/workflows/main-ci.yml/badge.svg?branch=main" alt="CI status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license" /></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="Pull requests welcome" /></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="packages/nova/CHEATSHEET.md">Cheatsheet</a> ·
  <a href="examples/">Examples</a> ·
  <a href="https://gullstone-light.vercel.app">Live demo</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

## Why NovaJS

- **No virtual DOM.** JSX compiles to real DOM nodes. When a value changes, NovaJS updates the one text node or attribute that reads it. Nothing gets diffed.
- **Components run once.** A component is a plain function that builds its view one time. Nothing re-renders, so there are no dependency arrays or memo wrappers to get wrong.
- **State can change from anywhere.** A signal setter is a plain function. Hand it to a game loop, a WebSocket handler or a `requestAnimationFrame` callback and the UI follows, without that code knowing about components.
- **Small.** A production counter app is about 12 kB gzipped.
- **Full stack when you need it.** Streaming SSR, hydration, server functions, a typed router and a native Rust JSX compiler are all in this repo.

## Quick start

Try it in the browser, with nothing to install: [open the starter app in StackBlitz](https://stackblitz.com/github/BharanitharanKR/NovaJS/tree/main/packages/create-novajs/templates/basic).

Or create a project on your machine:

```sh
npm create novajs@latest my-app
cd my-app
npm install
npm run dev
```

Pick a template with `--template basic` (signals, stores, async data) or `--template router` (a multi-page app).

### Add NovaJS to an existing Vite project

Every package is under the `@nova_js/` npm scope (with an underscore). The core runtime is `@nova_js/core`.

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

The component runs once on mount. Reactivity is per expression, not per render: `{doubled()}` compiles to a tracked insert that touches only that one DOM position when `count()` changes.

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

Writes are batched and applied on the next microtask; call `flush()` when you need them applied right away. Effects are split into a tracking `compute` phase and a side-effecting `apply` phase.

</details>

## UI on top of a render loop

NovaJS suits interfaces that sit over a canvas, WebGL or Three.js scene: HUDs, editors, inspectors, game menus. The render loop owns the scene, NovaJS owns the DOM around it, and the two meet at a setter.

```tsx
import { createSignal } from "@nova_js/core";

const [stats, setStats] = createSignal({ fps: 0, objects: 0 });

// Your engine never imports a component. It gets a function to call.
const engine = new Engine(canvas, { onStats: setStats });

function Hud() {
  // Runs once. Only the two text nodes below change when the engine reports.
  return (
    <div class="hud">
      <b>{stats().fps}</b> fps · <b>{stats().objects}</b> objects
    </div>
  );
}
```

Have the engine report only when a value changes, and the UI does no work on frames where nothing changed.

[Gullstone Light](https://gullstone-light.vercel.app) is a 3D lighthouse game built this way: Three.js draws the sea, the weather and the boats, and NovaJS draws the menus and the HUD.

## Features

- Fine-grained updates to the real DOM, with no virtual DOM diff.
- Reactive primitives: `createSignal`, `createMemo`, `createStore`, `createProjection`.
- Render-once components: a component is a plain function.
- Async built in: any computation can return a `Promise` or `AsyncIterable`. `<Loading>` is the boundary, and `isPending` reports refetches.
- Optimistic UI (`createOptimistic`, `createOptimisticStore`) and `action(...)` mutations.
- Streaming SSR, progressive hydration and server functions through the Vite plugin.
- A native JSX compiler written in Rust (Oxc), with a Babel fallback.
- A router with config-object routes, typed params, lazy routes and preloading.
- Custom renderers through `@nova_js/universal`, and Web Components through `@nova_js/element`.
- TypeScript-first and JSX-first.

## Documentation

- [Cheatsheet](packages/nova/CHEATSHEET.md): the whole API on one page.
- [Primer](packages/nova/skills/nova-2.0/SKILL.md): the three rules that matter most, and the mistakes people (and AI tools) make most often.
- [Design notes](documentation/nova-2.0/): one document per topic, covering reactivity, stores, async data, actions, the DOM, SSR and server functions.
- [Router](packages/router/README.md) and [Vite plugin](packages/vite-plugin/README.md) references.
- [Examples](examples/): todos, Hacker News (SPA and server components), chat, notes, canvas and more.

Using an AI coding tool? Point it at the primer and the cheatsheet before it writes NovaJS code. The API is not React's, and both files list the patterns models get wrong.

## Packages

| Package                 | Path                     | Purpose                                                      |
| ----------------------- | ------------------------ | ------------------------------------------------------------ |
| `@nova_js/core`         | `packages/nova`          | Core runtime: components, flow controls, context, hydration. |
| `@nova_js/signals`      | `packages/signals`       | Reactive primitives: signals, memos, effects, stores.        |
| `@nova_js/web`          | `packages/web`           | Web runtime: `render`, `hydrate`, SSR, `Portal`, `Dynamic`.  |
| `@nova_js/router`       | `packages/router`        | Universal router.                                            |
| `@nova_js/vite-plugin`  | `packages/vite-plugin`   | Vite integration: JSX compile, HMR, SSR, server functions.   |
| `@nova_js/compiler`     | `packages/compiler`      | Native (Rust/Oxc) JSX compiler.                              |
| `@nova_js/babel-plugin` | `packages/babel-plugin`  | Babel JSX compiler.                                          |
| `@nova_js/h`            | `packages/h`             | Hyperscript / JSX factory.                                   |
| `@nova_js/html`         | `packages/html`          | Build-less tagged template literals.                         |
| `@nova_js/universal`    | `packages/universal`     | Runtime for custom renderers.                                |
| `@nova_js/element`      | `packages/element`       | Web Components wrapper.                                      |
| `@nova_js/diagnostics`  | `packages/diagnostics`   | Dev-only diagnostics harness for tests and agents.           |
| `create-novajs`         | `packages/create-novajs` | Project generator (`npm create novajs`).                     |

## Browser support

The last two years of Chrome, Edge, Firefox and Safari, on desktop and mobile. On the server: Node.js LTS, the latest Deno, and Cloudflare Workers.

## Contributing

Bug reports, reproductions, docs fixes and pull requests are all welcome.

- [CONTRIBUTING.md](CONTRIBUTING.md) covers setup, tests and the pull request checklist.
- Issues labelled [`good first issue`](https://github.com/BharanitharanKR/NovaJS/labels/good%20first%20issue) and [`help wanted`](https://github.com/BharanitharanKR/NovaJS/labels/help%20wanted) are a good place to start.
- Report security problems privately, as described in [SECURITY.md](SECURITY.md).

To build and test locally you need Node.js 22.12+, pnpm 11 and a Rust toolchain:

```sh
pnpm install
pnpm build:compiler   # the native JSX compiler (Rust)
pnpm build            # every JS package and example
pnpm test             # unit, type and typecheck suites
```

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE)
