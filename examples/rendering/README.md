# Rendering Example

One small app rendered three ways: as a string on the server, streamed from the server, and rendered only in the browser. Read it to compare what changes between string SSR, streaming SSR and client-only rendering when the app itself stays the same.

## Run it

From the repo root, after `pnpm install && pnpm build:all`:

```sh
pnpm --filter rendering-example csr:dev
pnpm --filter rendering-example string:dev
pnpm --filter rendering-example stream:dev
```

Each mode also has `build` and `start` scripts, for example:

```sh
pnpm --filter rendering-example stream:build
pnpm --filter rendering-example stream:start
```

## Read first

Start with `shared/src/app.tsx`, the app all three modes render. Then compare the entry points in `csr/src`, `string/src` and `stream/src` to see how each mode delivers the same app.
