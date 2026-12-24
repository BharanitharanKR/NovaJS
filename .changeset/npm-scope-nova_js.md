---
"nova-js": patch
"@nova_js/signals": patch
"@nova_js/web": patch
"@nova_js/universal": patch
"@nova_js/diagnostics": patch
"@nova_js/compiler": patch
"@nova_js/babel-plugin": patch
"@nova_js/vite-plugin": patch
"@nova_js/router": patch
"@nova_js/h": patch
"@nova_js/html": patch
"@nova_js/element": patch
"create-novajs": patch
---

The scoped packages publish under the `@nova_js` npm organization: `@nova_js/web`, `@nova_js/vite-plugin`, `@nova_js/router` and the rest, with JSX compiled against `@nova_js/web` (`jsxImportSource: "@nova_js/web"`). `nova-js` and `create-novajs` keep their names.
