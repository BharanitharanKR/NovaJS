import { lazyModule as loadModule, Suspense as lazyModule } from "nova-js";
const skipped = loadModule(() => import("./Skip"));
const matched = lazyModule(() => import("./Match"), "__NOVA_LAZY_MODULE__:./Match");
export { skipped, matched };
