# PaPi / FXMP

Vitrine personnelle en français : FXMP VI Desktop en premier, puis les projets publics FXMP OS, RAGE CLI, HébergTonServ Desktop et les téléchargements de FXMP Tools. Le site remplace les anciennes pages LSDream. Il n’en conserve ni les formulaires, ni les scripts, ni les images dans la version publiée. L’ancien contenu reste récupérable dans l’historique Git ; aucun historique n’est réécrit.

## Développement

Node.js 22 et npm. Next.js App Router, Tailwind CSS et composants locaux au format shadcn/ui. Aucun serveur, compte, formulaire ou service de statistiques n’est nécessaire.

```sh
npm ci --ignore-scripts
npm run dev
npm run build
npm test
```

Le build exporte le site dans `out/`. Les tests vérifient les liens et ancres de la page, les métadonnées d’indexation et l’absence des anciens fichiers. Ils n’appellent pas les sites externes.

## Thème FXMP / Mira

Le style de registre shadcn/ui est déclaré dans `components.json` (`base-mira`). Les liens-boutons et cartes locaux appliquent sa densité avec des ancres et articles HTML natifs. La palette sombre FXMP et les rayons sont définis par les variables sémantiques de `app/globals.css`, utilisées aussi dans le panneau Signal. Le SVG du logo conserve ses couleurs de marque indépendamment du contexte d’affichage.

## Animation ASCII

La scène reprend le pipeline de [YAMP](https://github.com/yamp-project/yetanother.mp/blob/main/src/components/ProjectScene.vue) : géométrie éclairée en Three.js, échantillonnage en basse résolution puis réécriture en glyphes selon la luminosité. La scène, le logo et les graphiques FXMP sont originaux ; aucun composant Vue n’est chargé. Le passage par WebGL est chargé à la demande ; arrêt hors écran ou sur pause, repli ASCII statique en mode mouvement réduit ou sans WebGL. Le pied de page révèle séparément sa grille et son contenu au défilement et revient à une présentation normale en mouvement réduit.


## Publication GitHub Pages

Le dépôt utilisateur est publié à la racine de https://mesrine67.github.io/ ; pas de `basePath`. La CI valide l’export dans les PR ; seul `main` peut le publier via GitHub Actions.

Pour la bascule initiale : après validation de la PR, choisir **Settings → Pages → Build and deployment → Source → GitHub Actions** au moment de la fusion, puis vérifier le run **Build and publish the FXMP profile**. Si la fusion a précédé le changement de source, relancer le workflow depuis `main`. Vérifier ensuite la page d’accueil, ses assets et la disparition des anciennes URL. Ne pas supprimer l’ancien historique Git.
