# Rapport de Validation et de Tests — ATLAS QUIZ (v1.0.0)

**Date d'exécution** : 15 décembre 2026
**Environnement** : Linux Ubuntu 24.04 — Node.js v22.23.5 — Python 3.12 + Playwright Chromium headless

---

## 1. Synthèse des tests réellement exécutés

| Suite de tests | Commande exécutée | Résultat | Détails |
|---|---|---|---|
| **Syntaxe JS** | `node --check` sur tous les fichiers `js/**/*.js` et `sw.js` | **PASS** | 0 erreur de syntaxe |
| **Parité i18n FR/EN/AR** | `node tests/check-i18n.mjs` | **PASS** | 369 clés en FR, 369 en EN, 369 en AR (100 % parité, 0 référence statique manquante) |
| **Validation banque JSON** | `node tests/validate-questions.mjs` | **PASS** | 30 fichiers JSON valides ; 1 000 IDs uniques (3 000 fiches FR/EN/AR) ; 100 questions/catégorie ; répartition exacte 40 facile / 35 intermédiaire / 25 difficile ; 0 doublon ; 4 options distinctes ; index `correctAnswer` identique FR/EN/AR ; 28 drapeaux uniques valides en Géographie ; 13/13 sous-catégories couvertes au Maroc |
| **Tests unitaires moteur** | `node --test tests/engine.test.mjs` | **PASS (9/9)** | Chargement 1 000 questions, Daily Challenge déterministe FR/EN/AR, calcul score/bonus, verrou anti-double validation en Classic, anti-double récompense, 3 vies Survival, 1 tentative/jour Daily, Duel local + Duel en ligne désactivé, Aides 50/50 + Boutique + Niveaux XP + Sauvegarde/Restauration session |
| **Tests navigateur E2E** | `python3 tests/e2e.spec.py` | **PASS (10/10)** | Voir détail ci-dessous |

---

## 2. Détail des 10 vérifications Playwright (E2E Navigateur)

1. **[PASS] Startup & Splash** : chargement de `index.html`, disparition fluide du splash, affichage de l'écran d'accueil.
2. **[PASS] Responsive 5 résolutions (0 px de débordement horizontal)** : vérifié à `360×640`, `390×844`, `768×1024`, `1366×768` et `1920×1080`.
3. **[PASS] Multilingue FR/EN/AR + RTL** : bascule dynamique `lang="fr"` (`ltr`) → `lang="en"` (`ltr`) → `lang="ar"` (`rtl`), 0 px de débordement en RTL mobile.
4. **[PASS] 10 Catégories & détail Maroc** : 10 cartes affichées, ouverture de la fiche signature Maroc.
5. **[PASS] Classic Quiz complet + 50/50 + Résultats/Revue** : partie complète de 10 questions, aide `50/50` éliminant exactement 2 mauvaises options, écran de résultats et 10 fiches de revue détaillée.
6. **[PASS] Duel en ligne désactivé & Duel local** : toast d'indisponibilité honnête sur `duel_online` (`aria-disabled="true"`), écran de passage de relais (`DUEL_HANDOFF`) fonctionnel en `duel_local`.
7. **[PASS] Atlas Explorer** : carte SVG interactive, zoom `+`, ouverture de la fiche pays Maroc, accès au **Parcours spécial MAROC** (8 étapes).
8. **[PASS] Classement local, Profil, Statistiques, Boutique, Paramètres** : affichage des entrées locales, avatar, graphique SVG hebdomadaire, boutique cosmétique et modale Paramètres.
9. **[PASS] PWA Service Worker & Rechargement hors connexion** : activation du Service Worker `sw.js`, passage du contexte Chromium en mode `offline`, rechargement complet réussi depuis le cache.
10. **[PASS] Zéro erreur console / runtime** : 0 `pageerror`, 0 `console.error`.

---

## 3. Anomalies rencontrées et corrigées pendant la validation

1. **`getFavoriteCategory` manquant dans `progression-engine.js`** : détecté dès le premier lancement Playwright (`PAGEERR`), corrigé par l'ajout de l'export dans `js/engine/progression-engine.js`.
2. **En-tête 360 px** : masquage propre de `.brand-wordmark` sous `420px` dans `css/layout.css` pour garantir `0px` de débordement horizontal sur les petits smartphones.

---

## 4. Limitations et éléments non testés sur matériel physique

- **Installation PWA sur appareil physique (Android / iOS)** : le manifeste (`manifest.webmanifest`), les icônes (dont `maskable-512.png`), le Service Worker et le rechargement hors connexion ont été validés dans Chromium headless ; l'installation native sur smartphone Android/iOS physique n'a pas pu être testée dans cet environnement VM.
- **Duel en ligne & Firebase** : volontairement désactivés sans backend (architecture préparée dans `js/services/firebase-adapter.js`).
- **Publication GitHub Pages** : non effectuée, conformément à la consigne de ne pas publier sans autorisation.
