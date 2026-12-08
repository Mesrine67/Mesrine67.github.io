"use client";

import { useEffect, useRef } from "react";

export function SiteCrosshair() {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let x = -1;
    let y = -1;
    let raf = 0;

    function hide() {
      x = y = -1;
      cancelAnimationFrame(raf);
      raf = 0;
      node!.removeAttribute("data-visible");
      node!.removeAttribute("data-pressed");
      node!.removeAttribute("data-locked");
    }

    function draw() {
      raf = 0;
      if (!media.matches || x < 0 || y < 0 || document.querySelector("dialog[open]")) return hide();
      const hit = document.elementFromPoint(x, y);
      if (!hit || hit.closest("input,textarea,select,[contenteditable=true]")) return hide();
      const target = hit.closest("a[href],button:not(:disabled),summary,[role=button]:not([aria-disabled=true])");
      const box = target?.getBoundingClientRect();
      const locked = !!box && box.width > 0 && box.height > 0 && box.width <= 540 && box.height <= 165 &&
        box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
      node!.toggleAttribute("data-locked", locked);
      node!.style.setProperty("--target-x", `${locked ? box.left - 4 : x - 14}px`);
      node!.style.setProperty("--target-y", `${locked ? box.top - 4 : y - 14}px`);
      node!.style.setProperty("--target-w", `${locked ? box.width + 8 : 28}px`);
      node!.style.setProperty("--target-h", `${locked ? box.height + 8 : 28}px`);
      node!.setAttribute("data-visible", "");
    }

    function queue() {
      if (!raf && media.matches && x >= 0) raf = requestAnimationFrame(draw);
    }
    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType !== "mouse") return hide();
      x = event.clientX;
      y = event.clientY;
      if (!event.buttons) node!.removeAttribute("data-pressed");
      queue();
    }
    function press(event: PointerEvent) {
      if (event.pointerType === "mouse" && event.button === 0 && media.matches) node!.setAttribute("data-pressed", "");
    }
    function release() { node!.removeAttribute("data-pressed"); }
    function leave(event: PointerEvent) { if (!event.relatedTarget) hide(); }

    const controller = new AbortController();
    const eventOptions = { signal: controller.signal, passive: true };
    window.addEventListener("pointermove", move, eventOptions);
    window.addEventListener("pointerdown", press, eventOptions);
    window.addEventListener("pointerup", release, eventOptions);
    window.addEventListener("pointerout", leave, eventOptions);
    window.addEventListener("pointercancel", hide, eventOptions);
    window.addEventListener("scroll", queue, { ...eventOptions, capture: true });
    window.addEventListener("resize", queue, eventOptions);
    window.addEventListener("blur", hide, eventOptions);
    window.addEventListener("keydown", hide, eventOptions);
    media.addEventListener("change", hide, { signal: controller.signal });
    return () => { controller.abort(); hide(); };
  }, []);

  return <div ref={frame} className="site-crosshair" data-site-crosshair="" aria-hidden="true"><i /><i /><i /><i /></div>;
}
