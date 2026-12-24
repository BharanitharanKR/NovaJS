import { lazy, lazyModule } from "@nova_js/core";
const Page = lazy(() => import("./Page"), void 0, "__NOVA_LAZY_MODULE__:./Page");
const admin = lazyModule(() => import("./admin/routes"), "__NOVA_LAZY_MODULE__:./admin/routes");
export function load(path) {
  const nested = lazyModule(() => {
    return import("./nested");
  }, "__NOVA_LAZY_MODULE__:./nested");
  const dynamic = lazyModule(() => import(path));
  const marked = lazyModule(() => import("./marked"), "keep");
  function scope() {
    const lazyModule = fn => fn;
    return lazyModule(() => import("./shadow"));
  }
  return [Page, admin, nested, dynamic, marked, scope];
}
