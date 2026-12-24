/**
 * @jsxImportSource @nova_js/web
 *
 * Pins how the server entry points of `@nova_js/core` and `@nova_js/web` resolve
 * under Node's real exports algorithm, with and without the `development`
 * condition. Two invariants:
 *
 * 1. Pairing — every server entry flips to its `.dev` artifact together. The
 *    web server bundle externalizes `@nova_js/core`, so the host resolves each
 *    package independently; a dev `@nova_js/web` over a prod `@nova_js/core` (or
 *    the reverse) is a mixed build nobody tested.
 * 2. Ordering — `development` must be NESTED under `node`/`worker`/`deno`.
 *    Exports conditions match in key order, and every server condition
 *    precedes the top-level `development` key, so a top-level entry would
 *    silently never match on a server. This was the shape that left SSR with
 *    no dev build at all until dist/server.dev.* existed.
 *
 * Resolution is done by spawning Node with `--conditions` rather than by
 * reimplementing the exports algorithm in-test: a host runtime is what does
 * this for real, and Node's resolver is the reference. Runs from
 * packages/web, where `node_modules/@nova_js/core` and the self-link
 * `node_modules/@nova_js/web` (the `link` build step) both exist.
 */
import { execFileSync } from "node:child_process";
import { describe, expect, test } from "vitest";

const SPECIFIERS = [
  "@nova_js/core",
  "@nova_js/web",
  "@nova_js/web/frames",
  "@nova_js/web/frames/server",
  "@nova_js/web/server-functions"
] as const;

function resolveAll(conditions: string[]): Record<string, string> {
  const script =
    `const out = {}; for (const s of ${JSON.stringify(SPECIFIERS)}) ` +
    `out[s] = import.meta.resolve(s).replace(/^.*\\/packages\\//, ""); ` +
    `process.stdout.write(JSON.stringify(out));`;
  const stdout = execFileSync(
    process.execPath,
    [...conditions.map(c => `--conditions=${c}`), "--input-type=module", "-e", script],
    { cwd: process.cwd(), encoding: "utf8" }
  );
  return JSON.parse(stdout);
}

describe("export conditions: dev/prod artifact pairing", () => {
  test("default node resolution reaches the production server artifacts", () => {
    expect(resolveAll([])).toEqual({
      "@nova_js/core": "nova/dist/server.js",
      "@nova_js/web": "web/dist/server.js",
      "@nova_js/web/frames": "web/frames/dist/server.js",
      "@nova_js/web/frames/server": "web/frames/dist/server.js",
      "@nova_js/web/server-functions": "web/server-functions/dist/server.js"
    });
  });

  test("`development` flips every server entry to its dev artifact together", () => {
    expect(resolveAll(["development"])).toEqual({
      "@nova_js/core": "nova/dist/server.dev.js",
      "@nova_js/web": "web/dist/server.dev.js",
      "@nova_js/web/frames": "web/frames/dist/server.dev.js",
      "@nova_js/web/frames/server": "web/frames/dist/server.dev.js",
      "@nova_js/web/server-functions": "web/server-functions/dist/server.dev.js"
    });
  });

  test("`browser` selects the client artifacts, named `<entry>.dev.js` like the server ones", () => {
    // Node still adds its own `node` condition here, so this also pins that
    // `browser` precedes `node`/`worker`/`deno` in every exports map — a
    // bundler targeting the browser must never be handed a server bundle.
    expect(resolveAll(["browser"])).toEqual({
      "@nova_js/core": "nova/dist/nova.js",
      "@nova_js/web": "web/dist/web.js",
      "@nova_js/web/frames": "web/frames/dist/client.js",
      "@nova_js/web/frames/server": "web/frames/dist/server.js",
      "@nova_js/web/server-functions": "web/server-functions/dist/client.js"
    });
    expect(resolveAll(["browser", "development"])).toEqual({
      "@nova_js/core": "nova/dist/nova.dev.js",
      "@nova_js/web": "web/dist/web.dev.js",
      "@nova_js/web/frames": "web/frames/dist/client.dev.js",
      // `./frames/server` is server-only by name; it has no client half.
      "@nova_js/web/frames/server": "web/frames/dist/server.dev.js",
      // The server-functions client's dev artifact: the cookies dev check
      // and the `"call"` record's emitter (an observe feature dev keeps).
      "@nova_js/web/server-functions": "web/server-functions/dist/client.dev.js"
    });
  });

  // A CJS host resolves through `require`, and there is no `require` branch
  // anywhere in these exports maps: every package ships ESM only and relies on
  // Node >= 22.12 loading ESM through `require()`. So the `require` walk must
  // land on exactly the files `import` lands on, hop by hop — the web server
  // bundle externalizes @nova_js/core, and @nova_js/core's server bundle externalizes
  // @nova_js/signals, so the host resolves each in turn and a tier mismatch
  // at any hop is a mixed build (a dev @nova_js/core whose `DEV` export is signals'
  // prod `undefined`, say).
  function requireHops(conditions: string[]): string[] {
    const script =
      `const { createRequire } = require("node:module"); ` +
      `const r = createRequire(process.cwd() + "/"); ` +
      `const web = r.resolve("@nova_js/web"); ` +
      `const nova = r.resolve("@nova_js/core"); ` +
      `const signals = createRequire(nova).resolve("@nova_js/signals"); ` +
      `process.stdout.write(JSON.stringify([web, nova, signals].map(p => p.replace(/^.*\\/packages\\//, ""))));`;
    return JSON.parse(
      execFileSync(process.execPath, [...conditions.map(c => `--conditions=${c}`), "-e", script], {
        cwd: process.cwd(),
        encoding: "utf8"
      })
    );
  }

  test("`require` walks web → @nova_js/core → signals onto the same ESM files as `import`, per tier", () => {
    expect(requireHops([])).toEqual([
      "web/dist/server.js",
      "nova/dist/server.js",
      "signals/dist/prod/index.js"
    ]);
    expect(requireHops(["development"])).toEqual([
      "web/dist/server.dev.js",
      "nova/dist/server.dev.js",
      "signals/dist/dev.js"
    ]);
    expect(requireHops(["observe"])).toEqual([
      // web's server observe artifact populates `OBSERVE.server` — it has
      // to meet @nova_js/core's (and so signals') observe object at the hop.
      "web/dist/server.observe.js",
      "nova/dist/server.observe.js",
      "signals/dist/observe/index.js"
    ]);
  });

  test("a CJS host actually loads the ESM server entries through require()", () => {
    // Resolution agreeing is necessary, not sufficient: `require(esm)` throws
    // ERR_REQUIRE_ASYNC_MODULE if any module in the graph has a top-level
    // await. Load the whole chain the way a CJS server would and check the
    // instance is shared with `import` — the same signals object on both
    // sides, or a CJS host with one ESM dependency would run two cores.
    const script =
      `const web = require("@nova_js/web"); ` +
      `const nova = require("@nova_js/core"); ` +
      `import("@nova_js/core").then(esm => { ` +
      `  process.stdout.write(JSON.stringify({ ` +
      `    renders: typeof web.renderToString === "function", ` +
      `    sameNova: esm.createSignal === nova.createSignal, ` +
      `    devIsDefined: nova.DEV !== undefined ` +
      `  })); ` +
      `});`;
    const run = (conditions: string[]) =>
      JSON.parse(
        execFileSync(
          process.execPath,
          [...conditions.map(c => `--conditions=${c}`), "-e", script],
          { cwd: process.cwd(), encoding: "utf8" }
        )
      );
    expect(run([])).toEqual({ renders: true, sameNova: true, devIsDefined: false });
    expect(run(["development"])).toEqual({ renders: true, sameNova: true, devIsDefined: true });
  });

  test("`observe` selects the observe artifacts where wiring exists and falls through to prod elsewhere", () => {
    // The observe tier is a build flavor only for entries that contain
    // wiring (labels, attribution hook sites, record emitters): @nova_js/core
    // (client and server), @nova_js/web's client and every @nova_js/web
    // SERVER entry, the frames and server-functions CLIENT halves (the
    // `"frame"` and `"call"` records on `OBSERVE.records`),
    // @nova_js/universal, and @nova_js/signals. An entry with no wiring
    // (storage) falls through to prod — never dev (dev would re-enable the
    // checks).
    expect(resolveAll(["browser", "observe"])).toEqual({
      "@nova_js/core": "nova/dist/nova.observe.js",
      "@nova_js/web": "web/dist/web.observe.js",
      "@nova_js/web/frames": "web/frames/dist/client.observe.js",
      // `./frames/server` is server-only by name; the server tier applies.
      "@nova_js/web/frames/server": "web/frames/dist/server.observe.js",
      "@nova_js/web/server-functions": "web/server-functions/dist/client.observe.js"
    });
    expect(resolveAll(["observe"])).toEqual({
      // Every server entry flips together: each server bundle carries its
      // own copy of the runtime module that populates `OBSERVE.server`, and
      // the server-functions bundle carries the invocation observation, so a
      // prod artifact in the mix would be a bundle that silently never
      // reports.
      "@nova_js/core": "nova/dist/server.observe.js",
      "@nova_js/web": "web/dist/server.observe.js",
      "@nova_js/web/frames": "web/frames/dist/server.observe.js",
      "@nova_js/web/frames/server": "web/frames/dist/server.observe.js",
      "@nova_js/web/server-functions": "web/server-functions/dist/server.observe.js"
    });
  });

  test("`development` wins over `observe` when both are present (dev is a superset of observe)", () => {
    // A dev server that also sets `observe` must still get the checks;
    // `development` is listed before `observe` in every exports map, and
    // Node resolves conditions in key order.
    expect(resolveAll(["browser", "observe", "development"])).toEqual(
      resolveAll(["browser", "development"])
    );
    expect(resolveAll(["observe", "development"])).toEqual(resolveAll(["development"]));
  });

  test("`@nova_js/core/attribution` hands the engine tier to `@nova_js/signals/attribution`", () => {
    // @nova_js/core's entry is one tier-less re-export; the engine it reaches is
    // decided at the signals hop by the SAME conditions that picked the
    // @nova_js/core runtime, so an observe runtime always meets the real engine
    // and a prod runtime the inert one. Two hops, one process, one instance.
    const script =
      `const nova = import.meta.resolve("@nova_js/core/attribution"); ` +
      `const { createRequire } = await import("node:module"); ` +
      `const signals = createRequire(nova).resolve("@nova_js/signals/attribution"); ` +
      `process.stdout.write(JSON.stringify([nova, signals].map(p => p.replace(/^.*\\/packages\\//, ""))));`;
    const run = (conditions: string[]) =>
      JSON.parse(
        execFileSync(
          process.execPath,
          [...conditions.map(c => `--conditions=${c}`), "--input-type=module", "-e", script],
          { cwd: process.cwd(), encoding: "utf8" }
        )
      );
    // The signals hop goes through `createRequire` on purpose: with no
    // `require` branch in the exports map it must reach the same ESM engine
    // an `import` would, per tier.
    expect(run([])).toEqual(["nova/dist/attribution.js", "signals/dist/prod/attribution.js"]);
    expect(run(["observe"])).toEqual([
      "nova/dist/attribution.js",
      "signals/dist/observe/attribution.js"
    ]);
    expect(run(["development"])).toEqual([
      "nova/dist/attribution.js",
      "signals/dist/dev.attribution.js"
    ]);
    expect(run(["observe", "development"])).toEqual(run(["development"]));
  });

  test("worker and deno conditions carry the same dev/observe/prod pairing as node", () => {
    // Node always adds its own `node` condition; passing `worker`/`deno` on top
    // exercises those keys' nesting (they precede `node` in every exports map
    // here, so they win and must carry their own nested `development` and
    // `observe`).
    for (const platform of ["worker", "deno"]) {
      const prod = resolveAll([platform]);
      const dev = resolveAll([platform, "development"]);
      const observe = resolveAll([platform, "observe"]);
      for (const s of SPECIFIERS) {
        expect(prod[s], `${s} under ${platform}`).toMatch(/\/server\.js$/);
        expect(dev[s], `${s} under ${platform}+development`).toMatch(/\/server\.dev\.js$/);
        expect(observe[s], `${s} under ${platform}+observe`).toMatch(/\/server\.observe\.js$/);
      }
    }
  });
});
