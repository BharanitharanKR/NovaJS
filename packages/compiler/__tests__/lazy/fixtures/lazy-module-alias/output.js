import { lazyModule as loadModule, Suspense as lazyModule } from "nova-js";
// Aliased local must NOT transform: the callee has to be spelled `lazyModule`.
const skipped = loadModule(() => import("./Skip"));
// Any nova-js named import locally called `lazyModule` matches.
const matched = lazyModule(() => import("./Match"), "__NOVA_LAZY_MODULE__:./Match");
export { skipped, matched };
