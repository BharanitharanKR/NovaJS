import { createSignal, onSettled } from "@nova_js/core";
import { createScene, type Stats } from "./scene";

export default function App() {
  const [stats, setStats] = createSignal<Stats>({ fps: 0, objects: 0 });
  const [paused, setPaused] = createSignal(false);
  let canvas!: HTMLCanvasElement;
  let scene: ReturnType<typeof createScene> | undefined;

  // The canvas has its size once the page has settled. The returned function
  // runs when the component is removed.
  onSettled(() => {
    scene = createScene(canvas, setStats);
    return () => scene?.dispose();
  });

  function togglePaused() {
    const next = !paused();
    setPaused(next);
    scene?.setPaused(next);
  }

  // This runs once. When the scene reports, only the text that changed updates.
  return (
    <>
      <canvas ref={canvas} class="scene" />
      <div class="hud">
        <p>
          <b>{stats().fps}</b> fps
        </p>
        <p>
          <b>{stats().objects}</b> objects
        </p>
        <button onClick={togglePaused}>{paused() ? "Resume" : "Pause"}</button>
        <button class="ghost" onClick={() => scene?.addObject()}>
          Add object
        </button>
      </div>
    </>
  );
}
