import { ArrowDown, ArrowUpRight, Braces, Code2, Download, Layers3, Monitor, Terminal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { AsciiSignal } from "@/components/ascii-signal";
import { ButtonLink } from "@/components/ui/button";

const projects = [
  { title: "FXMP OS", label: "01 / APPLICATION", detail: "Application de bureau FXMP et mises à jour signées.", href: "https://github.com/Mesrine67/fxmpOS", icon: Layers3 },
  { title: "RAGE CLI", label: "02 / LIGNE DE COMMANDE", detail: "Inspecter les archives et ressources du moteur RAGE depuis le terminal.", href: "https://github.com/Mesrine67/rage-cli", icon: Terminal },
  { title: "HébergTonServ Desktop", label: "03 / HÉBERGEMENT", detail: "Gérer ses connexions SSH et ses panels d’hébergement dans une app Tauri.", href: "https://github.com/Mesrine67/hebergtonserv-desktop", icon: Code2 },
  { title: "FXMP Tools", label: "04 / TÉLÉCHARGEMENTS", detail: "Installateurs Windows et mises à jour. Le dépôt est dédié aux releases.", href: "https://github.com/Mesrine67/fxmp-tools-releases/releases", icon: Download },
];

export default function Home() {
  return (
    <div className="shell">
      <a className="skip" href="#contenu">Aller au contenu</a>
      <header className="top">
        <a href="/" className="brand"><span className="brand-icon" aria-hidden="true">F<span>×</span></span> PaPi <span className="subtle">/</span> FXMP</a>
        <nav aria-label="Navigation principale">
          <a href="#projets">Projets</a>
          <a href="https://github.com/Mesrine67">GitHub <ArrowUpRight aria-hidden="true" size={14} /></a>
        </nav>
      </header>
      <main id="contenu" tabIndex={-1}>
        <section className="hero" aria-labelledby="titre">
          <div className="hero-copy">
            <p className="eyebrow"><span className="dot" /> VITRINE PERSONNELLE</p>
            <h1 id="titre">Salut, moi c’est <em>PaPi.</em></h1>
            <p className="intro">Je développe des apps Windows en Rust et Tauri, des outils GTA/FiveM et des services web autour de FXMP.</p>
            <div className="actions">
              <ButtonLink href="#projets">Voir les projets <ArrowDown aria-hidden="true" size={16} /></ButtonLink>
              <ButtonLink href="https://fxmp.org/" variant="outline">FXMP.org <ArrowUpRight aria-hidden="true" size={16} /></ButtonLink>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-header"><span /><span /><span /><i>FXMP / SIGNAL</i></div>
            <div className="art-body"><span className="art-corner">+</span><AsciiSignal /><span className="art-corner art-corner-last">+</span></div>
            <div className="art-footer"><span>RUST · TAURI · WEB</span><Braces size={16} /></div>
          </div>
        </section>

        <section id="projets" className="projects" aria-labelledby="titre-projets">
          <div className="section-title"><p className="eyebrow">01 / PROJETS</p><h2 id="titre-projets">Ce que je construis</h2></div>
          <Card className="featured">
            <div><p className="eyebrow"><Monitor size={15} aria-hidden="true" /> PROJET PRINCIPAL · WINDOWS</p>
              <h3>FXMP VI Desktop</h3><p>Une application Windows pour organiser ses dossiers locaux et consulter ses diagnostics. La présentation du projet et les téléchargements sont sur le portail FXMP VI.</p>
            </div>
            <ButtonLink href="https://vi.fxmp.org/">Voir le portail <ArrowUpRight aria-hidden="true" size={16} /></ButtonLink>
          </Card>
          <div className="project-grid">
            {projects.map(({ title, label, detail, href, icon: Icon }) => (
              <Card className="project" key={title}>
                <a href={href} className="project-link">
                  <div className="project-top"><span className="project-icon"><Icon size={20} aria-hidden="true" /></span><ArrowUpRight size={17} aria-hidden="true" /></div>
                  <p className="eyebrow">{label}</p><h3>{title}</h3><p className="project-detail">{detail}</p>
                </a>
              </Card>
            ))}
          </div>
        </section>
      </main>
      <footer className="footer"><span>PaPi / FXMP</span><span>Rust · Tauri · TypeScript · Next.js</span><a href="https://github.com/Mesrine67">Profil GitHub <ArrowUpRight aria-hidden="true" size={14} /></a></footer>
    </div>
  );
}
