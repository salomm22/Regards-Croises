Décap CMS — configuration rapide

1) Activer Identity & Git Gateway (Netlify)
- Dans votre tableau de bord Netlify > Identity : Enable Identity.
- Dans Settings > Identity > Services > Git Gateway : Enable Git Gateway.
- Créer un utilisateur test (invite via email) ou activer registration.

2) Tester localement
- Déployer sur Netlify (préféré) pour utiliser Git Gateway.
- Ouvrir `/admin/` -> `Log in` -> vérifier que vous voyez la collection `Articles`.

3) Vérifications côté repository
- Les articles sont stockés dans `src/articles` et utilisent ces frontmatter :
  - `title`, `date`, `image`, `imageAlt`, `description`, `category`, `tags`, `layout: post.njk`, `body`.
- Les images uploadées via CMS vont dans `src/assets/images` et sont référencées `/assets/images/...`.

4) If something breaks
- Vérifier que Netlify Identity & Git Gateway sont activés.
- Vérifier `admin/config.yml` pour `media_folder` et `public_folder`.
- Vérifier que `.eleventy.js` contient `eleventyConfig.addPassthroughCopy("./src/admin");`.
