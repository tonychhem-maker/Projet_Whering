# Projet_Whering

Nouvelle fonctionnalité **« AI Stylist »** pour l'application Whering (dressing virtuel) :
un styliste IA conversationnel (chat libre, planification de tenues, mode Vue live)
accessible depuis l'onglet **Style** (l'onglet Moodboard est remplacé par cette entrée),
avec un modèle à crédits (1 action = 1 crédit, essai gratuit de 5 crédits,
achat unique de la feature = 20 crédits/mois inclus, puis recharges).
Tous les textes de l'interface sont **en anglais**.
Polices : **Recoleta** (titres display), **Manrope** (UI), **Space Mono** (accents).
Stack de codage : **Expo / React Native** (nouvelle app dans ce dépôt).

## Documents

| Document | Contenu |
|---|---|
| [`docs/analyse-app-actuelle.md`](docs/analyse-app-actuelle.md) | Analyse de l'app actuelle (parcours, écrans, design observé) à partir de 29 screenshots |
| [`docs/maquettes-figma-analyse.md`](docs/maquettes-figma-analyse.md) | Analyse des maquettes Figma « Styliste IA » et couverture du brief |
| [`docs/plan-recreation-app.md`](docs/plan-recreation-app.md) | Plan de recréation de l'app actuelle (prototype iPhone, par phases) avant la feature |
| [`docs/design-system.md`](docs/design-system.md) | **Design system v1** — dérivé de l'app actuelle uniquement (couleurs mesurées, typo, composants) |
| [`design-system/tokens.json`](design-system/tokens.json) | Tokens réutilisables (couleurs, typo, espacements, rayons, ombres, tailles) |
| [`design-system/tokens.css`](design-system/tokens.css) | Mêmes tokens en variables CSS |

> Les screenshots de référence (`Screenshot/`), l'export des maquettes (`maquette/`)
> et les fichiers de polices sous licence (`font/`, Recoleta) restent **en local**
> (dépôt public), voir `.gitignore`.

## État

- [x] Dépôt GitHub créé (public)
- [x] Analyse de l'app actuelle
- [x] Analyse des maquettes Figma
- [x] Design system v1 (polices confirmées : Recoleta / Manrope / Space Mono)
- [x] Stack choisie : Expo / React Native
- [x] Squelette Expo (thème tokens, polices Recoleta/Manrope/Space Mono, navigation basse façon app actuelle, écrans placeholder)
- [ ] **Recréation de l'app actuelle** (prototype iPhone fidèle aux screenshots) — avant la feature, voir [`docs/plan-recreation-app.md`](docs/plan-recreation-app.md)
  - [x] P1 — 4 onglets principaux (Communauté, Agenda, Style, Garde-robe) + Liste d'envies, prototype cliquable, visuels factices (blocs + icônes)
  - [x] P2 — Communauté approfondie (feeds Outfits/Items/Style Submissions/Outfit Selfies/Moodboard Images, détail de soumission, Thoughts liste + article)
  - [x] P3 — Calendrier (Mois/Aperçu, widget, feuilles jour, partage) + formulaire événement ; feuille « Look programmé ! » déjà en place depuis P1
  - [x] P4 — Création : feuilles Créer/Planifier/Télécharger du « + » et des actions Communauté (Réviser/Lire en placeholders « À définir »), éditeur Toile de tenue plein écran, création de lookbook (inventée, aucune capture)
  - [x] P5 — Ajout d'articles (Galerie refusée / Base de données basiques / Web Capturer) + Statistiques complètes (Aperçu/Déballé)
- [x] Feature AI Stylist — maquettes refaites avec le design system de l'app, textes anglais corrigés : onboarding (2 écrans, essai gratuit 5 crédits), Chat libre (réponses simulées, pièces jointes, vocal), Plan (calendrier + tenue programmée), Vue live (conversation vocale simulée), crédits (recharge 10/50/100, paywall achat unique +20/mois). Entrée : onglet Style → « AI Stylist » (remplace Moodboard)

## Lancer le squelette

```bash
npm install
npx expo start
```

En web (`npm run web`), l'app s'affiche dans un **cadre iPhone intégré**
(Dynamic Island, barre de statut, fond blanc) — aucun réglage navigateur requis.

> Les fichiers Recoleta (`font/Recoleta/*.otf`, sous licence) sont requis en local
> et ne sont pas versionnés : sans eux, le chargement des polices échoue.
