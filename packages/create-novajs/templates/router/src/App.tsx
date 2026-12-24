import { Loading } from "@nova_js/core";
import { Router, paths } from "./router";

// The render-prop child is the root layout: it stays mounted while the matched
// page arrives as `props.children`. Links are plain anchors — the router
// intercepts them and marks the current one with aria-current.
export default function App() {
  return (
    <Router>
      {props => (
        <div class="app">
          <nav class="nav">
            <a class="brand" href={paths()}>
              <img src="/favicon.svg" alt="" width="28" height="28" />
              NovaJS
            </a>
            <a href={paths()}>Home</a>
            <a href={paths.about}>About</a>
          </nav>
          <main>
            <Loading fallback={<p class="muted">Loading…</p>}>{props.children}</Loading>
          </main>
        </div>
      )}
    </Router>
  );
}
