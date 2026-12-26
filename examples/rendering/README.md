# Rendering: one app, three ways

The same small app, rendered three ways: client-only, as a string on the server, and as a stream from the server. Run the modes one after another to see what each does with the same components: when the first HTML arrives, what the loading states look like, and how hydration takes over.

## Run it

From the repo root, after `pnpm install && pnpm build:all`:

| Mode          | Development                                    | Production                          |
| ------------- | ---------------------------------------------- | ----------------------------------- |
| Client-only   | `pnpm --filter rendering-example csr:dev`      | `csr:build`, then `csr:start`       |
| String SSR    | `pnpm --filter rendering-example string:dev`   | `string:build`, then `string:start` |
| Streaming SSR | `pnpm --filter rendering-example stream:dev`   | `stream:build`, then `stream:start` |

Every mode serves on http://localhost:3000, so run one at a time.

## Where things are

- `shared/src/components/App.tsx`: the app all three modes render, one tab per page, each page loaded with `lazy()`.
- `shared/src/router.tsx`: a small hand-written router (a signal for the path, plus `history.pushState`), so the example doesn't depend on `@nova_js/router`.
- `shared/src/components/Shell.tsx`: the `<html>` document for the two server modes, including `<HydrationScript />`.
- `csr/`: `index.html`, and `client.tsx`, which calls `render()`.
- `string/` and `stream/`: each has `server.js` (a Node server that runs Vite as middleware in development), `entry-server.tsx` (`renderToString` or `renderToStream`) and `client.tsx` (`hydrate()`).

Start by reading `string/entry-server.tsx` and `stream/entry-server.tsx` side by side. The string entry wraps the app in `<Loading>`, because `renderToString` is synchronous and can't wait for async data. The stream entry doesn't need to: the response stays open, and each boundary's content is sent when its data arrives.

## The pages

| Page         | What it shows                                                                                              |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| Home         | A counter that ticks every 100 ms, started in `onSettled`                                                  |
| Profile      | Code and data loading together: a `lazy()` component and two async memos, the second waiting on the first  |
| Settings     | A text input, and a modal rendered into `document.body` with `<Portal>`                                    |
| Stream       | Lists filled from an async generator, one item a second, with `createMemo` and with `createProjection`     |
| Error Stream | `<Errored>` inside and outside `<Loading>`, with reset buttons that recover after hydration                |
| Reveal       | `<Reveal>` with `sequential`, `together` and `natural` ordering, and a nested group                        |
| Skeleton     | Placeholder data instead of a fallback (`loadingValue`, `seedLoadingValue`), and `isPending` on refetch    |
