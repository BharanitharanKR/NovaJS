---
"@nova_js/vite-plugin": patch
---

Server components that import a `server-only` module no longer fail the client build. With `serverFunctions: { components: true }`, the client build loads the modules a `'use server'` function reaches to collect their stylesheets; loading them resolved their `server-only` marker in the client environment and tripped the boundary guard, although the client compile had already removed that code. A marker imported by a module only that crawl loaded is now checked against the written bundle instead, so the build still fails when server-only code really reaches the client.
