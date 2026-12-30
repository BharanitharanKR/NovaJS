import {
  AmbientLight,
  Color,
  DirectionalLight,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Timer,
  WebGLRenderer
} from "three";

export interface Stats {
  fps: number;
  objects: number;
}

// The scene knows nothing about NovaJS. It draws every frame, and calls
// `onStats` only when a number the HUD shows has changed.
export function createScene(canvas: HTMLCanvasElement, onStats: (stats: Stats) => void) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  const scene = new Scene();
  scene.background = new Color("#0d0b1e");

  const camera = new PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 9;

  const sun = new DirectionalLight("#ffffff", 3);
  sun.position.set(3, 4, 5);
  scene.add(sun, new AmbientLight("#7c5cff", 1.5));

  const geometry = new IcosahedronGeometry(1);
  const material = new MeshStandardMaterial({ color: "#ff8a3d", flatShading: true });
  const meshes: Mesh[] = [];

  function addObject() {
    const mesh = new Mesh(geometry, material);
    if (meshes.length > 0) {
      mesh.position.set(Math.random() * 8 - 4, Math.random() * 5 - 2.5, Math.random() * -4);
      mesh.scale.setScalar(0.2 + Math.random() * 0.4);
    }
    meshes.push(mesh);
    scene.add(mesh);
  }
  addObject();

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const timer = new Timer();
  let paused = false;
  let reported: Stats = { fps: 0, objects: 0 };
  let fps = 0;
  let frames = 0;
  let countedFrom = performance.now();

  renderer.setAnimationLoop(now => {
    timer.update(now);
    if (!paused) {
      for (const mesh of meshes) {
        mesh.rotation.x += timer.getDelta() * 0.4;
        mesh.rotation.y += timer.getDelta() * 0.6;
      }
    }
    renderer.render(scene, camera);

    frames++;
    if (now - countedFrom >= 1000) {
      fps = Math.round((frames * 1000) / (now - countedFrom));
      frames = 0;
      countedFrom = now;
    }
    if (fps !== reported.fps || meshes.length !== reported.objects) {
      reported = { fps, objects: meshes.length };
      onStats(reported);
    }
  });

  return {
    addObject,
    setPaused(value: boolean) {
      paused = value;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      timer.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    }
  };
}
