# Whering — Analyse de l'application actuelle

> Source : 29 screenshots du dossier local `Screenshot/` (captures prises entre 11:26 et 11:32,
> compte test « Tartar » @zaiiira78). Les screenshots ne sont **pas** versionnés (dépôt public,
> captures d'un compte personnel) — voir `.gitignore`.
> Objectif : comprendre l'app existante et son parcours avant de créer le nouveau design system
> et de travailler les maquettes Figma. Ce document décrit l'**existant**, pas la cible.

## 1. Structure générale

Barre de navigation basse, 5 entrées + bouton central d'action :

| Entrée | Icône | Rôle observé |
|---|---|---|
| **Communauté** | globe | Feed social : tenues/articles d'autres utilisateurs, suggestions, éditorial « Thoughts » |
| **Agenda** | calendrier | Semaine en cours, looks du jour, programmation de tenues, suggestions météo |
| **+** (central, noir, surélevé) | plus / croix | Menu d'actions global : Télécharger / Créer / Planifier / Réviser / Lire |
| **Style** | éclat (✦) | Création de tenues : Habillez-moi, Toile, Moodboard |
| **Garde-robe** | armoire | Profil + bibliothèque d'articles (30 articles, 6 looks, 0 selfie, 1 lookbook) |

Le « + » ouvre des menus contextuels (feuille noire, titre violet/lavande) :

- **Créer** → Tenue, Lookbook, Liste de souhaits, Moodboard
- **Planifier** → Tenue, Articles, Selfie tenue, Événement
- **Télécharger** → Articles, Selfie tenue, Article de wishlist, Image du moodboard
- **Réviser** → non capturé
- **Lire** → non capturé directement (probablement « Thoughts », l'éditorial)

## 2. Parcours utilisateur reconstruit (ordre des captures, 11:26 → 11:32)

1. **Communauté (accueil)** — « Hé Tartar ! », avatar avec anneau 65 %, cloche, loupe.
   Filtres en chips défilantes : *For You*, *Outfit Selfies*, *Style Submissions: All*,
   *Outfits*, *Moodboard Images*, *Items: All*. Cartes promotionnelles (« Ta Garde-Robe,
   Déballée » → bouton « Déballons ») et section éditoriale « Thoughts » en défilement horizontal.
2. **Ajout d'articles — Galerie** — 3 sources possibles : Galerie / Base de données / Web.
   Ici : « Autorisation de photothèque refusée » (état d'erreur sans action de réparation visible).
3. **Style → Toile de tenue** — canvas vide pour composer une tenue, boutons annuler/rétablir,
   « Sauvegarder », tiroir « Ajouter des articles » en bas.
4. **Calendrier (vue Mois)** — bascule « Afficher tous les selfies », promo widget
   (« Les matins viennent de devenir plus simples »), grille du mois avec miniatures des jours
   remplis, jour courant surligné, bouton « Partager ».
5. **Calendrier → jour** — feuille détaillée par jour :
   - jour vide : « Ajoute un selfie » (« Pas encore de selfie. ») ;
   - jour avec articles : sélection d'articles (recherche, favoris, masqués, filtres) ;
   - jour avec tenue : tenue épinglée (« hi »), « Créer une nouvelle tenue ».
6. **Partage du mois** — carte récap « Mon novembre sur WHERING @zaiiira78 », choix de fond
   (blanc/noir/lime/lavande/transparent), partage WhatsApp / Stories / X / téléchargement.
7. **Planifier un événement** — formulaire : nom*, journée entière, début/fin (date + heure),
   type d'événement, emplacement, humeur, notes ; « Sauvegarder » désactivé tant que le nom est vide.
8. **Ajout d'articles — Base de données** — « Ajoutez vos basiques » (ajout rapide Hauts/Bas/
   Chaussures/Vêtements…), bouton « + » sur les articles, « Voir la liste complète », recherche.
9. **Ajout d'articles — Web** — navigateur intégré affichant Google Images, bouton « Capturer »
   (cadre pointillé autour d'un vêtement) pour importer une image du web.
10. **Mes statistiques — Aperçu** — promo « Unpacked est de retour », valeur du dressing (€0),
    utilisation du dressing (curseur orange 60 %), tenues portées (anneau 50 %, 3/6),
    nouveaux articles (30).
11. **Mes statistiques — Déballé** — éditions 2026 (trimestrielle OCT.–DÉC., annuelle JANV.–DÉC.),
    boutons « Vue ».
12. **Communauté — Thoughts (Lire)** — liste d'articles éditoriaux avec recherche ;
    article London Fashion Week (23 septembre 2026, « 1 MIN », auteur Cameron Hendry).
13. **Communauté — Style Submissions** — tenues proposées par d'autres utilisateurs
    (« Stylisé par Srchinito pour Stoleherksubiii »), bouton « Réagir », suivi (« Suivre »).
    Détail d'une soumission en pleine page (croix pour fermer, « Réagir »).
14. **Communauté — Outfits** — 5 actions en icônes colorées sous l'en-tête
    (Télécharger/Créer/Planifier/Réviser/Lire), tenue complète d'un utilisateur
    (hoodie + t-shirt + bas cargo + sneakers), likes (12), ajout à sa garde-robe.
15. **Communauté — Items** — article téléchargé par un utilisateur (t-shirt « FOX HOUND »),
    bouton d'ajout à la garde-robe (cercle cyan), like (23), signalement, partage.
16. **Agenda — suggestions** — « Tenues sélectionnées sans IA » (badge **Bêta**) :
    looks créés par une logique de style adaptée à la météo ; « Voir de nouveaux looks » / « Non merci ».
    Bandeau bleu « Définis ta localisation pour des looks météo-ready ».
17. **Agenda — Tes looks** — semaine L–D (14–20, jour 15 en lime), emplacement, icône calendrier,
    compteur « ⚡ 0 » ; cartes de looks (Favoris / Lookbooks / Le plus pop…) avec modifier,
    dupliquer, favori, « Programmer ».
18. **Agenda — Look programmé !** — confirmation avec aperçu de la tenue et choix d'occasion en
    chips (Décontracté, Courses quotidiennes, Rencontre, Rendez-vous, Télétravail, Cinéma,
    Soirée maison, Soirée dehors, Travail) ; « Rejeter » / « Sauvegarder ».
19. **Menus « + »** — Créer / Planifier / Télécharger détaillés au §1 (capturés sur le fond du feed).
20. **Style — Habillez-moi** — canvas libre : articles épinglés en vrac (top, robe, bottines…),
    bouton filtres, « Sauvegarder », barre d'outils (dispositions grille/liste) et bouton dé
    (tenue aléatoire).
21. **Style — Toile** — même canvas vide que l'étape 3, depuis l'onglet Style.
22. **Style — Moodboard** — état vide illustré : « Toute votre inspiration en un seul endroit »,
    collage d'inspiration (étiquettes « CELEB INSPO », « LISBON GIRLS TRIP »).
23. **Garde-robe (profil)** — en-tête lavande, avatar (anneau 65 %), @zaiiira78,
    compteurs Articles/Looks/Selfies/Lookbook soulignés ; icônes liste d'envies, lookbooks,
    statistiques. Catégories en pastilles circulaires (Tout sélectionné = anneau lime,
    Accessoires, Sacs, Bas, Chaussures…). Recherche + favoris + masqués + filtres.
    Grille 2 colonnes d'articles détourés (cœur favori, œil barré = masqué/privé).
24. **Liste d'envies** — état vide illustré : « Vos onglets d'achats en un seul endroit »
    (photos ou liens web, partageables), bouton « + » flottant en bas à droite.

## 3. Écrans / concepts clés

- **Article** : photo détourée (galerie, base de données « basiques », capture web, wishlist),
  catégorie, favori, visibilité (masqué), prix (valeur du dressing).
- **Tenue / Look / Outfit** : assemblage d'articles sur un canvas (Habillez-moi = pose libre,
  Toile = composition), sauvegardable, programmable dans l'Agenda, publiable en communauté.
- **Moodboard** : tableau d'inspiration (images épinglées, hors garde-robe).
- **Lookbook** : collection de looks (1 sur ce compte).
- **Selfie tenue** : photo de la tenue portée, rattachée à un jour du calendrier.
- **Événement** : entrée d'agenda avec date/heure, lieu, humeur, notes.
- **Style Submissions** : un utilisateur stylise un autre utilisateur (« Réagir »).
- **Unpacked / Déballé** : bilan statistique saisonnier/annuel de la garde-robe.
- **Thoughts** : contenu éditorial (mode, street style).
- **Crédits ⚡** : compteur visible dans l'Agenda (0/1) — fonction exacte non montrée.

## 4. Design actuel observé (base factuelle pour le futur design system)

### Couleurs
- Fonds : gris clair quasi blanc ; surfaces/cartes blanches ; noir pour le bouton central,
  les feuilles de menu et les cartes promo.
- **Lime chartreuse** (`#C8FA00`-ish) : couleur d'action principale — « Sauvegarder »,
  « Programmer », « Suivre », jour sélectionné, interrupteur activé.
- **Lavande** (`#E3D7FF`-ish) : en-têtes (profil, statistiques), carte de partage, promo widget.
- Accents ponctuels concurrents : orange (statistiques, jauges), cyan/bleu électrique
  (onglets d'ajout d'articles, bouton d'ajout à la garde-robe), bleu ciel (bandeau météo),
  rose/magenta (bouton « Ajouter » du formulaire événement), stickers multicolores des états vides.

### Typographie
- Titres élégants en **serif** (« Style », « Hé Tartar ! », « Tartar », « Tenues sélectionnées
  sans IA », « Les matins viennent de devenir plus simples ») — registre mode éditorial.
- UI courante en **sans-serif** ; dates en capitales espacées ; quelques textes en police
  « machine à écrire » (état vide selfie, jours du calendrier).

### Formes & composants
- Cartes très arrondies, chips/pastilles plein arrondi, boutons ronds à fond gris clair,
  bouton central « + » noir surélevé avec encoche dans la barre de navigation.
- Icônes ligne fines (outline), navigation active en noir, inactive en gris.
- États vides soignés : collages photos détourées + étincelles colorées + microcopy tutoiement
  (« Vos onglets d'achats en un seul endroit », « Toute votre inspiration… »).
- Ton de voix : français tutoyant, ludique (« Déballons », « Jette un œil », « météo-ready »),
  mais vocabulaire produit encore bilingue (Items / Outfits / Style Submissions / For You / Thoughts).

## 5. Frictions et questions ouvertes (à valider — hypothèses, pas des certitudes)

1. **Bouton central surchargé** : 5 verbes (Télécharger/Créer/Planifier/Réviser/Lire) × sous-menus ;
   « Réviser » et « Lire » n'ont pas d'écran capturé.
2. **Onglets tronqués** côté Style (« Habillez-m… », « Moodboa… ») : lisibilité discutable.
3. **Import web via Google Images intégré** : rupture de parcours, dépendance externe,
   qualité/licéité des images importées.
4. **Permission photo refusée** : impasse texte seul, sans CTA « Ouvrir les réglages / Réessayer ».
5. **Vocabulaire fluctuant** : Tenue/Look/Outfit, Articles/Items, Déballé/Unpacked, Selfie(s) —
   à unifier dans le nouveau design system.
6. **Calendrier vs Agenda** : deux vues semaine/mois qui se recouvrent — articulation exacte à clarifier.
7. **Concepts non expliqués à l'écran** : anneau 65 % du profil, crédits ⚡, œil barré (masqué),
   badge « Bêta / sans IA », valeur du dressing à €0 malgré 30 articles.
8. **Photos d'articles inégales** : certains articles sont mal recadrés/détourés dans la grille.
9. **Accents couleur multiples** (lime, orange, cyan, rose, lavande, bleu ciel) : hiérarchie
   d'action parfois ambiguë — le lime domine mais n'est pas exclusif.

## 6. Ce que les 29 screenshots ne montrent pas

Onboarding / inscription / connexion, détail d'un article (édition, prix, catégorie),
écran « Réviser », détail d'un article Thoughts, notifications, recherche communauté,
profil d'un autre utilisateur, détail d'un lookbook, flux de création d'un moodboard,
écran « filtres », résultat du dé aléatoire, paramètres, partage d'une tenue.

→ À compléter avec les maquettes Figma (nouvelle proposition) et/ou de nouvelles captures ciblées.
