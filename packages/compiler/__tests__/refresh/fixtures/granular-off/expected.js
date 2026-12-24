import { $$component as _$$component } from "nova-refresh";
import { $$refresh as _$$refresh } from "nova-refresh";
import { $$registry as _$$registry } from "nova-refresh";
import { createSignal } from "@nova_js/core";
const _REGISTRY = _$$registry();
export const Counter = _$$component(_REGISTRY, "Counter", () => {
  const [count, setCount] = createSignal(0);
  return <button onClick={() => setCount(count() + 1)}>{count()}</button>;
}, {
  location: "src/granular-off.jsx:3:23"
});
if (import.meta.hot) {
  import.meta.hot.accept();
  _$$refresh("vite", import.meta.hot, _REGISTRY);
}
