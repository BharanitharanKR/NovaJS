import { lazyModule as loadModule, Suspense as lazyModule } from "@nova_js/core";
const skipped = loadModule(() => import("./Skip"));
const matched = lazyModule(() => import("./Match"), "__NOVA_LAZY_MODULE__:./Match");
export { skipped, matched };
