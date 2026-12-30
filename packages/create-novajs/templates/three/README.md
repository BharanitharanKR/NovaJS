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

- `src/scene.ts`: the Three.js scene and its render loop. It does not import NovaJS.
- `src/App.tsx`: the canvas and the HUD on top of it

The scene gets a signal setter and calls it only when a number changes. The HUD
calls plain functions on the scene, such as `setPaused`.

NovaJS components run once; only the expressions that read reactive state
update. Read `node_modules/@nova_js/core/CHEATSHEET.md` for the full API.
