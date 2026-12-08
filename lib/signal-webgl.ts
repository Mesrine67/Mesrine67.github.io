import * as T from "three";
import { mark } from "./signal-geometry";

const ramp = Array.from(" .,:;irsXA253hMHGS#9B&@");
const tau = Math.PI * 2;

export function mountAsciiScene(host: HTMLElement, canvas: HTMLCanvasElement) {
  const ink = canvas.getContext("2d");
  const buffer = document.createElement("canvas");
  const sample = buffer.getContext("2d", { willReadFrequently: true });
  if (!ink || !sample) return null;
  let renderer: T.WebGLRenderer;
  try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true }); }
  catch { return null; }

  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, .1, 25);
  const logo = new T.Group();
  scene.add(logo);
  const material = new T.MeshStandardMaterial({ color: "#e5d8ce", metalness: .36, roughness: .41 });
  const panels = mark.map(outline => {
    const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x * 1.16, -y * 1.16)));
    const mesh = new T.Mesh(new T.ExtrudeGeometry(shape, {
      depth: .23, bevelEnabled: true, bevelSize: .022, bevelThickness: .022, bevelSegments: 2, curveSegments: 1,
    }), material);
    logo.add(mesh);
    return mesh;
  });

  scene.add(new T.AmbientLight(0xffece3, .7));
  const key = new T.DirectionalLight(0xfff1e7, 2.8);
  key.position.set(-2, 3, 5);
  const rim = new T.DirectionalLight(0xff9958, 2.1);
  rim.position.set(3, -1, -3);
  scene.add(key, rim);

  const rings = [0, 1, 2].map(i => {
    const radius = 1.09 + i * .18;
    const group = new T.Group();
    group.rotation.set([1.13, .86, 1.62][i], [.18, -.35, .39][i], [-.40, .65, .21][i]);
    const line = new T.Mesh(new T.TorusGeometry(radius, .011, 4, 144),
      new T.MeshBasicMaterial({ color: "#bfb2aa", transparent: true, opacity: [.36, .29, .23][i], depthWrite: false }));
    const bead = new T.Mesh(new T.SphereGeometry(.027, 8, 5), new T.MeshBasicMaterial({ color: "#ffb38d" }));
    group.add(line, bead);
    scene.add(group);
    return { group, bead, radius };
  });

  const sparks = new Float32Array(69 * 3);
  for (let i = 0; i < sparks.length / 3; i++) {
    const a = i * 2.399963, r = .98 + (i % 23) / 22 * .89;
    sparks.set([Math.cos(a) * r, Math.sin(a) * r * .62, Math.sin(i * 19) * .68], i * 3);
  }
  const points = new T.Points(new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(sparks, 3)),
    new T.PointsMaterial({ size: .017, color: "#ffba93", transparent: true, opacity: .53, depthWrite: false }));
  scene.add(points);

  let width = 0, height = 0, cols = 0, rows = 0, sx = 0, sy = 0;
  let x = 0, y = 0, aimX = 0, aimY = 0, time = 0, last = 0, frame = 0;
  let running = false, lost = false;

  function draw() {
    if (!width || !height || lost) return;
    logo.rotation.set(.19 + Math.sin(time * .82) * .34 + y * .42,
      Math.sin(time * .71) * .66 + x * .35, -.12 + Math.cos(time * .56) * .22);
    panels.forEach((mesh, i) => {
      const sway = Math.sin(time * 1.18 + i * 2);
      mesh.position.z = -.115 + sway * .07;
      mesh.rotation.y = sway * .10;
    });
    rings.forEach(({ group, bead, radius }, i) => {
      const angle = time * [.73, -.52, .43][i] + i * tau / 3;
      group.rotateZ(i === 1 ? -.006 : .005);
      bead.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, .006);
    });
    points.rotation.z = time * .055;
    renderer.render(scene, camera);
    sample!.clearRect(0, 0, cols, rows);
    sample!.drawImage(renderer.domElement, 0, 0, cols, rows);
    const pixels = sample!.getImageData(0, 0, cols, rows).data;
    ink!.clearRect(0, 0, width, height);
    ink!.font = `600 ${sy * 1.1}px ui-monospace, Consolas, monospace`;
    ink!.textAlign = "center";
    ink!.textBaseline = "middle";
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = (j * cols + i) * 4;
      const a = pixels[k + 3] / 255;
      if (a < .05) continue;
      const r = pixels[k], g = pixels[k + 1], b = pixels[k + 2];
      const light = Math.min(1, Math.pow((r * .213 + g * .715 + b * .072) / 255 * a, .79));
      if (light < .035) continue;
      const texture = .85 + .15 * Math.sin(i * 1.7 + j * 2.11 + Math.floor(time * 10) * .45);
      const glyph = ramp[Math.min(ramp.length - 1, Math.max(1, Math.floor(light * texture * ramp.length)))];
      ink!.fillStyle = r - b > 36 ? "#ffb38d" : "#f7f0ff";
      ink!.globalAlpha = Math.min(1, .28 + light * .9);
      ink!.fillText(glyph, (i + .5) * sx, (j + .55) * sy);
    }
    ink!.globalAlpha = 1;
    host.setAttribute("data-webgl-ready", "");
  }

  function tick(now: number) {
    frame = 0;
    if (!running || lost) return;
    if (!last || now - last >= 1000 / 30 - 1) {
      const dt = last ? Math.min((now - last) / 1000, .07) : .03;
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
    width = box.width; height = box.height;
    cols = Math.min(128, Math.max(60, Math.round(width / 5.2)));
    rows = Math.max(30, Math.round(height / (width / cols * 1.55)));
    sx = width / cols; sy = height / rows;
    buffer.width = cols; buffer.height = rows;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ink!.setTransform(ratio, 0, 0, ratio, 0, 0);
    renderer.setSize(cols * 2, rows * 2, false);
    camera.aspect = width / height;
    camera.position.z = Math.max(4.65, 7.15 / camera.aspect);
    camera.updateProjectionMatrix();
    draw();
  }

  const events = new AbortController();
  const opts = { passive: true, signal: events.signal };
  window.addEventListener("pointermove", e => {
    if (!running || e.pointerType !== "mouse") return;
    const b = host.getBoundingClientRect();
    aimX = T.MathUtils.clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1);
    aimY = T.MathUtils.clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1);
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
          if (Array.isArray(object.material)) object.material.forEach((m: T.Material) => materials.add(m));
          else materials.add(object.material);
        }
      });
      materials.forEach(item => item.dispose());
      renderer.dispose();
      if (!lost) renderer.forceContextLoss();
    },
  };
}
