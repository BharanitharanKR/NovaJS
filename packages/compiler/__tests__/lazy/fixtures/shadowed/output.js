import { lazy } from "nova-js";
function scope() {
	// Local shadowing wins: this `lazy` is not the import.
	const lazy = (fn) => fn;
	return lazy(() => import("./Shadowed"));
}
const D = lazy(() => import("./D"), void 0, "__NOVA_LAZY_MODULE__:./D");
export { scope, D };
