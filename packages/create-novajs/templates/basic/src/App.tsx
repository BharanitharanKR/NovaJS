import Counter from "./components/Counter";
import TodoList from "./components/TodoList";
import Quote from "./components/Quote";

export default function App() {
  return (
    <div class="app">
      <header class="hero">
        <img src="/favicon.svg" alt="" width="72" height="72" />
        <div>
          <h1>NovaJS</h1>
          <p class="muted">
            Fine-grained reactivity, compiled to real DOM. Edit <code>src/App.tsx</code> and save —
            only what changed updates.
          </p>
        </div>
      </header>

      <main class="grid">
        <Counter />
        <TodoList />
        <Quote />
      </main>
    </div>
  );
}
