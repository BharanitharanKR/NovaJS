# Sierpinski: a rendering stress test

A Sierpinski triangle of 729 dots, built from nested components, that never stops changing:

- The whole triangle scales on every animation frame: a signal set from `requestAnimationFrame`, read through a `createMemo`.
- Once a second a counter changes, and the new number travels down the tree to every dot. Each level passes it through an async memo that keeps the CPU busy for about 0.8 ms in `requestIdleCallback` before it resolves, so one update turns into hundreds of small pieces of async work.
- Hovering a dot recolors it and changes its text through its own signal, while all of that is going on.

Use it to check that animation, async updates and hover stay smooth together, and to catch regressions in how async updates are scheduled.

## Run it

From the repo root, after `pnpm install && pnpm build:all`:

```sh
pnpm --filter sierpinski-example dev
```

For a production build, run `pnpm --filter sierpinski-example build`, then `pnpm --filter sierpinski-example start`.

## Where things are

Everything is in `src/main.tsx`:

- `TriangleDemo` runs the clock and the scale animation.
- `Triangle` splits itself into three smaller triangles until it reaches dot size.
- `Dot` draws one dot and handles hover.
