import * as T from "three";
import { mark } from "./signal-geometry";

const ramp = Array.from(" .,:;-=+xX#");
const tau = Math.PI * 2;
const markScale = 1.46;

export function mountAsciiScene(host: HTMLElement, canvas: HTMLCanvasElement) {
  const ink = canvas.getContext("2d");
  const buffer = document.createElement("canvas");
  const sample = buffer.getContext("2d", { willReadFrequently: true });
  if (!ink || !sample) return null;

  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return null;
  }

  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 30);
  const logo = new T.Group();
  logo.scale.setScalar(markScale);
  scene.add(logo);

  const materials: T.Material[] = [
    new T.MeshBasicMaterial({ color: "#eef0f2", side: T.DoubleSide }),
    new T.MeshStandardMaterial({ color: "#858c94", metalness: 0.12, roughness: 0.56 }),
  ];
  const arms = mark.map((outline, index) => {
    const points = outline.map(([x, y]) => new T.Vector2(x * markScale, -y * markScale));
    const centre = points.reduce((sum, point) => sum.add(point), new T.Vector2()).divideScalar(points.length);
    const shape = new T.Shape(points.map(point => point.clone().sub(centre)));
    const mesh = new T.Mesh(new T.ExtrudeGeometry(shape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
      curveSegments: 1,
    }), materials);
    mesh.position.z = -0.06;

    const pivot = new T.Group();
    pivot.position.set(centre.x, centre.y, (index - 0.5) * 0.11);
    pivot.add(mesh);
    logo.add(pivot);
    return { pivot, home: pivot.position.clone(), phase: index * 1.7 };
  });

  scene.add(new T.AmbientLight(0xd8dce1, 0.42));
  const key = new T.DirectionalLight(0xf4f5f7, 2.45);
  key.position.set(-2.8, 3.8, 5);
  const warmRim = new T.DirectionalLight(0xffaa82, 0.26);
  warmRim.position.set(3.2, -1.6, -2.6);
  const fill = new T.PointLight(0xe4e8ec, 1.6, 9);
  fill.position.set(2.5, 2.5, 3.5);
  scene.add(key, warmRim, fill);

  const ringSpecs = [
    { radius: 1.06, rotation: [1.05, 0.12, -0.16], speed: 0.17, opacity: 0.2 },
    { radius: 1.24, rotation: [0.78, 0.62, 0.4], speed: -0.12, opacity: 0.15 },
    { radius: 1.42, rotation: [1.18, -0.46, -0.44], speed: 0.09, opacity: 0.11 },
  ] as const;
  const rings = ringSpecs.map(({ radius, rotation, speed, opacity }, index) => {
    const group = new T.Group();
    const home = new T.Euler(...rotation);
    group.rotation.copy(home);
    const line = new T.Mesh(
      new T.TorusGeometry(radius, 0.009, 5, 160),
      new T.MeshBasicMaterial({ color: "#d2d7dc", transparent: true, opacity, depthWrite: false }),
    );
    const bead = new T.Mesh(
      new T.SphereGeometry(0.022, 10, 7),
      new T.MeshBasicMaterial({ color: "#e6ab8e" }),
    );
    group.add(line, bead);
    scene.add(group);
    return { group, bead, radius, home, speed, index };
  });

  const sparks = new Float32Array(37 * 3);
  const warmSparks = new Float32Array(5 * 3);
  let warmIndex = 0;
  for (let i = 0; i < 42; i++) {
    const angle = i * 2.399963;
    const radius = 1.43 + (i % 14) / 14 * 0.58;
    const position: [number, number, number] = [
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * 0.68,
      Math.sin(i * 19) * 0.58,
    ];
    if (i % 9 === 0) warmSparks.set(position, warmIndex++ * 3);
    else sparks.set(position, (i - Math.floor(i / 9)) * 3);
  }
  const points = new T.Points(
    new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(sparks, 3)),
    new T.PointsMaterial({ size: 0.019, color: "#cbd1d7", transparent: true, opacity: 0.38, depthWrite: false }),
  );
  const glints = new T.Points(
    new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(warmSparks, 3)),
    new T.PointsMaterial({ size: 0.022, color: "#e6ab8e", transparent: true, opacity: 0.62, depthWrite: false }),
  );
  scene.add(points, glints);

  let width = 0, height = 0, cols = 0, rows = 0, sx = 0, sy = 0;
  let x = 0, y = 0, aimX = 0, aimY = 0, time = 0, last = 0, frame = 0;
  let running = false, lost = false;

  function draw() {
    if (!width || !height || lost) return;

    logo.rotation.set(
      0.06 + Math.sin(time * 0.42) * 0.1 + y * 0.08,
      0.12 + Math.sin(time * 0.34) * 0.11 + x * 0.12,
      0.025 + Math.cos(time * 0.29) * 0.035,
    );
    arms.forEach(({ pivot, home, phase }) => {
      const sway = time * 0.62 + phase;
      pivot.position.set(home.x + Math.cos(sway) * 0.012, home.y + Math.sin(sway) * 0.012, Math.sin(sway) * 0.028);
      pivot.rotation.set(Math.sin(sway) * 0.018, Math.sin(sway) * 0.035, Math.cos(sway) * 0.012);
    });
    rings.forEach(({ group, bead, radius, home, speed, index }) => {
      group.rotation.set(
        home.x + Math.sin(time * 0.2 + index) * 0.025,
        home.y + Math.cos(time * 0.18 + index) * 0.025,
        home.z + time * speed,
      );
      const angle = time * [0.56, -0.42, 0.34][index] + index * tau / 3;
      bead.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.012);
    });
    points.rotation.z = time * 0.035;
    glints.rotation.z = -time * 0.045;
    renderer.render(scene, camera);

    sample!.clearRect(0, 0, cols, rows);
    sample!.drawImage(renderer.domElement, 0, 0, cols, rows);
    const pixels = sample!.getImageData(0, 0, cols, rows).data;
    ink!.clearRect(0, 0, width, height);
    ink!.font = `600 ${sy * 1.08}px ui-monospace, Consolas, monospace`;
    ink!.textAlign = "center";
    ink!.textBaseline = "middle";
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = (j * cols + i) * 4;
      const alpha = pixels[k + 3] / 255;
      if (alpha < 0.055) continue;
      const r = pixels[k], g = pixels[k + 1], b = pixels[k + 2];
      const light = Math.min(1, Math.pow((r * 0.213 + g * 0.715 + b * 0.072) / 255 * alpha, 1.08));
      if (light < 0.04) continue;
      const texture = 0.97 + 0.03 * Math.sin(i * 1.7 + j * 2.11 + Math.floor(time * 5) * 0.45);
      const index = Math.min(ramp.length - 1, Math.max(1, Math.round(light * texture * (ramp.length - 2)) + 1));
      const warm = r - b > 58 && r - g > 34;
      ink!.fillStyle = warm ? "#edb499" : light > 0.68 ? "#f2f3f4" : "#cbd0d5";
      ink!.globalAlpha = Math.min(1, 0.44 + light * 0.56);
      ink!.fillText(ramp[index], (i + 0.5) * sx, (j + 0.52) * sy);
    }
    ink!.globalAlpha = 1;
    host.setAttribute("data-webgl-ready", "");
  }

  function tick(now: number) {
    frame = 0;
    if (!running || lost) return;
    if (!last || now - last >= 1000 / 30 - 1) {
      const dt = last ? Math.min((now - last) / 1000, 0.07) : 0.03;
      time += dt;
      last = now;
      const blend = 1 - Math.exp(-dt * 4);
      x += (aimX - x) * blend;
      y += (aimY - y) * blend;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function play(next: boolean) {
    running = next && !lost;
    host.toggleAttribute("data-ascii-running", running);
    if (running && !frame) frame = requestAnimationFrame(tick);
    if (!running) { cancelAnimationFrame(frame); frame = last = 0; }
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (box.width < 1 || box.height < 1 || lost) return;
    width = box.width;
    height = box.height;
    cols = Math.min(108, Math.max(36, Math.round(width / 8)));
    rows = Math.max(28, Math.round(height / (width / cols * 1.18)));
    sx = width / cols;
    sy = height / rows;
    buffer.width = cols;
    buffer.height = rows;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ink!.setTransform(ratio, 0, 0, ratio, 0, 0);
    renderer.setSize(cols * 2, rows * 2, false);
    camera.aspect = width / height;
    camera.position.set(0, 0, Math.max(3.25, 4.55 / Math.max(camera.aspect, 1.2)));
    camera.updateProjectionMatrix();
    draw();
  }

  const events = new AbortController();
  const opts = { passive: true, signal: events.signal };
  window.addEventListener("pointermove", event => {
    if (!running || event.pointerType !== "mouse") return;
    const box = host.getBoundingClientRect();
    aimX = T.MathUtils.clamp((event.clientX - box.left) / box.width * 2 - 1, -1, 1);
    aimY = T.MathUtils.clamp((event.clientY - box.top) / box.height * 2 - 1, -1, 1);
  }, opts);
  window.addEventListener("blur", () => { aimX = aimY = 0; }, opts);
  renderer.domElement.addEventListener("webglcontextlost", () => {
    lost = true;
    play(false);
    host.removeAttribute("data-webgl-ready");
  }, { signal: events.signal });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    play,
    dispose() {
      play(false);
      events.abort();
      observer.disconnect();
      const materials = new Set<T.Material>();
      scene.traverse(object => {
        if (object instanceof T.Mesh || object instanceof T.Points) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) object.material.forEach(item => materials.add(item));
          else materials.add(object.material);
        }
      });
      materials.forEach(item => item.dispose());
      renderer.dispose();
      if (!lost) renderer.forceContextLoss();
    },
  };
}
