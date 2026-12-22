import { paths } from "../router";

export default function NotFound() {
  return (
    <section class="page">
      <h1>Page not found</h1>
      <a href={paths()}>Go home</a>
    </section>
  );
}
