# Portfolio – Aberick Keiver Ndemmenou Tiodjio

Site statique publié sur https://keiver.vercel.app (aucune étape de build).

## Modifier le contenu (le plus simple)

1. Double-clique **`Modifier le portfolio.cmd`** : l'éditeur s'ouvre dans le navigateur (Chrome ou Edge).
2. Modifie les textes (EN et DE), ajoute ou réordonne expériences, projets, compétences… L'aperçu à droite se met à jour en direct (EN/DE, clair/sombre, ordinateur/mobile).
3. La première fois, clique **« Relier le dossier du site »** et choisis ce dossier (`Documents\portfolio`), puis **« Enregistrer »** (ou Ctrl+S).
4. Publie : commit + push sur GitHub, et Vercel met le site à jour.

## Structure

- `content.json` – tout le contenu du site (EN/DE). C'est le seul fichier que l'éditeur modifie.
- `index.html` – la page (en-tête, métadonnées) ; le contenu est rendu par `js/main.js`.
- `js/main.js` – rendu depuis `content.json`, sélecteur de langue, thème clair/sombre, menu mobile.
- `css/style.css` – styles (clair par défaut, sombre au choix, responsive).
- `img/` – images ; `Lebenslauf-Aberick-Ndemmenou.pdf` – CV.
- `editor/` – l'éditeur local (non publié : voir `.vercelignore`).

Dans les listes de technos, une traduction différente s'écrit `English | Deutsch`.
