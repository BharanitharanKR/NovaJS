import { type Plugin, withFilter } from 'vite';
import { exactIds } from './hook-filters.js';
import { getEnvironmentConsumer } from './environment';

const VIRTUAL_ID = '\0@nova_js/vite-plugin:boundary-modules';

/** Marks a resolve made by the style crawl itself (see markStyleCrawlModule). */
export const STYLE_CRAWL_RESOLVE = 'nova:style-crawl';

// Keyed by the build environment, so one plugin instance serving several
// environments keeps their crawls apart. Builds without environment objects
// share one key.
const NO_ENVIRONMENT = {};
const crawlModules = new WeakMap<object, Set<string>>();

/**
 * Record that `id` is loaded only to read its import graph: the client
 * build's stylesheet crawl below a `'use server'` boundary
 * (server-functions/server-styles.ts) loads modules the client compile cut
 * away, so it can import their CSS. Loading one resolves its imports in the
 * client environment, `server-only` included, although the module never
 * joins the client bundle. A marker such a module imports is checked against
 * the bundle the client build writes instead of failing at resolve time.
 */
export function markStyleCrawlModule(environment: object | undefined, id: string): void {
  const key = environment ?? NO_ENVIRONMENT;
  let ids = crawlModules.get(key);
  if (!ids) crawlModules.set(key, (ids = new Set()));
  ids.add(id);
}

const isStyleCrawlModule = (environment: object | undefined, id: string | undefined) =>
  !!id && !!crawlModules.get(environment ?? NO_ENVIRONMENT)?.has(id);

const serverOnlyMessage = (importer: string | undefined) =>
  `[@nova_js/vite-plugin] Attempt to import 'server-only' in a client module: ${importer}. ` +
  `Code that uses this module must run only on the server — make sure it is only ` +
  `imported by server code (e.g. a server entry, a "use server" module, or code ` +
  `reached exclusively from them).`;

const clientOnlyMessage = (importer: string | undefined) =>
  `[@nova_js/vite-plugin] Attempt to import 'client-only' in a server module: ${importer}. ` +
  `Code that uses this module must run only in the browser — make sure it is only ` +
  `imported by client code (e.g. behind a client-only lazy boundary).`;

/**
 * `server-only` and `client-only` marker modules: importing `server-only`
 * from a module bundled for the client fails the build at resolve time with
 * a descriptive error (and vice versa for `client-only`); in the allowed
 * environment the marker resolves to an empty module.
 *
 * Server-only code pulled into a client bundle otherwise ships silently and
 * crashes at runtime (in hydrating apps, typically as a cryptic hydration
 * failure far from the real cause) — the marker turns that into a build
 * error naming the importer.
 *
 * Always on (`enforce: 'pre'`), so the bare specifiers are claimed by this
 * plugin even when React's `server-only`/`client-only` npm packages are
 * installed — the environment semantics are the same, and claiming them
 * keeps the behavior deterministic and the errors identifiable as ours.
 */
export function boundaryModules(): Plugin {
  // Markers imported by style-crawl-only modules, checked in generateBundle.
  const deferred = new WeakMap<object, Map<string, (importer: string | undefined) => string>>();
  const plugin: Plugin = {
    name: 'nova:boundary-modules',
    enforce: 'pre',
    resolveId(id, importer, options) {
      // The dep scanner (`vite:dep-scan`) crawls the client entries' RAW
      // import graph — no directive transforms have run, so it walks
      // straight through 'use server' modules into genuinely server-only
      // code. That graph is legal once transforms split it, so the guard
      // must not fire on the scan pass (`options.scan`, set by Rolldown's
      // dependency scanner). Still claim the specifier: resolving to the empty
      // virtual module keeps the scanner from chasing `server-only` /
      // `client-only` as missing bare dependencies, which would abort the
      // scan all the same. Real dev/build module graphs resolve without
      // the flag and stay fully guarded.
      const scan = !!(options as { scan?: boolean } | undefined)?.scan;
      const server = getEnvironmentConsumer(this.environment, options) === 'server';
      if (id !== 'server-only' && id !== 'client-only') return null;
      const violation = id === 'server-only' ? !server : server;
      if (violation && !scan) {
        const message = id === 'server-only' ? serverOnlyMessage : clientOnlyMessage;
        const custom = (options as { custom?: Record<string, unknown> } | undefined)?.custom;
        if (custom?.[STYLE_CRAWL_RESOLVE]) {
          // The crawl reading the 'use server' module's own imports: the
          // client compile already cut them, so nothing reaches the bundle.
        } else if (isStyleCrawlModule(this.environment, importer)) {
          // A module only the style crawl loaded: an error now would fail
          // the build for code the client never receives. generateBundle
          // fails it if the module did reach the bundle after all.
          let pending = deferred.get(this.environment ?? NO_ENVIRONMENT);
          if (!pending) deferred.set(this.environment ?? NO_ENVIRONMENT, (pending = new Map()));
          pending.set(importer!, message);
        } else {
          this.error(message(importer));
        }
      }
      return VIRTUAL_ID;
    },
    generateBundle(_options, bundle) {
      const pending = deferred.get(this.environment ?? NO_ENVIRONMENT);
      if (!pending?.size) return;
      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk') continue;
        for (const moduleId of output.moduleIds ?? Object.keys(output.modules)) {
          const message = pending.get(moduleId);
          if (message) this.error(message(moduleId));
        }
      }
    },
    load(id) {
      if (id === VIRTUAL_ID) return 'export {}';
    },
  };
  // Hook filters (src/hook-filters.ts).
  withFilter(plugin, {
    resolveId: { id: exactIds('server-only', 'client-only') },
    load: { id: exactIds(VIRTUAL_ID) },
  });
  return plugin;
}
