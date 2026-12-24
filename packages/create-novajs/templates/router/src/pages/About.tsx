export default function About() {
  return (
    <section class="page">
      <h1>About</h1>
      <p>
        This app uses <code>@nova_js/router</code>: config-object routes, lazy pages, typed params
        and plain <code>&lt;a&gt;</code> links.
      </p>
      <p class="muted">
        Add a page in <code>src/pages</code> and register it in <code>src/router.ts</code>.
      </p>
    </section>
  );
}
