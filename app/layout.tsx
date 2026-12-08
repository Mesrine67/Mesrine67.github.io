import type { Metadata } from "next";
import "./globals.css";

const title = "PaPi / FXMP — Apps Windows et outils";
const description = "PaPi développe des apps Windows en Rust et Tauri, des outils GTA/FiveM et des services web dans l’écosystème FXMP.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mesrine67.github.io"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "fr_FR", title, description, url: "/" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
