# create-novajs

Scaffold a [NovaJS](https://github.com/BharanitharanKR/NovaJS) app.

```sh
npm create novajs@latest my-app
# or
pnpm create novajs my-app
yarn create novajs my-app
bun create novajs my-app
```

## Options

| Option                  | Description                                                                 |
| ----------------------- | --------------------------------------------------------------------------- |
| `-t, --template <name>` | `basic` (default), `router` or `three`                                      |
| `-f, --force`           | Write into a directory that is not empty                                     |
| `--local <path>`        | Link the NovaJS packages from a local checkout instead of the npm registry  |
| `-h, --help`            | Show help                                                                    |

Without a directory or template, the CLI asks for them in an interactive terminal.

## Templates

- **basic** — signals and memos, a store-backed todo list with `<For>`, and async data with `<Loading>` and `isPending`.
- **router** — a multi-page SPA with `@nova_js/router`: lazy pages, typed params, plain `<a>` links and per-route async data.
- **three** — a full-window Three.js scene with a NovaJS HUD on top. The render loop reports to a signal, and the HUD controls the scene.

All use Vite, TypeScript and `@nova_js/vite-plugin`.

## Trying unreleased NovaJS

From a NovaJS checkout:

```sh
pnpm install && pnpm build:all
node packages/create-novajs/index.js ../my-app --local .
cd ../my-app && pnpm install && pnpm dev
```
