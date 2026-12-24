# @nova_js/web

Nova 2.0's web platform runtime — DOM rendering, hydration, server-side rendering, and the web-only control-flow components (`Portal`, `Dynamic`).

> **Nova 2.0.** In 1.x this package was the `@nova_js/core/web` subpath; in 2.0 it's a separate `@nova_js/web` package.
>
> See [`@nova_js/core`'s CHEATSHEET](https://github.com/solidjs/solid/blob/main/packages/solid/CHEATSHEET.md) and [MIGRATION guide](https://github.com/solidjs/solid/blob/main/documentation/solid-2.0/MIGRATION.md) for the 2.0 surface.

## Entry points

```ts
// Browser / hydration
import { render, hydrate, Portal, Dynamic, dynamic } from "@nova_js/web";

// Server (SSR)
import { renderToString, renderToStream, isServer } from "@nova_js/web";
```

The control-flow components from `@nova_js/core` (`For`, `Show`, `Switch`/`Match`, `Loading`, `Errored`, `Repeat`, `Reveal`) are also re-exported from `@nova_js/web` for convenience.

## More

- [Documentation](https://docs.solidjs.com)
- [Cheatsheet (2.0 public API)](https://github.com/solidjs/solid/blob/main/packages/solid/CHEATSHEET.md)
- [Migration guide (1.x → 2.0)](https://github.com/solidjs/solid/blob/main/documentation/solid-2.0/MIGRATION.md)
