import { createMemo, createSignal } from "@nova_js/core";

// The component body runs once. Only the `{count()}` and `{doubled()}`
// text nodes update when the signal changes — there is no re-render.
export default function Counter() {
  const [count, setCount] = createSignal(0);
  const doubled = createMemo(() => count() * 2);

  return (
    <section class="card">
      <h2>Signals</h2>
      <p class="big">{count()}</p>
      <p class="muted">doubled: {doubled()}</p>
      <div class="row">
        <button onClick={() => setCount(c => c - 1)} aria-label="Decrement">
          −
        </button>
        <button class="ghost" onClick={() => setCount(0)}>
          reset
        </button>
        <button onClick={() => setCount(c => c + 1)} aria-label="Increment">
          +
        </button>
      </div>
    </section>
  );
}
