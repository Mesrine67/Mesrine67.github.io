"use client";

import { useEffect, useRef } from "react";

// Port of the FXMP VI Desktop portal renderer; the polygons trace this site's X favicon.
type Point = readonly [number, number];
const mark: readonly (readonly Point[])[] = [
  [[-.62, -.62], [-.31, -.62], [0, -.25], [-.19, -.03]],
  [[.62, -.62], [.31, -.62], [-.62, .62], [-.31, .62]],
  [[.62, .62], [.31, .62], [0, .25], [.19, .03]],
];
function contains(x: number, y: number, polygon: readonly Point[]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = [polygon[i], polygon[j]];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) {
      inside = !inside;
    }
  }
  return inside;
}

const cols = 86;
const rows = 36;
const glyphs = "··:;+xX#@";
const letters: string[][] = [[], [], []];
for (let row = 0; row < rows; row++) {
  const bands = ["", "", ""];
  for (let col = 0; col < cols; col++) {
    const y = (row / (rows - 1) - .5) * 1.65;
    const x = (col / (cols - 1) - .5) * 2.45;
    const sample = ((Math.imul(col + 11, 2654435761) ^ Math.imul(row + 5, 1597334677)) >>> 24) / 255;
    const plainX = x + y * .21;
    const plainY = y + x * .13;
    const face = mark.some(p => contains(plainX, plainY, p));
    const depth = mark.some(p => contains(plainX - .10, plainY - .075, p));
    const angle = .31;
    const u = x * Math.cos(angle) - y * Math.sin(angle);
    const v = x * Math.sin(angle) + y * Math.cos(angle);
    const ring1 = Math.hypot(u / 1.09, (v + .03) / .47);
    const ring2 = Math.hypot(u / .97, (v - .07) / .63);
    const orbit = Math.abs(ring1 - 1) < .032 || Math.abs(ring2 - 1) < .024;
    const band = face ? 2 : depth ? 1 : (orbit && sample > .19) || (ring1 < 1.15 && sample > .985) ? 0 : -1;
    const value = band === 2 ? Math.min(8, 4 + Math.floor(sample * 3 + (1 - y) * 1.1))
      : band === 1 ? 2 + Math.floor(sample * 4) : Math.floor(sample * 4);
    for (let layer = 0; layer < bands.length; layer++) {
      bands[layer] += layer === band ? glyphs[value] : " ";
    }
  }
  bands.forEach((value, i) => letters[i].push(value));
}
const art = letters.map(layer => layer.join("\n"));

type V3 = readonly [number, number, number];
type Surface = { points: readonly V3[]; front: boolean };

const faces: Surface[] = mark.flatMap(polygon => {
  const cap = (z: number): V3[] => polygon.map(([x, y]) => [x, y, z]);
  const walls = polygon.map(([x, y], i): Surface => {
    const [nx, ny] = polygon[(i + 1) % polygon.length];
    return { points: [[x, y, -.22], [nx, ny, -.22], [nx, ny, 0], [x, y, 0]], front: false };
  });
  return [{ points: cap(-.22), front: false }, ...walls, { points: cap(0), front: true }];
});

function drawScene(ctx: CanvasRenderingContext2D, time: number, mx: number, my: number) {
  const pitch = -.17 + Math.cos(time * .92) * .17 + my * .24;
  const yaw = -.25 + Math.sin(time * .81) * .58 + mx * .41;
  const roll = .08 + Math.sin(time * .64) * .15;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  function project([x, y, z]: V3): V3 {
    const a = x * cy + z * sy;
    const b = z * cy - x * sy;
    const c = y * cp - b * sp;
    const d = b * cp + y * sp;
    const scale = 2.85 / (2.85 - d);
    return [cols * (.51 + (a * cr - c * sr) * scale / 2.60),
      rows * (.48 + (a * sr + c * cr) * scale / 1.67), d];
  }
  ctx.clearRect(0, 0, cols, rows);
  function orbits(front: boolean) {
    for (let ring = 0; ring < 3; ring++) {
      const rate = ring === 1 ? -.56 : .48;
      const slant = .22 + ring * .45;
      for (let n = 0; n < 68; n++) {
        const a = n / 68 * Math.PI * 2 + time * rate + ring * 1.7;
        if ((n * 7 + ring) % 11 > 7) continue;
        const rad = 1.06 + ring * .056;
        const [x, y, z] = project([Math.cos(a) * rad, Math.sin(a) * .38 * Math.cos(slant) - .035,
          Math.sin(a) * .64 * Math.sin(slant)]);
        if ((z > .08) !== front) continue;
        ctx.fillStyle = "rgb(" + Math.round(92 + (1 + Math.cos(a)) * 34) + ",0,0)";
        ctx.fillRect(x, y, .94, .94);
      }
    }
  }
  orbits(false);
  const surfaces = faces.map(face => {
    const points = face.points.map(project);
    return { ...face, points, z: points.reduce((sum, point) => sum + point[2], 0) / points.length };
  }).sort((a, b) => a.z - b.z);
  for (const face of surfaces) {
    ctx.beginPath();
    face.points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = face.front ? "rgb(0,0,237)" : "rgb(0,162,0)";
    ctx.fill();
  }
  orbits(true);
  return ctx.getImageData(0, 0, cols, rows).data;
}

function encodePixels(pixels: Uint8ClampedArray, time: number) {
  const lines = ["", "", ""];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const o = (j * cols + i) * 4;
      const r = pixels[o], g = pixels[o + 1], b = pixels[o + 2], alpha = pixels[o + 3];
      const layer = b > g && b > r ? 2 : g > r ? 1 : 0;
      const texture = .7 + .30 * Math.sin(i * 1.83 + j * 2.61 + Math.floor(time * 6) * .36);
      const light = Math.max(r, g, b) / 255 * alpha / 255 * texture;
      const glyph = light > .067 ? glyphs[Math.min(glyphs.length - 1, Math.floor(light * 11))] : " ";
      for (let n = 0; n < 3; n++) lines[n] += n === layer ? glyph : " ";
    }
    if (j < rows - 1) for (let n = 0; n < 3; n++) lines[n] += "\n";
  }
  return lines;
}

export function FxmpSignal() {
  const element = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = element.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const layers = Array.from(node.querySelectorAll("pre"));
    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false, raf = 0, elapsed = 0, last = 0;
    let mx = 0, my = 0, goalX = 0, goalY = 0;
    const frameMs = 1000 / 24;
    function tick(now: number) {
      raf = 0;
      if (!visible || motion.matches || document.hidden) { last = 0; return; }
      if (!last || now - last >= frameMs) {
        const delta = last ? Math.min((now - last) / 1000, .085) : frameMs / 1000;
        last = now;
        elapsed += delta;
        const ease = 1 - Math.exp(-delta * 4.5);
        mx += (goalX - mx) * ease;
        my += (goalY - my) * ease;
        const frame = encodePixels(drawScene(ctx!, elapsed, mx, my), elapsed);
        layers.forEach((layer, i) => { layer.textContent = frame[i]; });
        node!.dataset.signalAnimating = "true";
      }
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      if (visible && !motion.matches && !document.hidden) {
        if (!raf) raf = requestAnimationFrame(tick);
      } else {
        if (raf) cancelAnimationFrame(raf);
        raf = last = 0;
        delete node!.dataset.signalAnimating;
        if (motion.matches) layers.forEach((layer, i) => { layer.textContent = art[i]; });
      }
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !visible || motion.matches) return;
      const bounds = node!.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const dx = (event.clientX - bounds.left) / bounds.width - .5;
      const dy = (event.clientY - bounds.top) / bounds.height - .5;
      goalX = Math.max(-1, Math.min(1, dx * 1.6));
      goalY = Math.max(-1, Math.min(1, dy * 1.6));
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .12 });
    observer.observe(node);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", move);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={element} className="signal-field" data-fxmp-signal="" aria-hidden="true">
      <div className="signal-scene" data-ascii-scene="">
        {art.map((layer, i) => <pre className={"signal-ascii signal-layer-" + i} key={i}>{layer}</pre>)}
      </div>
      <span className="signal-caption">FXMP / SIGNAL</span>
    </div>
  );
}
