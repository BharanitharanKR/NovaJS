import { lazy as myLazy, Suspense as lazy } from "@nova_js/core";
// Aliased local `myLazy` must NOT transform: the callee has to be spelled
// `lazy` (the Babel plugin matches the callee name before the binding).
const F = myLazy(() => import("./F"));
// ...while any @nova_js/core named import locally called `lazy` matches.
const G = lazy(() => import("./G"), void 0, "__NOVA_LAZY_MODULE__:./G");
export { F, G };
