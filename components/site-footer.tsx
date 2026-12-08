import { ArrowUp, ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer" data-site-footer="">
      <div className="shell footer-inner">
        <div className="footer-top">
          <a className="brand footer-brand" href="#haut" aria-label="FXMP, retour en haut"><span className="brand-icon" aria-hidden="true" /> PaPi / FXMP</a>
          <nav className="footer-links" aria-label="Liens du pied de page">
            <p>Ailleurs</p>
            <a href="https://github.com/Mesrine67">Profil GitHub <ArrowUpRight aria-hidden="true" size={14} /></a>
            <a href="https://fxmp.org/">FXMP.org <ArrowUpRight aria-hidden="true" size={14} /></a>
          </nav>
        </div>
        <p className="footer-slogan">Des outils.<br /><span>Du code.</span> FXMP.</p>
        <div className="footer-bottom">
          <span>© {new Date().getUTCFullYear()} PaPi / FXMP</span>
          <span>Rust · Tauri · TypeScript · Next.js</span>
          <a className="footer-back" href="#haut">Retour en haut <ArrowUp aria-hidden="true" size={15} /></a>
        </div>
      </div>
    </footer>
  );
}
