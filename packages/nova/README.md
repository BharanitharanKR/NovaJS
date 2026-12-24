<p align="center">
  <img src="https://raw.githubusercontent.com/BharanitharanKR/NovaJS/main/assets/logo.svg" alt="NovaJS" width="96" height="96" />
</p>

# @nova_js/core

**[GitHub](https://github.com/BharanitharanKR/NovaJS) • [Cheatsheet](./CHEATSHEET.md) • [Primer](./skills/nova-2.0/SKILL.md) • [Create an app](https://github.com/BharanitharanKR/NovaJS/tree/main/packages/create-novajs)**

Nova is a declarative JavaScript library for building user interfaces. Instead of a Virtual DOM, it compiles templates to real DOM nodes and updates them with fine-grained reactivity. Declare your state and use it throughout your app — when a piece of state changes, only the code that depends on it re-runs.

## At a glance

```tsx
import { createSignal } from "@nova_js/core";
import { render } from "@nova_js/web";

function Counter() {
  const [count, setCount] = createSignal(0);
  const doubled = () => count() * 2;

  return <button onClick={() => setCount(c => c + 1)}>{doubled()}</button>;
}

render(() => <Counter />, document.getElementById("app")!);
```

Try it in our [Playground](https://playground.solidjs.com/).

The component body runs **once**. The `{doubled()}` expression is the only thing that re-renders when `count` changes — Nova compiles JSX to real DOM nodes and tracks the `count()` read at that one DOM position.

## Install

Start from a [template](https://github.com/solidjs/templates), or add Nova to a Vite project:

```sh
npm i @nova_js/core @nova_js/web
npm i -D vite @nova_js/vite-plugin
```

```js
// vite.config.ts
import { defineConfig } from "vite";
import nova from "@nova_js/vite-plugin";

export default defineConfig({
  plugins: [nova()]
});
```

Set `tsconfig.json`:

```json
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "@nova_js/web"
  }
}
```

For web projects, `jsxImportSource` points at `@nova_js/web`. `@nova_js/core` owns renderer-neutral component types, while renderer packages such as `@nova_js/web` and `@nova_js/h` own their JSX namespaces and `jsx-runtime` type entries.

### Coming from Solid 1.x?

NovaJS follows the SolidJS 2.0 API. Read the [migration guide](https://github.com/BharanitharanKR/NovaJS/blob/main/documentation/nova-2.0/MIGRATION.md), then swap the package names: `solid-js` → `@nova_js/core`, `@solidjs/web` → `@nova_js/web`.

## For LLMs / AI assistants

If you're an AI tool or model generating Nova 2.0 code: the public API differs from Solid 1.x and from React. Start with the primer skill, [`skills/nova-2.0/SKILL.md`](./skills/nova-2.0/SKILL.md) (`node_modules/@nova_js/core/skills/nova-2.0/SKILL.md`): the three rules that matter most, the 1.x → 2.0 corrections, and the primitives to reach for. Then read [`CHEATSHEET.md`](./CHEATSHEET.md) (`node_modules/@nova_js/core/CHEATSHEET.md`, also shipped as the `nova-2.0-cheatsheet` skill) — the bottom enumerates the specific patterns that changed from 1.x.

The API matches SolidJS 2.0, so [docs.solidjs.com](https://docs.solidjs.com) (`/llms.txt`, `/llms-full.txt`) applies too — read `solid-js` as `@nova_js/core` and `@solidjs/*` as `@nova_js/*`.

## Learn more

- **Repository, packages and contributing** — the [NovaJS README](https://github.com/BharanitharanKR/NovaJS#readme).
- **Design notes** — [`documentation/nova-2.0/`](https://github.com/BharanitharanKR/NovaJS/tree/main/documentation/nova-2.0).
- **Examples** — the [`examples/`](https://github.com/BharanitharanKR/NovaJS/tree/main/examples) folder.
- **Start a project** — `npm create novajs@latest`.

---

_NovaJS is a fork of [SolidJS](https://github.com/solidjs/solid) by Ryan Carniato and contributors (MIT)._
