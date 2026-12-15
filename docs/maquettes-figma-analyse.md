# Whering — Analyse des maquettes Figma (fonctionnalité IA « Styliste IA »)

> Source : fichier Figma « Sans titre » (1 page, section « maquette Whering », frames 402×874).
> Inspectées visuellement une par une : 10 écrans dans la section + 1 élément parasite
> (frame 24×24) + 4 variantes « Vue live » hors section.
> **Aucun design system n'existe encore dans le fichier** (pas de page composants/variables) :
> chaque frame utilise ses styles en dur. C'est l'étape suivante.

## 1. La fonctionnalité (brief)

Une IA intégrée qui centralise 4 piliers :

1. **Numériser / organiser** le dressing sans effort : classement automatique
   (catégorie, couleur, saison, motif), nettoyage visuel des photos (rendu fiche produit),
   détection multiple (série de clichés, selfie miroir), import boutiques en ligne + e-mails de commande.
2. **Styliste personnel** : tenues quotidiennes/hebdomadaires selon météo + agenda,
   compléter un look autour d'une pièce imposée, questions de style en langage naturel,
   affinement morphologie / colorimétrie / habitudes de port.
3. **Aide à l'achat** : essayage virtuel (photo ou avatar), rapport d'aide à la décision
   (comparaison au dressing existant, anti-doublons, compatibilité), extension Chrome
   pour enregistrer/tester des articles pendant la navigation.
4. **Suivi quotidien** : calendrier de tenues, assistant valise adapté à la météo de destination,
   statistiques détaillées, **mode Vue live** conversationnel (montrer ses pièces, conseils en direct).

Le tout sur un modèle à **crédits IA** (essai gratuit, recharges 10/50/100).

## 2. Écrans des maquettes (dans l'ordre du parcours)

| # | Écran | Contenu observé |
|---|---|---|
| 1 | Onboarding 1 (lavande) | ✕ / « Sauter l'intro » ; collage photos mode ; « Introduit votre styliste IA » ; lorem ipsum ; bouton lime « Voir les fonctionnalités » ; indicateurs 2 points |
| 2 | Onboarding 2 (lavande) | ✕ / « Sauter l'intro » ; collage personnes ; « Organisez, planifier, créé, explorer » ; lorem ipsum ; bouton lime « Essai gratuit » |
| 3 | Styliste IA — Chat libre (accueil) | En-tête ✕ « Styliste IA » ⋮ ; onglets **Chat libre / Planifier / Vue live** ; collage ; « Découvrez votre Styliste IA » ; dégradé lime en bas ; champ « ⊕ On stylise quoi… » + micro + bouton vocal noir |
| 4 | Styliste IA — Vue live (version section) | Onglets (Vue live actif) ; photo plein écran (pull sur lit) ; pilule noire haut-droite (›, caméra, haut-parleur) ; bulle blanche « Je met quoi avec ca ? » ; bulle noire « Avec ton jeans bleu » ; barre vocale translucide lime (icône caméra + waveform) |
| 5 | Styliste IA — Planifier | Calendrier mensuel Lun.–Dim., jour 1 surligné lime ; bulle noire « J'ai ajouter l'outfit créé pour vendredi 1 » ; vignette de la tenue créée ; champ de saisie en bas |
| 6 | Modale « Rechargez vos crédits IA » | Sur le calendrier estompé ; ✕ ; radios 10 / 50 (sélectionné, fond lime pâle) / 100 crédits IA ; bouton lime « Continuer avec 50 crédits » ; « Plus tard » |
| 7 | Chat — demande avec pièce | Bulle utilisateur « créé moi un outfit avec cette pièce » ; photo de la pièce ; confirmation IA « J'ai ajouter l'outfit… » ; clavier ouvert |
| 8 | Chat — réponse IA | « Peut tu importer mes habits depuis ma gallerie ? » → bulle noire « Oui bien sur » ; « Thinking » ; paragraphe **lorem ipsum** ; « Voir tout ↗ » ; rangée de 3 photos de t-shirts ; champ de saisie |
| 9 | Crédit et Achats (paywall, lavande) | ✕ « Crédit et Achats » ⋮ ; « Acheter la en une fois seulement » ; collage + carte tenue ; 3 bénéfices avec coches lime ; « Continuer avec 50 crédits » |
| 10 | « Choisis tes crédits » (feuille) | Sur le paywall estompé ; « Profite de tout nos fonctionnalités avec les crédits IA » ; cartes 10 crédits 2,99 € / **50 crédits 6,99 €** (sélectionnée, lavande) / 100 crédits 11,99 € ; « Continuer avec 50 crédits » |
| — | Hors section : 4 variantes Vue live | Même écran, itérations : bulles toutes noires, pilules de contrôle différentes (« < » seul, puis › + icône + haut-parleur barré) ; onglet 1 nommé « Créer un outfit » au lieu de « Chat libre » |
| — | Frame 24×24 dans la section | Élément parasite (icône orpheline), pas un écran |

## 3. Couverture du brief par les maquettes

| Pilier du brief | Couvert ? | Détail |
|---|---|---|
| Classement automatique (catégorie/couleur/saison/motif) | ❌ | Aucun écran ; une seule bulle de chat « importer mes habits depuis ma gallerie ? » |
| Nettoyage visuel des photos | ❌ | Aucun écran avant/après |
| Détection multiple (série, selfie miroir) | ❌ | Aucun écran |
| Import boutique / e-mail de commande | ❌ | Aucun écran |
| Tenues jour/semaine selon météo + agenda | ⚠️ partiel | Planifier = calendrier seul, sans météo ni événements ; confirmation « outfit créé pour vendredi 1 » |
| Compléter un look autour d'une pièce | ✅ | Chat « créé moi un outfit avec cette pièce » + photo |
| Questions de style en langage naturel | ✅ | Chat libre, réponse IA avec produits |
| Morphologie / colorimétrie / habitudes | ❌ | Aucun écran de profil ou de réglage |
| Essayage virtuel (photo/avatar) | ❌ | Aucun écran, aucun avatar |
| Rapport anti-doublons / compatibilité | ❌ | Aucun écran |
| Extension Chrome | ❌ | Aucun écran (contexte desktop/web, hors frames iPhone) |
| Calendrier de tenues | ✅ | Onglet Planifier |
| Assistant valise (météo destination) | ❌ | Aucun écran |
| Statistiques détaillées | ❌ | Pas dans ces maquettes (existent dans l'app actuelle) |
| Vue live conversationnelle | ✅ | L'écran le plus abouti (5 variantes) |
| Crédits / monétisation | ✅ | Modale recharge + paywall + tarifs (3 écrans) |

## 4. Design observé dans les maquettes

- **Palette héritée de l'app actuelle** : lavande (onboarding, paywall, carte 50 crédits),
  lime chartreuse (CTA, jour sélectionné, coches, dégradés), noir (pilules Vue live, bulle IA),
  blanc. Dégradés lavande→blanc et blanc→lime.
- **Typographie** : sans-serif partout (titres onboarding/paywall compris) — plus de serif
  éditorial façon app actuelle ; à trancher dans le design system.
- **Composants récurrents déjà identifiables** : en-tête ✕ / titre / ⋮, onglets soulignés,
  champ de saisie pilule (⊕, micro, bouton vocal noir), bulles de chat (blanche bordée pour
  l'utilisateur en chat libre, noire pour l'IA ; inversée en Vue live), boutons lime plein arrondi,
  radios/cartes de sélection crédits, feuilles modales blanches arrondies.
- **Voix très présente** (icône micro, waveform Vue live) : l'interaction vocale est au centre.
- Frames 402×874 (iPhone 16/17 Pro), sans barre de statut ni indicateur d'accueil dessinés.

## 5. Écarts et points à trancher avant de coder

1. **Périmètre V1** : coder uniquement les 10 écrans présents, ou aussi les piliers du brief
   sans maquettes (classement auto, essayage, valise, extension Chrome…) ?
2. **Point d'entrée** : aucun écran ne montre d'où l'on arrive au « Styliste IA »
   (onglet Style actuel ? bouton flottant ? nouveauté dans la barre de navigation ?).
3. **Nom de l'onglet 1** : « Chat libre » (section) vs « Créer un outfit » (variantes Vue live).
4. **Crédits** : coût par action inconnu, montant de « l'essai gratuit » inconnu,
   **deux** UI d'achat différentes (liste radio vs cartes tarifaires) — à unifier ?
   Titre paywall « Acheter la en une fois seulement » : achat unique vs abonnement ?
5. **Vue live** : 5 variantes — laquelle est la référence ? Bulle utilisateur blanche ou noire ?
   Pilule de contrôle : « < » seul ou › + caméra + muet ? Barre vocale avec ou sans accès caméra ?
6. **Microcopy** : fautes à corriger partout (« Je met », « J'ai ajouter », « Peut tu »,
   « Oui bien sur », « ma gallerie », « créé moi », « Introduit votre styliste IA »,
   « fait le en un prompte », « t'est choix inérativement », « Profite de tout nos fonctionnalités »,
   « Thinking » en anglais, lorem ipsum de la réponse IA, « 6,99€ » sans espace vs « 2,99 € »).
   Je propose de tout corriger en gardant le sens — validation demandée.
7. **États manquants** : écoute/permission micro, « l'IA réfléchit » au-delà de « Thinking »,
   crédits insuffisants (déclencheur de la modale), erreur réseau, permission caméra/photo refusée,
   squelettes de chargement des réponses.
8. **Planifier** : le jour 1 lime = aujourd'hui ou jour cible ? Pas de météo ni d'agenda personnel
   affichés alors que le brief les met au cœur de la génération.
9. **Prototypage** : les liens entre frames n'ont pas été vérifiés (lecture seule) —
   l'ordre ci-dessus est déduit de la disposition et du contenu.
10. **Propreté du fichier** : renommer « Sans titre » (ex. « Whering — Styliste IA »),
    supprimer le Frame 24×24 et les doublons Vue live après arbitrage, créer la page
    Design System avant de coder.

## 6. Verdict

**Oui, tout est lisible et cohérent de mon côté pour démarrer** — le parcours onboarding →
chat → planifier → vue live → crédits est clair, et les tokens (lavande/lime/noir) raccordent
avec l'app actuelle analysée avant. Les questions du §5 décident du périmètre et des arbitrages ;
aucune ne bloque la création du design system, mais les n°1–4 doivent être tranchées avant le code.
