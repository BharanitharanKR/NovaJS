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

- `src/router.ts` — the route table (lazy pages, typed params)
- `src/App.tsx` — the root layout and navigation
- `src/pages/User.tsx` — async data per route with `isPending`

NovaJS components run once; only the expressions that read reactive state
update. Read `node_modules/@nova_js/core/CHEATSHEET.md` for the full API.
