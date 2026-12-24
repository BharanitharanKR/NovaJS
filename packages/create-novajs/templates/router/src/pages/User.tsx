import { Show, createMemo, isPending } from "@nova_js/core";
import type { RouteProps } from "@nova_js/router";
import { getUser } from "../api";
import { paths } from "../router";

export default function User(props: RouteProps<"/users/:id">) {
  // Re-runs when the :id param changes; the previous user stays on screen
  // (dimmed through isPending) until the next one arrives.
  const user = createMemo(() => getUser(Number(props.params.id)));

  return (
    <section class={{ page: true, stale: isPending(() => user()) }}>
      <a class="muted" href={paths()}>
        ← All people
      </a>
      <Show when={user()} fallback={<h1>No such user</h1>}>
        {found => (
          <>
            <h1>{found().name}</h1>
            <p class="muted">{found().role}</p>
            <p>{found().bio}</p>
          </>
        )}
      </Show>
    </section>
  );
}
