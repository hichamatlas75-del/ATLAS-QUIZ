# Rapport Technique — ATLAS QUIZ (v1.0.0)

## 1. Architecture logicielle

ATLAS QUIZ est conçu en **HTML5 / CSS3 / JavaScript ES6+ modulaire** sans framework externe ni étape de build obligatoire. L'application est découpée en modules à responsabilité unique :

| Couche | Fichiers | Responsabilité |
|---|---|---|
| **Point d'entrée** | `index.html`, `js/app.js` | Bootstrap, thèmes, navigation, enregistrement Service Worker, splash d'introduction |
| **Design System & CSS** | `css/design-system.css`, `css/layout.css`, `css/components.css` | Tokens couleurs (4 thèmes), responsive mobile-first, RTL logique, `prefers-reduced-motion` |
| **Cœur applicatif** | `js/core/error-handler.js`, `storage.js`, `state.js`, `router.js` | Gestion centralisée des erreurs, persistance `localStorage` préfixée, store d'état, routeur hash/history avec sauvegarde automatique avant départ |
| **Données & Règles** | `js/data/game-rules.js`, `flags-svg.js` | Règles des modes, 10 catégories, 8 niveaux XP, 16 badges, boutique, 50 drapeaux SVG hors connexion |
| **Moteur de jeu** | `js/engine/question-engine.js`, `score-engine.js`, `progression-engine.js`, `economy-engine.js`, `game-engine.js`, `audio-engine.js` | Chargement JSON, PRNG Mulberry32 pour Daily Challenge, verrou anti-double validation, chronomètre `performance.now()`, calcul score/XP/coins, anti-double récompense, synthétiseur Web Audio |
| **Atlas Explorer** | `js/explorer/world-map-data.js`, `atlas-explorer.js` | Carte vectorielle SVG du monde (7 continents, zoom/pan tactile & souris), 37 dossiers pays, parcours spécial Maroc (8 étapes) |
| **Multilingue** | `js/i18n/i18n.js`, `fr.js`, `en.js`, `ar.js` | 369 clés synchronisées FR/EN/AR, bascule `dir="rtl"` pour l'arabe, formatage localisé des nombres et dates |
| **Interface UI** | `js/ui/dom.js`, `icons.js`, `views-main.js`, `views-play.js`, `views-other.js` | Modales accessibles, toasts, icônes SVG, accueil, modes, catégories, arène de jeu, résultats/revue, profil, statistiques (SVG), classement local, boutique, paramètres |
| **Services futurs** | `js/services/firebase-adapter.js` | Adaptateur Firebase & Duel en ligne préparé mais explicitement désactivé (`enabled: false`) |
| **PWA** | `manifest.webmanifest`, `sw.js` | Installation mobile/desktop, cache-first des ressources et des 30 banques JSON, fonctionnement solo 100 % hors connexion |

## 2. Sécurité, Fiabilité et Anti-Abus

- **Verrou de validation unique (`validatedKeys` + `questionLocked`)** : impossible de valider deux fois la même question ou de cumuler un clic et un timeout.
- **Chronomètre monotone** : calculé via `performance.now()` avec synchronisation et sauvegarde lors d'un départ en milieu de partie.
- **Anti-double récompense (`antiAbuse`)** :
  - Chaque `matchId` n'est crédité qu'une seule fois (`claimedMatchIds`).
  - Le Défi Quotidien est limité à une seule tentative officielle par date locale (`claimedDailyDates`).
  - Les paliers de niveau (`claimedLevels`), badges (`claimedBadges`) et défis de catégorie (`claimedChallenges`) ne peuvent être réclamés qu'une seule fois.
- **Invariants non négatifs** : `xp` et `coins` sont bornés à `>= 0` à chaque mise à jour du store.
- **Gestionnaire d'erreurs global** : `window.onerror` et `unhandledrejection` interceptés et journalisés sans bloquer l'interface.

## 3. Limitations documentées honnêtement

1. **Duel en ligne & Classement mondial** : volontairement désactivés dans cette v1.0.0 faute de backend/Firebase activé (conformément aux règles du cahier des charges). Le classement affiché est explicitement identifié comme **local à l'appareil**.
2. **Synchronisation cloud Firebase** : structure de payload prête dans `js/services/firebase-adapter.js`, non activée sans autorisation. L'export/import JSON local est fourni dans les Paramètres.
3. **Polices Google Fonts** : chargées de manière non bloquante (`media="print" onload="this.media='all'"`) ; hors connexion sans cache préalable, le rendu bascule proprement sur les polices système sans bloquer l'application.
4. **Carte Atlas Explorer** : 37 pays majeurs répartis sur les 7 continents (dont le Maroc et son parcours dédié en 8 étapes) dessinés en polygones vectoriels légers pour garantir une fluidité totale hors connexion et un poids minimal.
