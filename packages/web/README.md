# @nova_js/web

Nova 2.0's web platform runtime — DOM rendering, hydration, server-side rendering, and the web-only control-flow components (`Portal`, `Dynamic`).

> See the [`@nova_js/core` cheatsheet](https://github.com/BharanitharanKR/NovaJS/blob/main/packages/nova/CHEATSHEET.md) for the whole 2.0 API.

## Entry points

```ts
// Browser / hydration
import { render, hydrate, Portal, Dynamic, dynamic } from "@nova_js/web";

// Server (SSR)
import { renderToString, renderToStream, isServer } from "@nova_js/web";
```

The control-flow components from `@nova_js/core` (`For`, `Show`, `Switch`/`Match`, `Loading`, `Errored`, `Repeat`, `Reveal`) are also re-exported from `@nova_js/web` for convenience.

## More

- [NovaJS on GitHub](https://github.com/BharanitharanKR/NovaJS)
- [Cheatsheet (2.0 public API)](https://github.com/BharanitharanKR/NovaJS/blob/main/packages/nova/CHEATSHEET.md)
- [Design notes](https://github.com/BharanitharanKR/NovaJS/tree/main/documentation/nova-2.0)
