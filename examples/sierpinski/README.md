# Sierpinski Example

A client-rendered Sierpinski triangle used as a stress test. It renders many small components and keeps updating them, which makes it useful for checking update and hover behaviour under load and for spotting transition or hover regressions.

## Run it

From the repo root, after `pnpm install && pnpm build:all`:

```sh
pnpm --filter sierpinski-example dev
```

To build it and preview the production build:

```sh
pnpm --filter sierpinski-example build
pnpm --filter sierpinski-example start
```

## Read first

Start with `src/main.tsx`. It contains the triangle component and the update loop that drives the stress test.
