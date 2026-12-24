# Nova Universal

> **Nova 2.0.** In 1.x this was the `@nova_js/core/universal` subpath; in 2.0 it's a separate `@nova_js/universal` package. The `createRenderer` returned `render` now schedules the top-level mount through the effect queue and drains it with a tail `flush()`, matching `@nova_js/web`'s deferred-mount semantics so uncaught top-level async holds the initial commit on the active transition and attaches atomically once it settles.

This contains the means to create the runtime for a custom renderer for Nova. This can enable using Nova to render to different platforms like native mobile and desktop, canvas or WebGL, or even the terminal. It relies on custom compilation from `@nova_js/babel-plugin` (or `@nova_js/compiler`) and exporting the result of `createRenderer` at a referenceable location.

## Example

### Babel

To use a custom renderer available in the (fictional) `nova-custom-dom` package you'd configure your babelrc as:

```json
{
  "plugins": [
    [
      "@nova_js/babel-plugin",
      {
        "moduleName": "nova-custom-dom",
        "generate": "universal"
      }
    ]
  ]
}
```

### Vite

To use a custom renderer available in the (fictional) `nova-custom-dom` package you'd configure your vite config as:

```js
import { defineConfig } from "vite";
import novaPlugin from "@nova_js/vite-plugin";

export default defineConfig({
  plugins: [
    novaPlugin({
      nova: {
        moduleName: "nova-custom-dom",
        generate: "universal"
      }
    })
  ]
});
```

To create a custom renderer you must implement certain methods and export (as named exports) the results. You may also want to forward `@nova_js/core` control flow to allow them to be auto imported as well.

```js
// example custom dom renderer
import { createRenderer } from "@nova_js/universal";

const PROPERTIES = new Set(["className", "textContent"]);

export const {
  render,
  effect,
  memo,
  createComponent,
  createElement,
  createTextNode,
  insertNode,
  insert,
  spread,
  setProp,
  mergeProps,
  applyRef,
  ref
} = createRenderer({
  createElement(string) {
    return document.createElement(string);
  },
  createTextNode(value) {
    return document.createTextNode(value);
  },
  replaceText(textNode, value) {
    textNode.data = value;
  },
  setProperty(node, name, value) {
    if (name === "style") Object.assign(node.style, value);
    else if (name.startsWith("on")) node[name.toLowerCase()] = value;
    else if (PROPERTIES.has(name)) node[name] = value;
    else node.setAttribute(name, value);
  },
  insertNode(parent, node, anchor) {
    parent.insertBefore(node, anchor);
  },
  isTextNode(node) {
    return node.type === 3;
  },
  removeNode(parent, node) {
    parent.removeChild(node);
  },
  getParentNode(node) {
    return node.parentNode;
  },
  getFirstChild(node) {
    return node.firstChild;
  },
  getNextSibling(node) {
    return node.nextSibling;
  }
});

// Forward Nova control flow
export { For, Repeat, Show, Switch, Match, Errored, Loading, Reveal } from "@nova_js/core";
```

Then to consume:

```js
import { render } from "nova-custom-dom";

function App() {
  // the skies the limits
}

render(() => <App />, mountNode);
```

## TypeScript JSX

`@nova_js/core` does not own renderer JSX types. A custom renderer package should provide its own `jsx-runtime` and `jsx-dev-runtime` type entries, then applications should point `jsxImportSource` at the renderer package:

```json
{
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "nova-custom-dom"
  }
}
```

The renderer's JSX namespace should describe its own renderable node values and intrinsic elements. A minimal `nova-custom-dom/jsx-runtime.d.ts` looks like:

```ts
import type { Element as NovaElement } from "@nova_js/core";

// Replace this with the renderer's concrete node type.
type RendererNode = { readonly type: string };

export namespace JSX {
  type Element = NovaElement | RendererNode | ArrayElement;
  interface ArrayElement extends Array<Element> {}

  interface ElementChildrenAttribute {
    children: {};
  }

  interface IntrinsicElements {
    view: { id?: string; children?: Element };
    text: { value?: string; children?: Element };
  }
}
```

The package should expose those files from `package.json`:

```json
{
  "exports": {
    "./jsx-runtime": {
      "types": "./types/jsx-runtime.d.ts",
      "default": "./dist/index.js"
    },
    "./jsx-dev-runtime": {
      "types": "./types/jsx-runtime.d.ts",
      "default": "./dist/index.js"
    }
  }
}
```

If mixing multiple JSX implementations in the same project, use per-file pragmas such as `/** @jsxImportSource nova-custom-dom */`.

Renderer packages can generate a JSX namespace from `@nova_js/web`'s `jsx-h.d.ts` source with `packages/web/scripts/jsx-sync.mjs`:

```sh
node packages/web/scripts/jsx-sync.mjs \
  --input packages/web/jsx/jsx-h.d.ts \
  --output ./types/jsx-runtime.d.ts \
  --compile \
  --element "NovaElement | RendererNode | ArrayElement" \
  --import 'import type { Element as NovaElement } from "@nova_js/core";'
```
