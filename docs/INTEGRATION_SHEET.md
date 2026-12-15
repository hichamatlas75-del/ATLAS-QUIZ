# Fiche d'Intégration — HICHAM JEUX

## Métadonnées du jeu

| Champ | Valeur |
|---|---|
| **Nom** | ATLAS QUIZ — World Knowledge Challenge |
| **Signature** | EXPLORE. THINK. DISCOVER. |
| **Version** | 1.0.0 |
| **Description courte** | Jeu international de culture générale en 10 catégories, 6 modes de jeu, carte interactive du monde et parcours spécial Maroc. Trilingue (FR / EN / AR) et jouable hors connexion. |
| **Image de couverture** | `./assets/images/cover.jpg` (1280 × 720 px) |
| **Icône principale** | `./assets/icons/icon-512.png` (512 × 512 px) et `./assets/icons/icon-192.png` |
| **Icône maskable PWA** | `./assets/icons/maskable-512.png` |
| **URL cible indicative** | `https://hichamatlas75-del.github.io/hicham-jeux/atlas-quiz/` |
| **Statut publication** | Non publié (prêt pour déploiement après validation) |

## Exigences d'autonomie vérifiées

- Dossier autonome : tous les fichiers (`index.html`, `manifest.webmanifest`, `sw.js`, `css/`, `js/`, `data/`, `assets/`) utilisent exclusivement des **chemins relatifs** (`./...`).
- Aucune dépendance aux fichiers du portail parent **HICHAM JEUX**.
- Aucun fichier d'un autre jeu ou du portail n'a été modifié.
- Stockage isolé via le préfixe `atlas_quiz_v1_` dans `localStorage`.
- Service Worker scopé au sous-dossier (`./sw.js`, `scope: "./"`), compatible avec un hébergement en sous-répertoire GitHub Pages (`/hicham-jeux/atlas-quiz/`).

## Instructions d'intégration dans HICHAM JEUX

1. Copier l'intégralité du contenu du dossier `ATLAS-QUIZ/` (ou extraire `atlas-quiz.zip`) dans le sous-dossier `/atlas-quiz/` du dépôt `hicham-jeux`.
2. Ajouter la carte du jeu sur la page d'accueil du portail HICHAM JEUX en pointant vers `./atlas-quiz/index.html` avec l'image `./atlas-quiz/assets/images/cover.jpg` et l'icône `./atlas-quiz/assets/icons/icon-192.png`.
3. Vérifier après déploiement HTTPS sur GitHub Pages que `manifest.webmanifest` et `sw.js` répondent en `200 OK` depuis `/hicham-jeux/atlas-quiz/`.
4. **Firebase / Multijoueur en ligne** : désactivés par défaut (`js/services/firebase-adapter.js`). Aucune clé API n'est requise pour le déploiement initial.
