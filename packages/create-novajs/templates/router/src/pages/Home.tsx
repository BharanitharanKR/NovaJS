import { For, createMemo } from "@nova_js/core";
import { listUsers } from "../api";
import { paths } from "../router";

export default function Home() {
  const users = createMemo(() => listUsers());

  return (
    <section class="page">
      <h1>People</h1>
      <p class="muted">Pick someone — their page loads on its own route.</p>
      <ul class="list">
        <For each={users()}>
          {user => (
            <li>
              <a href={paths.users(user.id)}>
                <strong>{user.name}</strong>
                <span class="muted">{user.role}</span>
              </a>
            </li>
          )}
        </For>
      </ul>
    </section>
  );
}
