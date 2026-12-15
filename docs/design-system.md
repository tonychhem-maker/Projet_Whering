# Whering — Design System (v1)

> **Source unique : l'application actuelle** (29 screenshots du dossier `Screenshot/`).
> Les valeurs ci-dessous ne viennent **pas** des maquettes Figma du « Styliste IA » :
> seules les couleurs ont été mesurées pixel par pixel dans les captures de l'app
> (marquées « mesuré »), le reste est décrit depuis les écrans réels.
> Fichiers réutilisables au codage : `design-system/tokens.json` et `design-system/tokens.css`
> (mêmes valeurs, garder les trois fichiers synchronisés).

## 0. Décisions produit enregistrées (à appliquer au codage)

1. Les fonctionnalités avancées (classement auto, essayage virtuel, valise, anti-doublons…)
   **n'ont pas d'écrans dédiés** : c'est un **chat IA**, elles correspondent à ce que l'IA
   sait faire en conversation.
2. **Point d'entrée** : dans l'onglet **Style** de l'app actuelle, la section **Moodboard est
   remplacée** par l'entrée vers le « Styliste IA » (les onglets Style deviennent
   Habillez-moi / Toile / AI Stylist).
3. **Crédits** *(modèle confirmé)* : 1 action = **1 crédit** · essai gratuit = **5 crédits** ·
   l'achat unique de la feature débloque celle-ci et donne **20 crédits/mois inclus** ·
   recharges possibles pour les gros utilisateurs. Les **deux** UI d'achat sont conservées
   (paywall d'activation + recharge).
4. **Vue live de référence** : la variante groupée avec les autres frames des maquettes
   (bulle IA noire + pilule de paramètres en haut à droite).
5. **Tous les textes de l'interface en anglais** (microcopy corrigée, plus de FR/EN mélangé).
6. **On garde tout le design de l'app actuelle** : serif éditorial, lavande, lime, noir,
   formes arrondies (voir §1).

## 1. Principes

- **Identité mode éditoriale** : grands titres en serif élégant, UI en sans-serif ronde.
- **Le lime est la couleur d'action** : bouton primaire, sélection, jour actif, toggle activé.
  Un seul élément lime « dominant » par écran quand c'est possible.
- **Le noir est le foyer** : bouton central « + », carte promo, feuilles de menu, chip sélectionné.
- **Le lavande habille les en-têtes** : fond de profil, de statistiques, cartes de partage.
- **Tout est arrondi** : cartes, champs, chips pilule, boutons ronds. Aucun angle vif.
- **Surfaces planes et claires** : fond gris très clair, cartes blanches, ombres à peine visibles.
- **Ludique mais ordonné** : stickers étoiles colorées réservés aux états vides et à l'onboarding ;
  le reste reste sobre.
- **Accents réservés** : orange = statistiques uniquement · cyan = action « ajouter à la garde-robe » ·
  rose = action texte « Add » des formulaires · bleu ciel = bandeaux d'information.

## 2. Couleurs

| Token | Valeur | Rôle | Source |
|---|---|---|---|
| `color.primary` (lime) | `#C7FF00` | CTA primaire, sélection, jour actif, toggle on, anneau catégorie active | mesuré (bouton « Programmer », jour 15, toggle) |
| `color.primary.pressed` | `#B5E800` | état pressé du lime (dérivé, à valider à l'usage) | dérivé |
| `color.ink` | `#242424` | texte principal, bouton central, chip sélectionné, fond carte promo/feuille | mesuré |
| `color.ink.soft` | `#37363B` | lignes des feuilles de menu sombres | mesuré |
| `color.lavender.light` | `#E6D7FF` | fond d'en-tête statistiques, fonds clairs | mesuré |
| `color.lavender.mid` | `#D3C7F2` | fonds lavande secondaires (promo widget) | mesuré |
| `color.lavender.strong` | `#CEB4FE` | fond d'en-tête profil/garde-robe | mesuré |
| `color.lavender.text` | `#A693DB` | titre des feuilles de menu sombres (texte lavande sur noir) | mesuré sur texte anti-aliasé (approx.) |
| `color.bg` | `#F6F6F6` | fond d'écran | mesuré |
| `color.bg.alt` | `#F5F5F5` | fonds de champs, zones en retrait | mesuré |
| `color.surface` | `#FFFFFF` | cartes, champs, feuilles blanches, barre de navigation | — |
| `color.surface.alt` | `#F1F1F1` | fond des boutons icônes circulaires, chips neutres | estimé visuel |
| `color.accent.orange` | `#FF7415` | statistiques : jauge, anneau, pastille compteur | mesuré |
| `color.accent.orange.soft` | `#FF7D37` | arc d'anneau statistique | mesuré |
| `color.accent.cyan` | `#01C3FF` | bouton « ajouter à la garde-robe », anneau de complétion d'avatar | mesuré |
| `color.accent.pink` | `#E177C9` | bouton texte « Add » des formulaires | mesuré |
| `color.info.bg` | `#B3E7FF` | bandeau d'information (météo/localisation) | mesuré |
| `color.text.secondary` | `#8A8A8E` | placeholder, icônes inactives, onglets inactifs | estimé visuel |
| `color.text.disabled` | `#B9B9BD` | texte désactivé | estimé visuel |
| `color.border` | `#E8E8E8` | séparateurs, bordure des chips outline clair | estimé visuel |
| `color.disabled.bg` | `#ECECEC` | bouton désactivé (ex. « Sauvegarder » sans nom d'événement) | estimé visuel |
| `color.heart.inactive` | `#DCDCDC` | cœur favori non activé sur les cartes articles | estimé visuel |
| `color.scrim` | `rgba(36,36,36,0.45)` | voile derrière les feuilles (fond estompé) | estimé visuel |

**Règle d'usage** : lime = action/sélection ; lavande = en-têtes et fonds éditoriaux ;
orange/cyan/rose/bleu = accents thématiques réservés (voir §1), jamais en concurrence avec le CTA.

## 3. Typographie

> **Polices confirmées** (décision produit) : **Recoleta** pour l'affichage (serif éditorial),
> **Manrope** pour l'UI (sans), **Space Mono** pour les accents/sous-titres techniques.
> Seuls les fichiers Recoleta sont fournis localement (`font/Recoleta/`, OTF, graisses
> Thin→Black + variantes Alt) — dossier **non versionné** (police sous licence).
> Manrope et Space Mono sont des Google Fonts : à importer au codage.
> Tailles en points (écran 402 pt).

| Token | Famille observée | Taille / interligne | Graisse | Usage observé |
|---|---|---|---|---|
| `font.display` | **Recoleta** Regular/Medium (SemiBold en réserve) | 36 / 1.15 | Regular (jamais gras) | titre d'écran « Style » |
| `font.display` | **Recoleta** Regular/Medium | 30 / 1.2 | Regular | salutation « Hé Tartar! », grands titres (« Tenues sélectionnées sans IA »), nom de profil (28) |
| `font.ui` | **Manrope** | 20 / 1.3 | Semibold | titres de section (« Tes looks » 18–20), titres d'états vides |
| `font.ui` | **Manrope** | 17 / 1.35 | Medium | en-têtes de feuille, lignes de menu, boutons |
| `font.ui` | **Manrope** | 16 / 1.45 | Regular/Medium | corps de texte, champs, cartes |
| `font.ui` | **Manrope** | 14 / 1.4 | Regular | texte secondaire sur cartes |
| `font.ui` | **Manrope** | 13 / 1.35 | Medium | légendes de catégories, sous-titres |
| `font.mono` | **Space Mono**, capitales, letter-spacing +12 % | 11–12 | Regular/Bold | micro-labels/sous-titres accents (dates « 23 SEPTEMBER 2026 »), compteurs |
| `font.mono` | **Space Mono** | 14–16 | Regular | jours du calendrier, textes d'état vide (« Pas encore de selfie. » → « No selfie yet. ») |
| `font.ui` | **Manrope** | 28–32 | Bold | chiffres statistiques (« 60 % », « 50 % ») |

## 4. Espacement, rayons, élévations

- **Base** : 4 pt. Échelle : 4 · 8 · 12 · 16 · 20 · 24 · 32.
- **Marge d'écran** : 20 pt. **Gutter grille** : 12 pt. **Padding carte** : 16–20 pt.
- **Rayons** : champ/bouton `12` · carte article `18` · carte large `24` · feuille (coins hauts) `24` ·
  chip/pilule `999` · cercle `50 %`.
- **Cartes** : fond blanc sur fond `bg`, ombre très légère `0 2px 10px rgba(36,36,36,.05)`.
- **Feuille modale** : ombre haute `0 -6px 24px rgba(36,36,36,.12)` + voile `scrim`.
- **FAB « + »** : halo extérieur gris translucide (`0 0 0 10px rgba(36,36,36,.08)`).
- **Cibles tactiles** : 44 pt minimum (boutons icônes 48–56 observés).

## 5. Iconographie

- Icônes **ligne fine** (~1,5 pt), coins arrondis, grille 24 pt.
- Navigation basse : **remplies en noir quand actives**, grises (`text.secondary`) sinon, label 11–12 pt sous l'icône active uniquement.
- Actions en tête d'écran : outline noir sur fond transparent ou pastille `surface.alt`.
- **Stickers décoratifs** : étoiles à 4 branches multicolores (cyan, orange, rose, lavande —
  valeurs estimées : `#38BDF8`, `#FF8A3D`, `#F05CA8`, `#C4B5FD`), réservés états vides/onboarding.

## 6. Composants (inventaire fidèle à l'app, états, tokens)

Base de tout le reste. Tous les libellés ci-dessous sont **en anglais** (décision n°5).

1. **BottomNavigation** — barre blanche, 5 entrées (globe/Communauté, calendrier/Agenda,
   **+ central noir surélevé 64 pt** avec encoche courbe dans la barre, éclat/Style, armoire/Garde-robe).
   Actif : icône+label noirs ; inactif : gris, sans label. Le « + » bascule en « ✕ » quand un menu est ouvert.
2. **PrimaryButton** — lime, rayon 12, hauteur 48–52, texte encre Semibold 16.
   Désactivé : fond `disabled.bg`, texte `text.disabled`. Ex. observé : « Save », « Schedule », « Follow ».
3. **Chip** — pilule hauteur 36–40. Variantes : *sélectionné* (fond encre, texte blanc — « Tout ») ;
   *outline* (fond blanc, bordure encre 1,5 — « Favorites », « Lookbooks ») ;
   *neutral* (fond `surface.alt`, texte encre — occasions) ; *add* (pastille noire « + » collée — occasions).
4. **IconButtonCircle** — 48 pt, fond `surface.alt`, icône encre. Variantes accentuées observées
   dans la Communauté (icône cyan/violette/lime/orange sur pastille claire) : à réserver aux 5 actions du « + ».
5. **IconButtonSquare** — 56 pt, fond blanc, rayon 14, ombre carte. Trio observé près de la recherche :
   cœur (favoris), œil barré (masqués), curseurs (filtres).
6. **SearchField** — blanc, rayon 12–14, loupe `text.secondary`, placeholder « Search » gris, icônes d'action à droite.
7. **CategoryCircle** — 64 pt, photo sur fond blanc ; **sélectionné : anneau lime 2 pt + label Semibold** ;
   label 13 pt centré sous le cercle.
8. **ItemCard** — grille 2 colonnes, fond blanc rayon 18, visuel détouré centré (contain) ;
   cœur haut-droite (`heart.inactive` → rempli si favori) ; œil barré haut-gauche si masqué.
9. **FABAdd** — cercle noir 64 pt, « + » blanc, halo gris (liste d'envies, bas-droite).
10. **MenuSheet (sombre)** — feuille bas d'écran : en-tête encre, titre centré lavande Semibold 17,
    lignes `#37363B` texte blanc 17 centrées hauteur ~56, séparateurs encre. (Créer/Planifier/Télécharger.)
11. **BottomSheet (blanche)** — coins hauts rayon 24, fond blanc ; variante *DaySheet* :
    **en-tête noir** (✕ + date centrée blanche), corps blanc (recherche + filtres + grille, ou état vide mono centré).
12. **TabsUnderline** — texte 16–17, inactif `text.secondary`, actif encre Semibold + soulignement encre 2 pt.
    Conteneur défilant : **nouvelle règle** — ne jamais tronquer un libellé (l'app actuelle coupe « Habillez-m… »).
13. **ToggleSwitch** — 56×32, activé lime/knob blanc à droite, désactivé `#DCDCDC`/knob blanc à gauche.
14. **TextField (formulaire)** — fond `bg.alt`/blanc rayon 14, padding 18–20, placeholder gris 16 ;
    lignes d'action avec bouton texte rose « Add » ; bouton d'enregistrement désactivé tant que le champ requis est vide.
15. **Slider (statistiques)** — piste `#E3E3E3` h 4 rayon plein, remplissage+pastille orange, bornes 0 %/100 % grises, valeur Semibold encre.
16. **DonutChart** — piste `#DEDEDE`, arc orange, % central Bold encre, légende mono/gris dessous.
17. **InfoBanner** — fond `info.bg`, rayon 16, padding 14, icône « i » (pastille noire texte blanc) + texte encre 15.
18. **PromoCard** — fond encre rayon 18 padding 18, bouton lime, ✕ haut-droite ; variante tuile lavande + camembert (Unpacked).
    **C'est ce patron qui servira à la carte d'entrée « AI Stylist » dans l'onglet Style**,
    à la place de l'onglet Moodboard (décision n°2).
19. **EmptyState** — collage visuel centré, stickers étoiles, titre sans Semibold 20 centré,
    corps 15 encre atténué centré (2–3 lignes), aucun bouton sauf FAB éventuel.
20. **CalendarDayCell** — blanc rayon 12, numéro mono 14 en haut, miniature en bas ;
    **sélectionné : fond lime + numéro Semibold** (vue semaine : carré lime ; vue mois : cellule pleine hauteur).
21. **AvatarBadge** — avatar circulaire, anneau de progression cyan, pastille blanche « % » en bas (ombre douce).
22. **CreditBadge** — pilule claire avec éclair + nombre (observé : ⚡ dans l'Agenda).
    Patron réutilisé pour afficher les **crédits IA** du Styliste IA (1 action = 1 crédit).
23. **SectionHeaderRow** — titre sans Semibold 18 à gauche (« Thoughts »), action « See all »
    + pastille outline flèche à droite.
24. **FollowButton** — petit PrimaryButton pilule (« Follow »), hauteur ~36.
25. **StickerSparkle** — étoile à 4 branches décorative (voir §5).

### Composants à définir au codage (à partir de ces tokens, pas des maquettes)
Bulles de chat (utilisateur : blanc/bordure douce ; IA : encre/texte blanc), barre de saisie
pilule avec boutons micro/vocal, barre vocale de la Vue live (translucide lime + waveform),
pilule de contrôles Vue live (noire, 3 icônes), squelette « thinking », états permission
micro/caméra/photos (avec bouton de réparation, absent de l'app actuelle sur l'état « refusée »).

## 7. Règles d'usage

- Un seul CTA lime primaire par écran ; le lime ne sert jamais de fond de carte (hors sélections ponctuelles : jour, toggle, anneau).
- Lavande pour les en-têtes/bandeaux éditoriaux, jamais pour les boutons.
- Orange/cyan/rose/bleu : accents thématiques uniques (§1), pas de couleur décorative générique.
- Textes UI **en anglais uniquement** pour la nouvelle feature ; ton tutoiement ludique côté app
  (« Unpacked is back », « Let's unpack ») — adapter en « you » conversationnel, phrases courtes.
- Vocabulaire produit à unifier (constat de l'analyse) : *Item* (pas Article), *Outfit* (pas Look/Tenure),
  *Wardrobe*, *Wishlist*, *Moodboard*, *Lookbook*, *Selfie* — une seule forme par concept.

## 8. Points ouverts (non bloquants pour le design system)

- Recoleta standard vs **Alt** : les fichiers Alt sont fournis ; garder la standard par défaut
  (conforme aux captures), réserver l'Alt aux accroches éditoriales ponctuelles si la charte le prévoit.
- Mode sombre : inexistant dans les captures — hors périmètre v1 sauf demande explicite.
- Animations/transitions : non observables sur captures statiques — à définir au codage (feuilles : slide-up 250–300 ms).
