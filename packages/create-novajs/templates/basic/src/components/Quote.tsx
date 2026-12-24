import { Loading, createMemo, createSignal, isPending } from "@nova_js/core";

const QUOTES = [
  "Simplicity is prerequisite for reliability. — Edsger W. Dijkstra",
  "Make it work, make it right, make it fast. — Kent Beck",
  "The best way to predict the future is to invent it. — Alan Kay",
  "Programs must be written for people to read. — Harold Abelson"
];

// Stands in for a network call.
function fetchQuote(index: number): Promise<string> {
  return new Promise(resolve => setTimeout(() => resolve(QUOTES[index % QUOTES.length]), 600));
}

// Async is just a computation that returns a Promise. <Loading> shows the
// fallback until the first answer lands; after that, changes keep the current
// value on screen and `isPending` reports the refetch.
export default function Quote() {
  const [index, setIndex] = createSignal(0);
  const quote = createMemo(() => fetchQuote(index()));

  return (
    <section class="card">
      <h2>Async</h2>
      <Loading fallback={<p class="muted">Loading…</p>}>
        <blockquote class={{ stale: isPending(() => quote()) }}>{quote()}</blockquote>
      </Loading>
      <button onClick={() => setIndex(i => i + 1)}>Next quote</button>
    </section>
  );
}
