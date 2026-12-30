---
"@nova_js/compiler": patch
---

`transform()` and `transformAsync()` accept the documented `syntax` option (`"auto"`, `"jsx"`, `"tsrx"`) instead of throwing "unknown option". `syntax: "jsx"` also works on files named `.tsrx`. Any other value throws a `TypeError`.
