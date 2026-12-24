# NovaJS app

Created with [`create-novajs`](https://github.com/BharanitharanKR/NovaJS/tree/main/packages/create-novajs).

```sh
npm install
npm run dev        # start the dev server with HMR
npm run build      # production build into dist/
npm run preview    # serve the production build
npm run typecheck  # type-check with TypeScript
```

## Where to look

- `src/components/Counter.tsx` — signals and memos
- `src/components/TodoList.tsx` — stores with draft setters and `<For>`
- `src/components/Quote.tsx` — async data with `<Loading>` and `isPending`

NovaJS components run once; only the expressions that read reactive state
update. Read `node_modules/@nova_js/core/CHEATSHEET.md` for the full API.
