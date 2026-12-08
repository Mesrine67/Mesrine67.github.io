import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const out = new URL("../out/", import.meta.url);

test("static homepage serves the public profile with French metadata and working section anchors", () => {
  const html = readFileSync(new URL("index.html", out), "utf8");
  assert.match(html, /<html lang="fr"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/mesrine67\.github\.io\/?"/);
  assert.match(html, /href="#contenu"/);
  assert.match(html, /id="contenu"/);
  assert.match(html, /href="#projets"/);
  assert.match(html, /id="projets"/);
  assert.match(html, /data-fxmp-signal=""/);
  for (const link of [
    "https://vi.fxmp.org/",
    "https://fxmp.org/",
    "https://github.com/Mesrine67/rage-cli",
    "https://github.com/Mesrine67/fxmpOS",
    "https://github.com/Mesrine67/hebergtonserv-desktop",
    "https://github.com/Mesrine67/fxmp-tools-releases/releases",
  ]) assert.ok(html.includes('href="' + link + '"'), link);
  assert.doesNotMatch(html, /LSDream|<form|discord\.com\/api\/webhooks/i);
});

test("export includes crawl files and excludes old pages and assets", () => {
  assert.match(readFileSync(new URL("robots.txt", out), "utf8"), /https:\/\/mesrine67\.github\.io\/sitemap\.xml/);
  assert.match(readFileSync(new URL("sitemap.xml", out), "utf8"), /<loc>https:\/\/mesrine67\.github\.io\/<\/loc>/);
  assert.ok(readdirSync(new URL("_next/", out)).length > 0);
  for (const path of ["main.html", "main.js", "pages/formulaire.html", "pages/reglement.html", "pages/twoStepForms.html", "assets/wallpaper.jpg"]) {
    assert.equal(existsSync(new URL(path, out)), false, path);
  }
});

test("the homepage exports static ASCII, a decorative crosshair, footer navigation and the FXMP favicon", () => {
  const html = readFileSync(new URL("index.html", out), "utf8");
  const icon = readFileSync(new URL("icon.svg", out), "utf8");
  assert.match(html, /<link rel="icon" href="\/icon\.svg(?:\?[^"]*)?"/);
  assert.match(html, /data-ascii-scene="" aria-hidden="true"/);
  assert.match(html, /<canvas class="signal-surface"/);
  assert.match(html, /id="footer-glyph-pattern"/);
  for (const layer of [0, 1, 2]) {
    const initial = html.match(new RegExp('<pre class="signal-ascii signal-layer-' + layer + '">([\\s\\S]*?)</pre>'))?.[1];
    assert.ok(initial?.trim(), "ASCII fallback remains visible without JavaScript");
  }
  assert.doesNotMatch(html, /data-signal-animating=/);
  assert.match(html, /class="site-crosshair" data-site-crosshair="" aria-hidden="true"/);
  assert.match(html, /<footer class="site-footer" data-site-footer=""/);
  assert.match(html, /id="haut"/);
  assert.match(html, /href="#haut"[^>]*>Retour en haut/);
  assert.match(icon, /viewBox="0 0 64 64"/);
  assert.match(icon, /fill="#ffb38d"/);
  assert.doesNotMatch(html, /data-ascii-signal/);
});
