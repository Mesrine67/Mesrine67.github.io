"use client";

import { useEffect, useRef, useState } from "react";

import { mark, type Point } from "@/lib/signal-geometry";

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

const cols = 76;
const rows = 32;
const glyphs = " .·:-=+*xX#%@";
const letters: string[][] = [[], [], []];
for (let row = 0; row < rows; row++) {
  const bands = ["", "", ""];
  for (let col = 0; col < cols; col++) {
    const y = (row / (rows - 1) - .5) * 2.0;
    const x = (col / (cols - 1) - .5) * 2.25;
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
    const value = band === 2 ? Math.min(glyphs.length - 1, 7 + Math.floor(sample * 3 + (1 - y) * 0.8))
      : band === 1 ? 3 + Math.floor(sample * 4) : Math.floor(sample * 3);
    for (let layer = 0; layer < bands.length; layer++) {
      bands[layer] += layer === band ? glyphs[value] : " ";
    }
  }
  bands.forEach((value, i) => letters[i].push(value));
}
const art = letters.map(layer => layer.join("\n"));

export function FxmpSignal() {
  const view = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const pause = useRef(false);
  const refresh = useRef<() => void>(() => {});
  const [available, setAvailable] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const host = view.current;
    const canvas = surface.current;
    if (!host || !canvas || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false, active = true, loading = false, failed = false;
    let engine: ReturnType<typeof import("@/lib/signal-webgl").mountAsciiScene> = null;

    function shouldPlay() { return visible && !document.hidden && !pause.current && !motion.matches; }
    async function sync() {
      if (!active) return;
      setReduced(motion.matches);
      host!.toggleAttribute("data-motion-reduced", motion.matches);
      engine?.play(shouldPlay());
      if (!shouldPlay() || loading || engine || failed) return;
      loading = true;
      try {
        const { mountAsciiScene } = await import("@/lib/signal-webgl");
        if (!active) return;
        engine = mountAsciiScene(host!, canvas!);
        failed = !engine;
        setAvailable(!!engine);
        engine?.play(shouldPlay());
      } catch {
        if (active) { failed = true; setAvailable(false); }
      } finally { loading = false; }
    }

    refresh.current = () => { void sync(); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; void sync(); }, { threshold: .12 });
    observer.observe(host);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      engine?.dispose();
      host.removeAttribute("data-webgl-ready");
    };
  }, []);

  return (
    <div ref={view} className="signal-field" data-fxmp-signal="">
      <div className="signal-scene" data-ascii-scene="" aria-hidden="true">
        {art.map((layer, i) => <pre className={"signal-ascii signal-layer-" + i} key={i}>{layer}</pre>)}
        <canvas ref={surface} className="signal-surface" />
      </div>
      {available && !reduced && (
        <button type="button" className="signal-toggle" onClick={() => {
          pause.current = !pause.current;
          setPaused(pause.current);
          refresh.current();
        }} aria-pressed={paused}>{paused ? "Reprendre l’animation" : "Mettre l’animation en pause"}</button>
      )}
    </div>
  );
}
