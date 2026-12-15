# Plan de recréation — Prototype iPhone de l'app actuelle

> Objectif (décision produit) : avant la feature « AI Stylist », **recréer l'application
> actuelle telle quelle** dans le prototype Expo, écran par écran à partir des
> 29 screenshots (`Screenshot/`, analyse dans `docs/analyse-app-actuelle.md`).
> La feature IA ne sera branchée qu'ensuite (entrée dans Style, à la place de Moodboard).
>
> **Règle de fidélité** : mise en page, typographie (Recoleta/Manrope/Space Mono),
> couleurs mesurées, espacements et textes **en français comme dans les captures**
> pour la recréation. Les photos réelles des captures (articles, personnes, éditorial)
> ne peuvent pas être reproduites : elles seront remplacées par des visuels factices
> (fonds colorés, silhouettes/icônes de vêtements) qui gardent la même place et le même rendu.
> L'anglais ne concerne que la nouvelle feature.

## Phases

### P0 — Squelette (faite)
Expo SDK 58, thème tokens, polices, navigation basse de l'app (Communauté / Agenda / **+** /
Style / Garde-robe), feuille « Create » du bouton central. Restent des écrans placeholder.

### P1 — Les 4 onglets principaux + wishlist (premier chantier)
- **Communauté (accueil)** : en-tête « Hé Tartar! » (avatar anneau 65 %, flamme, cloche, loupe),
  onglets Télécharger/Créer/Planifier/Réviser/Lire, filtres *For You / Outfit Selfies / Style Submissions*,
  carte promo noire « Ta Garde-Robe, Déballée » (« Déballons »), section « Thoughts » défilante.
- **Agenda** : semaine Lun.–Dim. (jour en lime), « Définir l'emplacement », ⚡ 0,
  bandeau bleu météo, « Tes looks » (Favoris / Lookbooks / Le plus pop…), carte tenue
  (modifier, dupliquer, favori, « Programmer »), bloc « Tenues sélectionnées sans IA » (Bêta).
- **Style** : titre serif, onglets Habillez-moi / Toile / Moodboard ;
  Habillez-moi = canvas d'articles épinglés + « Sauvegarder » + bouton dé + dispositions ;
  Toile = canvas vide + annuler/rétablir + tiroir « Ajouter des articles » ;
  Moodboard = état vide illustré.
- **Garde-robe** : en-tête lavande, avatar 65 %, @zaiiira78, compteurs
  (Articles 30 / Looks 6 / Selfies 0 / Lookbook 1), icônes envies/lookbooks/stats,
  catégories circulaires (Tout…), recherche + favoris/masqués/filtres, grille d'articles.
- **Liste d'envies** : état vide « Vos onglets d'achats en un seul endroit » + FAB « + ».

### P2 — Communauté approfondie
- Filtres *Outfits* (tenue complète, 5 actions colorées), *Items: All* (article téléchargé,
  bouton cyan d'ajout), *Style Submissions: All* (« Stylisé par X pour Y », « Réagir »),
  détail d'une soumission ; actions : Suivre (lime), like/compteur, signaler, partager.
- **Thoughts** : liste éditoriale + recherche, carte article (photo, titre superposé,
  date capitales, temps de lecture, auteur).

### P3 — Agenda & calendrier
- Feuille « Look programmé ! » : aperçu tenue + occasions en chips (Décontracté, Courses
  quotidiennes, Rencontre, Rendez-vous, Télétravail, Cinéma, Soirée maison/dehors, Travail),
  Rejeter / Sauvegarder.
- **Calendrier vue Mois** : interrupteur « Afficher tous les selfies », promo widget lavande,
  grille mensuelle avec miniatures, jour en lime, bouton « Partager ».
- **Feuilles jour** : en-tête noir daté ; variantes selfie vide (« Pas encore de selfie. »),
  sélection d'articles (catégories + recherche/filtres), tenue épinglée + « Créer une nouvelle tenue ».
- **Partage du mois** : carte « Mon novembre sur WHERING », choix de fond (5 ronds), partages.
- **Planifier un événement** : formulaire complet (nom*, journée, début/fin, type, lieu,
  humeur, notes, Sauvegarder désactivé).

### P4 — Création (bouton central + Style)
- Feuilles du « + » : **Créer** (Tenue/Lookbook/Liste de souhaits/Moodboard),
  **Planifier** (Tenue/Articles/Selfie tenue/Événement), **Télécharger** (Articles/Selfie tenue/
  Article de wishlist/Image du moodboard). *Réviser* et *Lire* : aucun écran capturé (voir questions).
- **Toile de tenue** : éditeur plein écran (annuler/rétablir, Sauvegarder, tiroir articles).

### P5 — Ajout d'articles & statistiques
- **Ajouter des articles** : onglets Galerie (tuile caméra cyan + « Autorisation de photothèque
  refusée »), Base de données (« Ajoutez vos basiques », boutons +, « Voir la liste complète »),
  Web (Google Images simulé + bouton « Capturer »).
- **Mes statistiques** : Aperçu (promo Unpacked noire, valeur du dressing, jauge orange 60 %,
  anneau 50 % 3/6 tenues portées, nouveaux articles 30) ; Déballé (éditions 2026, boutons « Vue »).

### Puis — Feature AI Stylist
Onboarding → Chat libre → Planifier → Vue live → crédits (voir `docs/maquettes-figma-analyse.md`),
en anglais, entrée dans Style à la place de Moodboard.

## Questions ouvertes avant P1

1. **Visuels factices** : blocs colorés + icônes de vêtements (recommandé, fidèle en mise en page),
   ou photos stock libres similaires (Unsplash/Picsum), ou assets fournis ?
2. **Profondeur d'interaction** : prototype cliquable (onglets, feuilles, menus, favoris qui
   basculent, recherche factice) ou écrans visuels quasi statiques ?
3. **Écrans jamais capturés** (*Réviser*, *Lire* au-delà de Thoughts, détail article, notifications,
   profil d'un autre utilisateur…) : on les laisse en placeholder « à définir », ou on les invente
   dans le style de l'app ?
4. **Ordre dans P1** : Garde-robe d'abord (écran le plus « fiche produit »), ou les 4 onglets
   en parallèle dans un premier passage rapide puis le détail ?
