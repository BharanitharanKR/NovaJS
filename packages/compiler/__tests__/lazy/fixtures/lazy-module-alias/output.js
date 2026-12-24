import { lazyModule as loadModule, Suspense as lazyModule } from "@nova_js/core";
// Aliased local must NOT transform: the callee has to be spelled `lazyModule`.
const skipped = loadModule(() => import("./Skip"));
// Any @nova_js/core named import locally called `lazyModule` matches.
const matched = lazyModule(() => import("./Match"), "__NOVA_LAZY_MODULE__:./Match");
export { skipped, matched };
