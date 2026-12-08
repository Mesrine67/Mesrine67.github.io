"use client";

import { useEffect, useRef } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = ref.current;
    const cover = document.querySelector(".site-content");
    if (!footer || !cover) return;
    let frame = 0;
    function update() {
      frame = 0;
      const exposed = window.innerHeight - cover!.getBoundingClientRect().bottom;
      const ratio = Math.max(0, Math.min(1, exposed / Math.max(1, footer!.offsetHeight)));
      footer!.style.setProperty("--footer-reveal", ratio.toFixed(3));
    }
    function queue() { if (!frame) frame = requestAnimationFrame(update); }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const observer = new ResizeObserver(queue);
    observer.observe(cover);
    observer.observe(footer);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <footer ref={ref} className="site-footer" data-site-footer="">
      <svg className="footer-artwork" aria-hidden="true" viewBox="0 0 1200 680" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="footer-horizon" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".48" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#footer-horizon)" strokeWidth="1">
          {Array.from({ length: 28 }, (_, i) => <ellipse key={i} cx={835} cy={480+i*5} rx={190+i*23} ry={45+i*9} transform="rotate(-13 835 480)" />)}
          {Array.from({ length: 19 }, (_, i) => <path key={i} d={`M${390+i*46} 315 L${(i-3)*103} 680`} />)}
        </g>
      </svg>
      <div className="shell footer-inner">
        <div className="footer-top">
          <a className="brand footer-brand" href="#haut" aria-label="FXMP, retour en haut"><span className="brand-icon" aria-hidden="true" /> PaPi / FXMP</a>
          <nav className="footer-links" aria-label="Liens du pied de page">
            <p>Ailleurs</p>
            <a href="https://github.com/Mesrine67">Profil GitHub <ArrowUpRight aria-hidden="true" size={14} /></a>
            <a href="https://fxmp.org/">FXMP.org <ArrowUpRight aria-hidden="true" size={14} /></a>
          </nav>
        </div>
        <p className="footer-slogan">
          Des outils.<br />
          Du code.{" "}
          <span className="sr-only">FXMP.</span>
          <svg className="footer-ascii-word" aria-hidden="true" viewBox="0 0 320 105">
            <defs>
              <pattern id="footer-glyph-pattern" width="36" height="24" patternUnits="userSpaceOnUse">
                <text x="0" y="10" fontFamily="monospace" fontSize="13" fontWeight="800" textLength="36" lengthAdjust="spacingAndGlyphs" fill="currentColor">:#x@</text> <text x="0" y="22" fontFamily="monospace" fontSize="13" fontWeight="800" textLength="36" lengthAdjust="spacingAndGlyphs" fill="currentColor">+sX%</text>
              </pattern>
            </defs>
            <text className="footer-word-mask" x="0" y="94" fill="currentColor" opacity=".14">FXMP.</text>
            <text className="footer-word-mask" x="0" y="94" fill="url(#footer-glyph-pattern)">FXMP.</text>
          </svg>
        </p>
        <div className="footer-bottom">
          <span>© {new Date().getUTCFullYear()} PaPi / FXMP</span>
          <span>Rust · Tauri · TypeScript · Next.js</span>
          <a className="footer-back" href="#haut">Retour en haut <ArrowUp aria-hidden="true" size={15} /></a>
        </div>
      </div>
    </footer>
  );
}
