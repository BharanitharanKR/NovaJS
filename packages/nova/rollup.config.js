import nodeResolve from "@rollup/plugin-node-resolve";
import babel from "@rollup/plugin-babel";
import cleanup from "rollup-plugin-cleanup";
import replace from "@rollup/plugin-replace";

const plugins = [
  nodeResolve({
    extensions: [".js", ".ts"]
  }),
  babel({
    extensions: [".js", ".ts"],
    exclude: "node_modules/**",
    babelrc: false,
    babelHelpers: "bundled",
    presets: ["@babel/preset-typescript"]
  }),
  cleanup({
    comments: ["some", /PURE/],
    extensions: [".js", ".ts"]
  })
];

// Three tiers, two literals (mirrors @nova_js/signals' __DEV__/__OBSERVE__):
//   dev      IS_DEV true   IS_OBSERVE true   — checks + wiring   (*.dev.*)
//   observe  IS_DEV false  IS_OBSERVE true   — wiring only       (*.observe.*)
//   prod     IS_DEV false  IS_OBSERVE false  — neither           (default)
// Dev implies observe. Both literals must be replaced in EVERY build: without
// it babel constant-folds the truthy string literal and the first gate anyone
// adds takes the dev branch in production (the #2982 failure @nova_js/web's
// server entry shipped with).
const replaceFlags = (isDev, isObserve) =>
  replace({
    '"_NOVA_DEV_"': isDev,
    '"_NOVA_OBSERVE_"': isObserve,
    preventAssignment: true,
    delimiters: ["", ""]
  });

// ESM only: Node >= 22.12 (the `engines` floor) `require()`s ESM natively, so
// CJS hosts resolve these same files through the same export conditions.
const build = (input, name, external, isDev, isObserve, extraPlugins = []) => ({
  input,
  output: { file: `dist/${name}.js`, format: "es" },
  external,
  plugins: [replaceFlags(isDev, isObserve), ...extraPlugins].concat(plugins)
});

// The container-trace entry bundles its OWN copy of the store hydration
// adapter (src/client/store-hydration.ts) — see that module's comment: read
// through the main entry's slot, the adapter is pinned into every
// server-component page's eager chunk. The copy must still share the one
// `@nova_js/core` instance's hydration state, so the adapter's import of its
// helpers (`./hydration.js`, bundled in the main build) resolves here to the
// external `@nova_js/core` — the same instance-identity arrangement
// @nova_js/web's rollup config uses for the frames client's transport
// imports. Scoped to that one importer: nothing else in this entry imports
// hydration.ts relatively. A helper the main entry stops exporting fails at
// link time in the app, never silently.
const externalizeAdapterHelpers = {
  name: "externalize-store-hydration-helpers",
  resolveId(source, importer) {
    if (!importer || !/[\\/]store-hydration\.ts$/.test(importer)) return null;
    if (source === "./hydration.js") return { id: "@nova_js/core", external: true };
    return null;
  }
};

const client = ["@nova_js/signals"];
const server = ["@nova_js/signals", "stream"];
// The refresh runtime imports the main entry ("@nova_js/core", and its seams
// through "@nova_js/core/internal") rather than relative sources so it shares
// module state ($DEVCOMP, DEV) with the @nova_js/core instance the app resolves
// at build time.
const refresh = ["@nova_js/core", "@nova_js/core/internal", "@nova_js/signals"];

export default [
  build("src/index.ts", "nova", client, false, false),
  // Observe client build: component roots carry their `_name` label and flow
  // controls name their memos, so `ownerPath` and attribution see the
  // component tree; every dev-only check folds out. Selected by the `observe`
  // condition nested under `browser`.
  build("src/index.ts", "nova.observe", client, false, true),
  build("src/index.ts", "nova.dev", client, true, true),
  // Server builds. `src/server/` has no wiring sites yet, so server.observe.*
  // differs from server.* only in exporting a live OBSERVE — it exists so
  // `import { OBSERVE } from "@nova_js/core"` agrees with `@nova_js/signals` when
  // both resolve under the `observe` condition in one process. The first
  // server emit site (server-dev-build-plan P1) gives it real content.
  build("src/server/index.ts", "server", server, false, false),
  build("src/server/index.ts", "server.observe", server, false, true),
  // Dev server build, selected by the `development` condition nested under
  // `node`/`worker`/`deno` in package.json exports (nested on purpose: at the
  // top level `node` precedes `development` and would win). Until this
  // existed, SSR had no dev build at all — server-side dev diagnostics had
  // nowhere to run. Mirrors `@nova_js/web/server-functions`'s server.dev.
  build("src/server/index.ts", "server.dev", server, true, true),
  build("src/refresh/index.ts", "refresh", refresh, false, false),
  build("src/refresh/index.ts", "refresh.dev", refresh, true, true),
  // `@nova_js/core/attribution`: a re-export of `@nova_js/signals/attribution`
  // with no wiring of its own, so one build serves every tier — the engine it
  // resolves to is chosen where the signals subpath is resolved.
  build("src/attribution.ts", "attribution", ["@nova_js/signals/attribution"], false, false),
  // `@nova_js/core/internal`: the seams the runtimes in this repo consume (see
  // src/internal.ts). No tier-specific code of its own, so one build: the view
  // protocol is `@nova_js/signals` (external, the app's one instance) and the
  // server-scope seams are read back from "@nova_js/core" (external, so the
  // platform/tier conditions pick the same main build the app runs).
  build("src/internal.ts", "internal", ["@nova_js/core", "@nova_js/signals"], false, false),
  // `@nova_js/core/internal/container-trace`: the container-trace materializer,
  // its own entry because the main build is one flat module — any binding in
  // it that reaches the store engine welds the engine to whoever imports the
  // binding. This entry reaches `createProjection` through `@nova_js/signals`
  // (external, per-module files), bundles its own copy of the store hydration
  // adapter (externalizeAdapterHelpers above), and reads the patch protocol
  // and the adapter's helpers back from "@nova_js/core" (external), so an app
  // bundler can give the engine — and the adapter — to the lazy chunk
  // `@nova_js/web/frames`' traces tier loads it in. No tier-specific code of
  // its own, so one build.
  build(
    "src/client/container-trace.ts",
    "container-trace",
    ["@nova_js/core", "@nova_js/signals"],
    false,
    false,
    [externalizeAdapterHelpers]
  )
];
