# ATLAS QUIZ — WORLD KNOWLEDGE CHALLENGE

> **EXPLORE. THINK. DISCOVER.**
> Un jeu premium de culture générale développé pour la plateforme **HICHAM JEUX**.

## Présentation

**ATLAS QUIZ** est une Progressive Web App (PWA) autonome en HTML5, CSS3 et JavaScript ES6+ (modules natifs, zéro framework lourd, zéro serveur obligatoire pour les modes solo). Le jeu est trilingue (**Français**, **English**, **العربية** avec prise en charge complète du mode RTL).

### Fonctionnalités principales

- **10 catégories indépendantes** (100 questions par catégorie = **1 000 questions vérifiées** × 3 langues = 3 000 fiches localisées) :
  1. **Géographie** (incluant un mode spécial *Drapeaux* SVG hors connexion)
  2. **Histoire**
  3. **Science**
  4. **Sports** (statistiques évolutives datées)
  5. **Nature**
  6. **Culture**
  7. **Maroc** *(catégorie signature : 13 sous-catégories, villes impériales, dynasties, régions, culture amazighe, patrimoine, gastronomie)*
  8. **Technologie**
  9. **Logique** *(problèmes mathématiques et suites vérifiés par programme)*
  10. **Gastronomie**
- **6 modes de jeu** (+ mode Drapeaux) :
  - **Classic Quiz** (10 questions, 15 s/question, bonus rapidité, explications)
  - **Time Attack** (60 secondes, enchaînement rapide et combos)
  - **Survival** (3 vies, difficulté progressive)
  - **Daily Challenge** (10 questions identiques pour tous via PRNG déterministe basé sur la date locale, 1 tentative comptabilisée par jour)
  - **Duel local** (pass-and-play sur un même appareil, mêmes questions, tours secrets et révélation comparative) — *Duel en ligne préparé architecturalement mais désactivé sans backend*
  - **Marathon** (questions illimitées, 3 vies, difficulté progressive)
- **ATLAS EXPLORER** : Carte vectorielle interactive du monde (7 continents, zoom/déplacement, 37 fiches pays détaillées, progression découverts/maîtrisés) + **Parcours spécial MAROC** en 8 étapes.
- **Progression, économie & boutique** : 8 niveaux XP (*Débutant* → *Atlas Legend*), **ATLAS COINS** (monnaie virtuelle uniquement, anti-double récompense), 16 badges, 4 aides en partie (`50/50`, `INDICE`, `+5 s`, `SKIP`), boutique cosmétique (thèmes, avatars, cadres, cartes, effets de victoire).
- **Profil, Statistiques & Classement local** : sauvegarde `localStorage`, export/import JSON, graphique hebdomadaire SVG, classements locaux (général, catégorie, hebdomadaire, mensuel — clairement identifiés comme locaux).
- **Audio & Accessibilité** : synthétiseur Web Audio hors connexion, contrôle volume/sourdine, support `prefers-reduced-motion`, raccourcis clavier (`1`-`4`, `Entrée`), design responsive mobile-first.
- **PWA Hors Connexion** : `manifest.webmanifest` + Service Worker `sw.js` mettant en cache l'application et toutes les banques de questions.

---

## Lancer le projet localement

Les modules ES6 et le Service Worker nécessitent un serveur HTTP local (pas `file://`) :

```bash
# Avec Python 3
python3 -m http.server 8080

# Puis ouvrir http://localhost:8080/index.html
```

## Exécuter les tests

```bash
# 1. Vérification i18n (parité FR/EN/AR)
node tests/check-i18n.mjs

# 2. Validation intégrale des 30 banques de questions JSON
node tests/validate-questions.mjs

# 3. Tests unitaires du moteur, des modes, de l'économie et de la progression
node --test tests/engine.test.mjs

# 4. Tests navigateur E2E (Playwright : responsive 5 résolutions, RTL, modes, carte, PWA offline)
python3 tests/e2e.spec.py
```

## Ajouter de nouvelles questions

Chaque banque se trouve dans `data/questions/<lang>/<categorie>.json` (`fr`, `en`, `ar`).
Respectez le schéma suivant :

```json
{
  "id": "GEO101",
  "category": "geography",
  "subcategory": "capitals",
  "difficulty": "easy",
  "question": "Quelle est la capitale du Maroc ?",
  "options": ["Casablanca", "Rabat", "Fès", "Marrakech"],
  "correctAnswer": 1,
  "hint": "Cette ville côtière abrite la tour Hassan.",
  "explanation": "Rabat est la capitale politique et administrative du Maroc.",
  "source": "Constitution du Royaume du Maroc",
  "language": "fr",
  "countryTag": "MA"
}
```

- Conservez le même `id` et le même index `correctAnswer` dans les trois langues.
- Exécutez `node tests/validate-questions.mjs` après tout ajout.

## Documentation complémentaire

- [Fiche d'intégration HICHAM JEUX](docs/INTEGRATION_SHEET.md)
- [Rapport technique](docs/TECHNICAL_REPORT.md)
- [Rapport de validation et de tests](docs/VALIDATION_REPORT.md)
