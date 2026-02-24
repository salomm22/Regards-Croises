# Note technique — Catégories & ajout d'articles

## Structure des fichiers
- `src/articles/` → déposer vos fichiers `.md` (frontmatter en haut).
- `src/_includes/layout.njk` → gère le header/footer et l'affichage des images.
- `src/style.css` → variables CSS (couleurs, polices, hover, bordures).
- `.eleventy.js` → collections (articles, actualites, culture, viePratique).

## Format d'un article (Frontmatter)
Exemple minimal :

---
layout: layout.njk
title: "Titre"
date: 2026-01-24
tags: ["culture", "cinema"]
image: "/assets/images/mon-image.jpg"
imageAlt: "Texte alternatif"
---

- `category` : **obligatoire (format string)**. Exemple: `category: "culture"` (insensible à la casse). Si le champ est manquant, le build se poursuit mais un **warning** est affiché dans la console.
- `tags` : facultatifs, peuvent être utilisés pour des sous-filtres (ex: `tags: ["cinema"]` dans `category: "culture"`).
- `image` et `imageAlt` : fortement recommandés ; si absent, la card affiche une couleur ocre.

## Ajouter / Modifier une catégorie
- **Nouveau comportement (frontmatter `category`)** : tous les articles doivent utiliser un seul champ `category` (string). Si `category` est absent, le build **ne s'arrête pas** mais un warning est émis.
- **Whitelist des catégories** (seules ces catégories génèrent automatiquement une page) : `actualites`, `culture`, `vie-pratique`, `portraits`, `cinema`, `litterature`.

Option A — Rapide (tag-only) :
1. Ajoutez le tag dans le frontmatter des articles (utilisé pour sous-filtres).
2. Créez (ou réutilisez) une page de liste qui filtre ce tag (ex. `src/nouvelle-categorie.njk`). Exemple de boucle :

```nunjucks
{% for item in collections.articles %}
  {% if item.data.tags and 'nouveau' in item.data.tags %}
    <!-- afficher item -->
  {% endif %}
{% endfor %}
```

Option B — Collection dédiée (si besoin de performances ou logique spéciale) :
1. Ouvrez `.eleventy.js` et ajoutez une collection :

```js
eleventyConfig.addCollection('nouveau', function(collectionApi){
  return collectionApi.getFilteredByTag('nouveau').sort((a,b)=>b.date-a.date);
});
```
2. Créez `src/nouveau.njk` et itérez sur `collections.nouveau`.

## Menu / Sous-menus
- Le menu principal est dans `src/_includes/layout.njk`. Ajoutez un lien ou un sous-élément dans le bloc `<nav>`.
- Pour un sous-menu "Culture" (Cinéma / Littérature), on utilise des ancres/sections dans `src/culture.njk`.

## Images & recommandations
- Ajoutez les images dans `src/assets/images/` et référez-les depuis `image` (chemin à partir de la racine : `/assets/images/nom.jpg`).
- L'image est affichée avec `aspect-ratio: 16/9` et `object-fit: cover` pour préserver le rendu.
- Format conseillé : JPEG/WEBP pour photos, SVG pour illustrations simples.

## Modifier la charte graphique
- Éditez les variables CSS dans `src/style.css` (section `:root`) : couleurs et polices.

## Développement & build
- Initialiser le projet :
  - `npm init -y` (si tu n'as pas encore de `package.json`)
  - Installer les dépendances : `npm install --save-dev @11ty/eleventy rimraf`
- Scripts npm fournis (dans `package.json`) :
  - `dev`: `npx @11ty/eleventy --serve` — serveur de dev (avec reload)
  - `watch`: `npx @11ty/eleventy --watch` — rebuild automatique
  - `build`: `npx @11ty/eleventy` — build de production
  - `clean`: `rimraf _site` — supprimer le dossier généré
- Commandes rapides :
  - `npm install` (après réception du `package.json`)
  - `npm run dev` pour développer
- Le site généré sortira dans `_site/`. 

---
Si tu veux, je peux :
- ajouter un script `package.json` et une config `dev` (vite/eleventy), ✅
- générer d'autres catégories/types d'articles, ou des tests visuels pour mobile. 🔧
