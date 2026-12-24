import { For, createMemo, createSignal, createStore } from "@nova_js/core";

type Todo = { id: number; title: string; done: boolean };

let nextId = 3;

// Stores are deeply reactive objects. Writes go through a draft:
// mutate it like plain data and Nova updates exactly the DOM that read it.
export default function TodoList() {
  const [todos, setTodos] = createStore<Todo[]>([
    { id: 1, title: "Read the Nova 2.0 primer", done: true },
    { id: 2, title: "Build something great", done: false }
  ]);
  const [draft, setDraft] = createSignal("");
  const remaining = createMemo(() => todos.filter(todo => !todo.done).length);

  const add = (event: SubmitEvent) => {
    event.preventDefault();
    const title = draft().trim();
    if (!title) return;
    setTodos(list => {
      list.push({ id: nextId++, title, done: false });
    });
    setDraft("");
  };

  const toggle = (id: number) =>
    setTodos(list => {
      const todo = list.find(t => t.id === id);
      if (todo) todo.done = !todo.done;
    });

  const remove = (id: number) => setTodos(list => list.filter(t => t.id !== id));

  return (
    <section class="card">
      <h2>Stores</h2>
      <form class="row" onSubmit={add}>
        <input
          value={draft()}
          onInput={event => setDraft(event.currentTarget.value)}
          placeholder="What needs doing?"
          aria-label="New todo"
        />
        <button type="submit">Add</button>
      </form>
      <ul class="todos">
        <For each={todos} fallback={<li class="muted">All clear.</li>}>
          {todo => (
            <li class={{ done: todo.done }}>
              <label>
                <input type="checkbox" checked={todo.done} onChange={() => toggle(todo.id)} />
                <span>{todo.title}</span>
              </label>
              <button
                class="ghost icon"
                onClick={() => remove(todo.id)}
                aria-label={`Remove ${todo.title}`}
              >
                ×
              </button>
            </li>
          )}
        </For>
      </ul>
      <p class="muted">{remaining()} left</p>
    </section>
  );
}
