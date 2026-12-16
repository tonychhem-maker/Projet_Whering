# Contexte complet du projet — Whering × AI Stylist (prototype)

> Document de référence généré pour reprendre le projet à froid : objectif, état actuel, architecture, fonctionnalités, IA, navigation, déploiement, contraintes et limites connues.
>
> Dernière mise à jour : décembre 2026 — commit de référence `fb5ed87`.

---

## 1. Vue d'ensemble

Le projet est un **prototype Expo / React Native (web en priorité)** qui recrée l'application **Whering** (garde-robe virtuelle, agenda/planification, style, communauté, wishlist, statistiques, calendrier) et y ajoute une fonctionnalité centrale : **AI Stylist**, un assistant IA conversationnel qui **agit réellement sur les données de l'app** via du tool calling.

- **URL de production** : https://projet-whering.vercel.app
- **Preview locale** : http://localhost:8081/ (lancée avec `npx expo start --web --port 8081`)
- **Dépôt GitHub** : https://github.com/tonychhem-maker/Projet_Whering (branche `main`)
- **Projet Vercel** : `tonychhem-makers-projects/projet-whering` (connecté au dépôt GitHub)
- **Langue de l'app** : tout est en **anglais** (UI, données de démo, catégories, outils IA, messages d'erreur, libellés d'accessibilité). Les documents internes `docs/` peuvent rester en français.
- **Design** : tokens dans `src/theme/tokens.ts` ; polices **Recoleta** (titres, fichiers locaux `font/Recoleta/*.otf`), **Manrope** (UI), **Space Mono** (accents) ; palette lime `#C7FF00` / lavender / ink `#242424` / surfaces claires.

Le prototype est **local-first** : l'état vit dans un store central et persiste dans `AsyncStorage` sous la clé `whering.appState.v1` (versionné, `STORE_VERSION = 3`). Toute modification (UI ou outil IA) passe par ce store et met l'interface à jour en direct.

---

## 2. Stack technique

- **Expo SDK 58** (`~58.1.3`), **React Native 0.88.2**, **React 19.3**, **TypeScript strict**.
- **Expo Web** + `react-native-web`, affiché dans un cadre iPhone maison (`WebPhoneFrame`).
- `expo-linear-gradient` (glow jaune, dégradés onboarding), `expo-video` (Live View), `expo-image-picker` (galerie/caméra native), `@react-native-async-storage/async-storage`, `expo-constants`, `expo-font`, `@expo-vector-icons`.
- **IA** : endpoint OpenAI-compatible (`chat/completions`) avec function calling déterministe.
  - Défaut : `https://api.oriyaka.com/v1/chat/completions`, modèle `openai/gpt-4o-mini`, configurable via `.env` (`AI_ENDPOINT`, `AI_MODEL`) et `extra.ai`.
  - Analyse photo : endpoint vision du même fournisseur (`analyzeClothingImage`).
- **Météo** : Open-Meteo (géocodage + prévisions quotidiennes), sans clé API (`src/utils/weather.ts`).
- **Déploiement** : Vercel (build statique Expo + 2 fonctions serverless proxy).

### Scripts

```bash
npm install
npx expo start --web            # preview web
npx expo start --web --port 8081 --clear
npx tsc --noEmit                # vérification types
npx vercel --prod               # redéploiement production
```

---

## 3. Arborescence

```
App.tsx                         Shell app, navigation overlays, action sheets, fonts, hydratation
index.ts                        Entrée Expo
app.config.js                   Expose extra.ai (lit .env local uniquement pour la clé client)
app.json                        Config Expo (nom, icônes, plugins)
vercel.json                     Build Expo export + output dist + rewrite SPA hors /api
.vercelignore                   Exclut .env, captures, maquettes, node_modules, etc. de l'upload Vercel
api/chat.js                     Proxy serverless chat (garde API_KEY côté serveur, force le modèle)
api/vision.js                   Proxy serverless vision (idem)
README.md                       README anglais du projet
docs/outils-ia.md               Documentation interne des outils IA
docs/analyse-app-actuelle.md    Analyse de l'app de référence
docs/design-system.md           Design system
docs/maquettes-figma-analyse.md Analyse des maquettes IA
docs/plan-recreation-app.md     Plan de recréation initial
PROJECT_CONTEXT.md              Ce document

src/
  ai/
    client.ts                   Appels API (chat + vision), routing local/proxy, normalisation réponses
    orchestrator.ts             Prompts système (SYSTEM_PROMPT, PLAN_SCOPE_PROMPT), boucle agent, mode Plan, tools restreints
    toolDefinitions.ts          40 définitions d'outils JSON Schema
    toolExecutor.ts             Validation + exécution des outils sur le store, pont de debug
    resultCards.ts              Dérivation déterministe des cartes visuelles à partir des tool events
    types.ts                    Types ChatMessage, ToolCall, StoredToolEvent, ChatAttachment, AiUiMessage
  components/
    AvatarBadge.tsx             Avatar + anneau de progression
    BottomNav.tsx               Barre de navigation basse (Community, Agenda, Style, Wardrobe, + central)
    PhotoVisual.tsx             Rendu des images bundlées (clés) ou uploadées (customImageUri)
    ScreenTransition.tsx        Transitions d'écran/overlays, AnimatedMount, useSheetAnimation
    SlidingTabs.tsx             Onglets animés avec soulignement glissant
    WardrobeItemSheet.tsx       Fiche article éditable (métadonnées + "I wore it today")
    WebPhoneFrame.tsx           Cadre iPhone pour la preview web
  data/
    fakeData.ts                 Données de démo anglaises : 13 articles, Thoughts, occasions
  screens/
    AddArticlesScreen.tsx       Ajout d'articles (onglets Gallery/Database/Web — en partie mock)
    AgendaScreen.tsx            Agenda : semaine, météo réelle, looks, planification par occasion
    CalendarScreen.tsx          Calendrier mensuel + aperçu + partage + widget promo
    CommunityScreen.tsx         Home Communauté + carrousel + feed + Thoughts + submissions
    DaySheet.tsx                Feuille jour : selfie, événements, sélection d'articles
    EventFormScreen.tsx         Formulaire d'événement
    LookbookCreateScreen.tsx    Formulaire de création de lookbook (minimal)
    PackingScreen.tsx           Assistant valise (météo destination + liste + checkboxes)
    StatsScreen.tsx             Statistiques réelles (Overview / Unpacked)
    StyleScreen.tsx             Style : Dress me, Canvas, entrée AI Stylist
    StylistProfileScreen.tsx    Profil styliste (ville, morphologie, colorimétrie, tailles, etc.)
    ToileEditorScreen.tsx       Éditeur de toile de tenue
    WardrobeScreen.tsx          Garde-robe, catégories, recherche, filtres, fiche article
    WishlistScreen.tsx          Wishlist
    ai/
      AiFeature.tsx             Wrapper onboarding 2 étapes → chat
      AiChatScreen.tsx          Écran AI Stylist (Free Chat / Plan / Live View), composer, résultats inline, menus
      AiAttachSheet.tsx         Tiroir d'ajout de pièce (Wardrobe / Upload galerie-caméra)
      AiResultsDrawer.tsx       Tiroir "Stylist results" (carrousel de cartes + actions)
      AiPaywall.tsx             Paywall + packs de crédits + modal de recharge
  store/
    appStore.ts                 Store central, types, actions, persistance AsyncStorage, navigation
  theme/
    tokens.ts                   Couleurs, typographies, espacements, rayons, ombres
  utils/
    imagePicker.ts              Galerie/caméra (web via input DOM + canvas ; natif expo-image-picker)
    packing.ts                  Sélection de valise déterministe selon météo + saison
    profile.ts                  Formatage du profil styliste pour le prompt
    stats.ts                    Calcul des statistiques garde-robe
    weather.ts                  Open-Meteo (géocodage, prévisions, résumé météo)
```

Fichiers/dossiers **locaux non versionnés** (`.gitignore`) : `Screenshot/`, `maquette/`, `font/`, `assets/images/`, `Screenshot.zip`, `.env`, `.env.*`, `.vercel/`, `node_modules/`, `.expo/`, `dist/`.
Note : les polices Recoleta sont exclues de Git mais **autorisées et incluses dans le déploiement Vercel** (choix explicite de l'utilisateur).

---

## 4. Modèle de données et store (`src/store/appStore.ts`)

Store externe simple : `getAppState`, `subscribeAppState`, `useAppState` (`useSyncExternalStore`), persistance debouncée (120 ms) dans AsyncStorage (`whering.appState.v1`). La `navigation` n'est jamais persistée. `STORE_VERSION = 3` : un état local d'une autre version est ignoré (reset sur les seeds).

### Types principaux

```ts
type FakeItem = {
  id: string; name: string; category: string; image: AppImageKey;
  hidden?: boolean; favorite?: boolean; source?: string;
  color?: string; season?: string; pattern?: string; material?: string;
  brand?: string; price?: number; purchaseDate?: string;
  wearCount?: number; lastWorn?: string;
};
type WardrobeItem = FakeItem & { customImageUri?: string };

type Outfit = { id; name; itemIds: string[]; cover; coverUri?; createdAt };
type CalendarPlan = { date /* YYYY-MM-DD */; outfitId; occasion? };
type CalendarEvent = { id; date; title; time?; note? };
type DaySelfie = { date; image };
type WishlistItem = { id; name; url?; price?; image };
type CommunityState = { filter: CommunityFilter; likes: string[]; follows: string[]; importedItems: string[] };

type StylistProfile = {
  city: string; morphology: string; colorimetry: string; height: string;
  sizes: { top: string; bottom: string; shoes: string };
  stylePreferences: string[]; favoriteColors: string[]; avoidColors: string[];
  budget: string; habits: string;
};
type PackingList = {
  id; destination; startDate; endDate; weatherSummary?; items: { itemId; packed }[]; createdAt;
};
type WearLogEntry = { id; itemId; date: string };
type AiState = { credits: number; unlocked: boolean; messages: AiUiMessage[]; history: ChatMessage[] };
```

`AiUiMessage` : `{ id, role: 'user'|'assistant', text, scope?: 'free'|'plan', attachment?, toolEvents?, createdAt }`.

### Navigation

```ts
type NavigationState = {
  activeTab: 'community' | 'agenda' | 'style' | 'wardrobe';
  overlay: 'wishlist' | 'stats' | 'calendar' | 'toile' | 'event' | 'lookbook'
         | 'addArticles' | 'ai' | 'profile' | 'packing' | null;
  returnOverlay: Exclude<OverlayKey, null> | null;
  styleTab: 'dress' | 'canvas' | 'ai';
  calendarInitialDay: number | null;
  wardrobeFocus: { itemId?: string; query?: string; nonce: number } | null;
  agendaFocus: { outfitId: string; nonce: number } | null;
  thoughtDetailId: string | null;
};
```

**Retour intelligent** : quand un overlay est ouvert depuis `overlay === 'ai'`, `returnOverlay` mémorise `'ai'`. L'overlay AI reste **monté en arrière-plan** (`App.tsx` rend l'AI Stylist dès que `overlay === 'ai' || returnOverlay === 'ai'`) et les autres overlays sont rendus par-dessus. `setOverlay(null)` restaure alors `'ai'` sans perdre l'état du chat (onglet Free Chat/Plan, messages, saisie). Si un profil est ouvert depuis l'Agenda (`overlay` null), le retour revient à l'Agenda. Le paywall et la recharge sont des états locaux d'`AiChatScreen` et reviennent naturellement au chat.

### Seeds de démo (`src/data/fakeData.ts`)

- **Catégories** : `Tops`, `Bottoms`, `Dresses`, `Shoes`, `Bags`, `Accessories`.
- **13 articles** avec métadonnées complètes (couleur, saison, motif, matière, marque, prix, date d'achat, `wearCount`, `lastWorn`), dont 4 `hidden` (Hiking boots, Red floral dress, Grey hoodie, Burgundy polka dot dress) et 3 favoris.
- **2 tenues** : `Streetwear look` (i3, i5, i7, i8) et `Casual chic look` (i9, i10, i13, i6).
- **3 plans** : 2026-11-03 (Work), 2026-12-02 (Casual), 2026-12-11 (Appointment).
- **1 selfie** (2026-11-30), **11 entrées `wearLog`** (i2 et i4 jamais portés).
- **Thoughts** : 3 articles anglaises + corps d'article anglais.
- **Occasions** : Casual, Everyday errands, Date, Appointment, Remote work, Cinema, Night in, Night out, Work.
- **Crédits initiaux** : 5, `unlocked: false`.

### Actions notables

- Wardrobe : `addWardrobeItem`, `updateWardrobeItem`, `deleteWardrobeItem` (retire aussi des tenues/plans), `toggleWardrobeFavorite`, `logItemWear(itemId, date?)`.
- Outfits : `createOutfit`, `updateOutfit`, `deleteOutfit`.
- Calendrier : `planOutfit`, `unplanOutfit`, `addCalendarEvent`, `deleteCalendarEvent`, `addDaySelfie`.
- Profil : `updateStylistProfile` (merge partiel, dont `sizes`).
- Valise : `addPackingList`, `updatePackingList`, `togglePackingItem`, `deletePackingList`.
- Crédits : `consumeAiCredit`, `addAiCredits`, `unlockAiFeatureWithCredits` (+20 bonus à la première activation).
- Conversation : `appendAiMessage`, `setAiHistory`, `clearAiConversation`, `replaceAiToolEvent`, `removeAiToolEvent`.
- Navigation : `setActiveTab`, `setOverlay`, `setStyleTab`, `navigateTo`, `focusWardrobeItem`, `focusOutfitInAgenda`, `openThoughtDetail`, `closeThoughtDetail`, `setCommunityFilter`.
- Reset debug : `resetAppStore()`.

---

## 5. Fonctionnalités de l'app

### 5.1 Home / Community (`CommunityScreen.tsx`)

- Header : avatar + « Hi Tartar! » (salutation tronquée sur petits écrans), icônes flammes/notifications/recherche (visuelles).
- 5 actions ouvrant des action sheets : **Download, Create, Plan, Review, Read**.
  - `Create` : Outfit → Toile, Lookbook → formulaire, Wishlist → Wishlist, Moodboard → AI Stylist.
  - `Plan` : Outfit → Agenda, Items → Calendrier jour 10, Outfit selfie → Calendrier jour 15, Event → formulaire événement.
  - `Download` : Items → Add items, Outfit selfie → Calendrier 15, Wishlist item → Wishlist, Moodboard image → AI.
  - `Review`/`Read` : placeholders « To be defined ».
- Filtres : `For You`, `Outfit Selfies`, `Style Submissions: All`, `Outfits`, `Moodboard Images`, `Items: All` avec dropdowns pour submissions/items.
- **Carrousel For You** (voir §5.10).
- **Thoughts** : rangée horizontale + « See all » (overlay liste avec recherche) + détail article.
- Feed : post outfit (follow, like), items (import du T-shirt Foxhound vers la garde-robe), style submissions (follow, react, détail au clic), selfies, moodboard.
- Les likes/follows/imports sont persistés dans `community`.

### 5.2 Agenda (`AgendaScreen.tsx`)

- Pill localisation (ouvre le Style profile) ; icône calendrier (ouvre CalendarScreen) ; pill crédits statique « 0 ».
- Bandeau météo réel : si `profile.city` est renseignée, récupère la météo du jour via Open-Meteo et l'affiche ; sinon invite à définir la ville. Le bandeau ouvre le Style profile.
- Semaine 14–20 décembre 2026 ; sélection d'un jour.
- Cartes looks : visuel, nom, actions (icônes édition/copie visuelles, like visuel), bouton `Schedule` → `OccasionSheet` (choix d'occasion + Save/Dismiss) → `planOutfit` sur le jour sélectionné (`Planned ✓`).
- Filtres looks (Favoris / Lookbooks / Most popular) visuels ; carte « Outfit picks without AI » (dismissable).

### 5.3 Calendrier & jour (`CalendarScreen.tsx`, `DaySheet.tsx`, `EventFormScreen.tsx`)

- Onglets `Overview` / `Month` ; bannière promo widget masquable (bouton Add a widget visuel) ; grille décembre avec miniatures des tenues planifiées/selfies ; clic sur un jour → DaySheet.
- Bouton partage → `ShareSheet` (couleurs de fond, actions visuelles Download/WhatsApp/Stories/X/More).
- Bouton événement (icône valise) → `EventFormScreen` : nom obligatoire, toggle all day, champs Event/Location/Mood (ajout de valeurs chip), notes, `Save` crée un événement au 2026-12-10.
- `DaySheet` : date anglaise (`Mon, Dec 15, 2026`), `Add a selfie`, `Create a new outfit` (visuel), liste des événements du jour, catégories/recherche/favoris/masqués, grille d'articles avec favori ; fermeture.

### 5.4 Style & Toile (`StyleScreen.tsx`, `ToileEditorScreen.tsx`)

- Onglets `Dress me`, `Canvas`, `AI Stylist`.
- `Dress me` : 3 layouts prédéfinis, sélection de pièce, dé → layout suivant, `Save` visuel.
- `Canvas` : `Save`/`Add items` ouvre `ToileEditorScreen` : ajout de pièces via tiroir, undo/redo, sélection/suppression, `Save` crée une tenue (`Canvas outfit N`) avec cover = première pièce (image bundlée ou uploadée) et affiche `Saved ✓`.
- `AI Stylist` : carte d'entrée « Your AI stylist is here » + `Discover` → ouvre l'overlay AI Stylist.

### 5.5 Wardrobe, fiche article, Wishlist (`WardrobeScreen.tsx`, `WardrobeItemSheet.tsx`, `WishlistScreen.tsx`)

- Header lavande : boutons wishlist, grille (visuel), statistiques ; carte profil avec compteurs (items, looks, selfies, lookbook).
- Catégories : All, Accessories, Bags, Bottoms, Shoes, Tops, Dresses ; recherche ; filtres favoris/masqués ; bouton filtres visuel.
- Grille de cartes : photo (bundled ou uploadée), badge masqué, cœur favori ; clic sur la photo → `WardrobeItemSheet`.
- **Fiche article** : édition nom, catégorie (chips), couleur, motif, saison (chips), matière, marque, prix, date d'achat, favori, masqué ; bouton `I wore it today` (incrémente `wearCount`, met à jour `lastWorn`, ajoute une entrée `wearLog`) ; `Save` met à jour le store.
- Wishlist : état vide illustré ou liste ; suppression d'un souhait ; bouton + visuel (pas de formulaire manuel, ajout via IA).

### 5.6 Statistiques (`StatsScreen.tsx`, `src/utils/stats.ts`)

Calculées en temps réel par `computeWardrobeStats(state)` :
- Valeur du dressing (somme des prix), prix moyen, nombre de pièces valorisées.
- Taux d'utilisation (% de pièces portées), donut et compteur `x/y items worn`.
- Coût par port, total des ports, ports du mois courant, portées moyennes.
- Top 5 des pièces les plus portées (avec dernier port), pièces jamais portées.
- Répartition par catégorie (nombre + valeur), par couleur, par saison.
- Nouveaux articles sur 60 jours.
- Deux onglets UI : `Overview` et `Unpacked`.

### 5.7 Profil styliste (`StylistProfileScreen.tsx`)

- Champs : ville, morphologie (chips : Hourglass, Pear, Apple, Rectangle, Inverted triangle), colorimétrie (Warm Spring, Light Summer, Soft Autumn, Deep Winter, Neutral), taille, mensurations haut/bas/chaussures, préférences de style multi-chips (Casual, Chic, Streetwear, Minimal, Boho, Sporty, Tailored, Vintage), couleurs préférées / à éviter (listes séparées par virgules), budget, habitudes (multiline).
- `Save profile` → `updateStylistProfile`, message `Profile saved ✓`.
- Accessible via AI Stylist menu ⋮, Agenda (bandeau météo / pill localisation), ou outil IA `navigate('profile')`.
- Le profil est injecté dans chaque requête IA via `formatProfileForPrompt` (`src/utils/profile.ts`).

### 5.8 Packing assistant (`PackingScreen.tsx`, `src/utils/packing.ts`)

- Formulaire : destination (préremplie avec la ville du profil), dates début/fin (défaut aujourd'hui → +4 jours), bouton `Build with weather`.
- `fetchWeatherForecast` Open-Meteo → résumé météo ; `buildPackingSuggestion` sélectionne les pièces selon climat (froid/doux/chaud) et durée (Tops/Bottoms/Dresses/Shoes/Accessories/Bags), en évitant les pièces masquées et en préférant les saisons adaptées.
- Liste persistée : destination, dates, résumé météo, progression (x/y packed), items avec checkbox + miniature + nom + métadonnées, suppression.
- Les listes créées par l'IA apparaissent aussi ici. Accessible via menu AI ⋮, outil `navigate('packing')`, carte PACKING LIST du tiroir.

### 5.9 AI Stylist — architecture et comportement

#### Écrans

- `AiFeature.tsx` : si `ai.messages.length > 0` → chat direct, sinon onboarding 2 étapes (`Meet your AI stylist` → `See features` → `Start free trial`) avec `Skip intro`, transitions. Ensuite `AiChatScreen`.
- `AiChatScreen.tsx` :
  - Header : fermer, titre `AI Stylist`, menu ⋮ (`Credits: N`, `Style profile`, `Packing assistant`, `Recharge credits`, `Buy the feature — once` / `Feature unlocked ✓`).
  - Onglets `Free Chat`, `Plan`, `Live View`.
  - **Free Chat** : liste des messages (tous scopes), empty state collage, composer (bouton `+` attach, input placeholder `What should we style?`, bouton envoyer/micro/mode vocal), glow jaune animé (derrière le contenu et la barre de saisie).
  - **Plan** : calendrier décembre 2026, jour sélectionné (défaut 2), bulle « I've added the outfit created for … » si plan existant, messages `scope: 'plan'` sous le calendrier, même composer (placeholder `Plan an outfit…`).
  - **Live View** : vidéo/photo sweater, contrôles replay/caméra/mute, barre vocale, transcription **scriptée** (démo).
  - **Crédits/paywall** : `RechargeModal` (packs 10/50/100) et `PaywallScreen` (achat unique simulé, +20 crédits bonus). 0 crédit → modal de recharge, requête mise en attente puis relancée après recharge.
  - **Pièces jointes** : `AiAttachSheet` avec onglets Wardrobe (recherche + grille, une pièce) et Upload (galerie/caméra → preview → `Attach to chat` ou `Add to wardrobe`). `Add to wardrobe` consomme 1 crédit, appelle `analyzeClothingImage` (nom, catégorie, couleur, saison, motif, matière, marque/prix si visibles), crée l'article avec `customImageUri` et `purchaseDate` du jour, puis l'attache au chat. En cas d'erreur, crédit remboursé.
  - **Rendu des messages** : bulles utilisateur (avec pièce jointe miniature + nom) et IA (fond sombre). Sous une réponse IA :
    - **Carte produits inline** si la réponse contient une tenue proposée/créée/planifiée (cartes `suggestion` ou `outfit` hors role `listed`, non supprimées) : titre, nombre de pièces, jusqu'à 6 mini-cartes produit (photo + nom), cliquable pour ouvrir le tiroir. Exemple : `Rainy Work Day` avec Cargo pants, Grey zip-up hoodie, Leather crossbody bag, Hiking boots.
    - Bouton `View results · N` si des cartes visuelles existent ; **le tiroir ne s'ouvre jamais automatiquement** : seul un clic utilisateur (carte produits ou bouton) ouvre `AiResultsDrawer`.
  - **Historique** : `ai.history` (format OpenAI) et `ai.messages` sont persistés ; la conversation survit au rechargement.
  - **Composer & glow** : le contenu (`styles.content`, `zIndex: 1`) et le composer (`zIndex: 2`) passent au-dessus du `bottomGlow` (`zIndex: 0`), pour que le gradient jaune soit derrière les bulles/cartes.

#### Prompts (`src/ai/orchestrator.ts`)

- `SYSTEM_PROMPT` :
  - IA styliste Whering, périmètre strict mode / styliste / garde-robe / valise / app ; refus poli hors sujet.
  - Accès aux outils réels (garde-robe et attributs, tenues, calendrier, valise, météo, profil, wishlist, communauté, navigation).
  - Utilise le profil styliste et les métadonnées/historique de port quand fournis.
  - Conseils génériques (avis, color matching, options) en texte libre sans outils.
  - **Proposition de tenue** : appeler `list_wardrobe_items` **une fois** puis immédiatement `suggest_outfit` avec de vrais ids (ou `create_outfit`/`plan_outfit` seulement si l'utilisateur demande de sauvegarder/planifier) pour afficher les produits ; ne pas répéter les mêmes appels.
  - Pièce jointe : réponse directe sans outil sauf demande de sauvegarde/création/planification.
  - Planification jour/semaine/voyage : météo + agenda, puis création/planification/valise.
  - Préférer les pièces non masquées.
  - Texte simple, pas de Markdown ; réponse en anglais par défaut (ou langue de l'utilisateur) ; dates `YYYY-MM-DD` ; calendrier nov–déc 2026.
- `PLAN_SCOPE_PROMPT` : en plus du prompt de base, l'onglet Plan ne gère que les tenues/planning (création, planification jour/semaine, retrait, questions/suggestions), utilise le profil + météo + événements, propose une tenue via `suggest_outfit` si non sauvegardée, et redirige poliment vers Free Chat pour tout le reste sans appeler d'outil.
- `PLAN_TOOL_NAMES` / `PLAN_TOOLS` : sous-ensemble d'outils autorisés en mode Plan (`list_wardrobe_items`, `get_wardrobe_item`, `list_outfits`, `get_outfit`, `create_outfit`, `update_outfit`, `delete_outfit`, `suggest_random_outfit`, `suggest_outfit`, `get_calendar`, `get_day`, `get_weather_forecast`, `get_style_profile`, `plan_outfit`, `unplan_outfit`). Toute tentative d'outil hors liste est bloquée dans `runAssistantTurn` (`allowedTools`).
- `runAssistantTurn` : boucle agent `maxSteps` (12 en Free Chat, 16 en Plan), exécute les tool calls, pousse les messages `tool` dans l'historique, renvoie `{ history, reply, toolEvents }`. En Plan, le prompt de base est restauré dans l'historique persisté (`restoreBaseSystemPrompt`) pour ne pas polluer Free Chat.
- **Contexte Plan** : chaque requête Plan inclut le jour sélectionné (`selectedPlanDate`, `planWeekday`), la météo préchargée de `profile.city` (prévisions 8 jours résumées) et le profil styliste.

#### Outils IA (40) — `src/ai/toolDefinitions.ts` / `toolExecutor.ts`

- **Navigation** : `navigate` (tabs + overlays `wishlist`, `stats`, `calendar`, `toile`, `lookbook`, `add_articles`, `ai`, `event`, `profile`, `packing`, avec `styleTab`, `calendarDay`).
- **Wardrobe** : `list_wardrobe_items` (filtres query/category/favorites_only/hidden_only), `get_wardrobe_item`, `add_wardrobe_item` (nom, catégorie, image, favori, masqué, couleur, saison, motif, matière, marque, prix, `purchase_date`), `update_wardrobe_item` (mêmes champs), `delete_wardrobe_item`, `log_wear` (item_id + date optionnelle).
- **Looks** : `list_outfits`, `get_outfit`, `create_outfit`, `update_outfit`, `delete_outfit`, `suggest_random_outfit` (tenue aléatoire non sauvée), **`suggest_outfit`** (tenue choisie par l'IA avec `item_ids` + `title` optionnel, non sauvée, sert à afficher les produits).
- **Calendrier** : `get_calendar` (mois optionnel), `get_day`, `plan_outfit` (remplace le plan du jour), `unplan_outfit`, `add_calendar_event`, `delete_calendar_event`, `add_day_selfie`.
- **Wishlist** : `list_wishlist`, `add_wishlist_item`, `remove_wishlist_item`.
- **Thoughts / communauté** : `search_thoughts`, `read_thought`, `list_community_posts`, `set_community_filter`, `toggle_like`, `toggle_follow`, `add_community_item_to_wardrobe`.
- **Stats** : `get_wardrobe_stats` (renvoie `WardrobeStats` complet).
- **Météo / profil / valise** : `get_weather_forecast` (destination ou ville du profil, dates optionnelles), `get_style_profile`, `update_style_profile`, `create_packing_list` (destination, dates, `item_ids` optionnels sinon sélection auto météo), `list_packing_lists`, `update_packing_list` (destination/dates, add/remove items, toggle_item_id, packed_item_ids), `delete_packing_list`.
- **Divers** : `get_credits`.

Chaque outil est validé (erreurs `ToolInputError`), retourne `{ ok: true, data }` ou `{ ok: false, error }`. Pont de debug installé dans `App.tsx` : `window.__wheringTools = { execute, getState, consumeCredit, reset, occasions }`.

#### Résultats visuels (`src/ai/resultCards.ts`, `AiResultsDrawer.tsx`)

- Cartes dérivées de manière déterministe des `toolEvents` stockés dans le message :
  - `OutfitCard` (`create_outfit`, `update_outfit`, `plan_outfit`, `list_outfits`, `get_outfit`, `get_day`, `get_calendar`) : collage des pièces, dates planifiées, occasion, role (`created`/`updated`/`planned`/`listed`), actions `View in agenda`, `Open day`, `Delete`.
  - `SuggestionCard` (`suggest_outfit`, `suggest_random_outfit`) : titre, collage, noms des pièces, action `Save outfit` (appelle `create_outfit` et remplace l'événement par la tenue créée).
  - `ItemCard` (`add/update/delete?`, `get/list_wardrobe_items`, `add_community_item_to_wardrobe`, `log_wear`) : actions `View in wardrobe`, `Favorite`, `Remove` selon le role.
  - `WishlistCard` : `Open wishlist`, `Remove`.
  - `EventCard`, `SelfieCard` : `Open day`, `Delete`.
  - `ThoughtCard` : `Read article`.
  - `PostCard` : `Open community`, `Like`, `Follow`, `Add to wardrobe` / `View in wardrobe`.
  - `PackingCard` : collage, destination, dates, météo, compteur packed ; actions `Open packing list`, `Delete`.
- Filtrage : si un message contient au moins une carte tenue/suggestion, les cartes `ItemCard` de role `listed` (issues de `list_wardrobe_items`) sont retirées pour que le tiroir reste centré sur la tenue proposée.
- Le tiroir s'ouvre uniquement sur action utilisateur (`View results · N`, carte produits inline) ; plus d'ouverture automatique.
- `replaceAiToolEvent` / `removeAiToolEvent` permettent aux actions du tiroir (ex. Save outfit) de mettre à jour les cartes persistées.

#### Crédits

- 1 crédit débité par requête utilisateur (conseil libre, outil, etc.), quel que soit le nombre d'appels d'outils internes.
- Analyse photo (`Add to wardrobe`) : 1 crédit.
- Remboursement automatique (`addAiCredits(1)`) en cas d'erreur API/réseau.
- `unlocked` + bonus de 20 crédits à l'achat unique (simulé). Packs de recharge 10 / 50 / 100 (prix d'affichage €2.99 / €6.99 / €11.99).
- Les crédits et l'historique sont persistés localement.

#### Gestion des erreurs API

- Free Chat / Plan : message d'erreur dans le chat, crédit remboursé.
- Upload photo : message d'erreur dans le tiroir d'ajout, crédit remboursé.
- Meteo : erreur silencieuse/affichage « Weather unavailable » ; la création de liste de valise continue sans météo si Open-Meteo échoue.

### 5.10 Carrousel de la home (For You)

- 2 slides seulement, uniquement dans le filtre `For You` :
  1. `Your Wardrobe, Unpacked` (ancienne carte promo) : 6 tuiles colorées, titre lime, sous-titre, CTA lime `Let's unpack` → `setOverlay('stats')`.
  2. `Your AI stylist is here` : badge `NEW`, collage `assets/ai/collage-spiral.png`, titre lime, texte « Chat, plan outfits and get styled live — powered by everything in your wardrobe. », CTA lime `Try AI Stylist` → `setOverlay('ai')` (même comportement que Discover : onboarding si première fois, sinon chat).
- **Hauteur fixe identique** : `styles.promo.height = 336` ; largeur mesurée via `onLayout` ; les deux slides ont exactement la même hauteur.
- **Pas de flèches** (retirées à la demande). Navigation : dots cliquables sous la carte, swipe horizontal, auto-play.
- Dots : point inactif `11 × 6 px` radius 3, point actif `26 × 6 px` (pill) ; gap 6.
- **Auto-play** : toutes les **4 s** (`CAROUSEL_INTERVAL_MS = 4000`), boucle infinie, pause au survol / toucher / drag, reprise après interaction.
- **Animation** : `animateToSlide` fait une interpolation manuelle `requestAnimationFrame` avec easing **easeInOutCubic** sur `CAROUSEL_ANIMATION_MS = 560 ms`, en pilotant `ScrollView.scrollTo({ x, animated: false })` pour un glissement fluide gauche→droite et droite→gauche. Le `ScrollView` n'a plus `pagingEnabled` ni `snapToInterval` (pour éviter les interférences CSS) ; le snap est géré maison (seuil/arrêt de scroll → slide la plus proche, 360 ms) avec `snapToNearestSlide` / `scheduleSnap`.
- Un swipe manuel met à jour l'index et l'auto-play repart après.

---

## 6. Déploiement et sécurité

### Production Vercel

- **URL** : https://projet-whering.vercel.app
- **Projet** : `tonychhem-makers-projects/projet-whering`, lié au dépôt GitHub `tonychhem-maker/Projet_Whering`.
- **Build** (`vercel.json`) :
  - `buildCommand`: `npx expo export --platform web`
  - `outputDirectory`: `dist`
  - `framework`: `null`
  - rewrite SPA : `/((?!api/).*)` → `/index.html`
- **Fonctions serverless** :
  - `api/chat.js` (POST uniquement) : relaie vers `process.env.AI_ENDPOINT || process.env.API_ENDPOINT || https://api.oriyaka.com/v1/chat/completions` avec `Authorization: Bearer process.env.API_KEY`, force `body.model = process.env.AI_MODEL || 'openai/gpt-4o-mini'`, renvoie le statut et le corps upstream.
  - `api/vision.js` : même proxy pour l'analyse photo.
- **Variables d'environnement Vercel** : `API_KEY` en type **Secret** pour **Production + Preview** (valeur jamais affichée). Optionnelles : `AI_ENDPOINT`, `AI_MODEL`.
- **Sécurité clé API** :
  - `app.config.js` ne lit `API_KEY` que depuis le fichier `.env` local (gitignoré) ou `EXPO_PUBLIC_AISTYLIST_API_KEY`. Il **ne lit jamais `process.env.API_KEY`** car Vercel expose les env vars au build et la clé serait inlinée dans le bundle public.
  - `src/ai/client.ts` : `getAiRequestTarget(kind)` route les appels vers `/api/chat` ou `/api/vision` quand l'app tourne dans un navigateur sur un hôte non-local (`!localhost`, `!127.0.0.1`, `!::1`). En local web/natif, l'app appelle directement le fournisseur avec la clé du `.env`.
  - Vérifié : le bundle JS public ne contient pas la clé.
- **`.vercelignore`** : exclut `.env`, `.env.*`, `Screenshot/`, `maquette/`, `assets/images/`, `Screenshot.zip`, `node_modules/`, `.expo/`, `dist/`, `.git/`, `.vercel/`. `font/` n'est pas exclu (Recoleta incluse dans le déploiement).
- **Limite de sécurité connue** : `/api/chat` et `/api/vision` sont publics sans auth ni rate-limit pour l'instant (prototype) ; à protéger avant une mise en production réelle.

### Local

- `.env` local (gitignoré) contient `API_KEY` (et éventuellement `AI_ENDPOINT`, `AI_MODEL`).
- `.env.local` créé par `vercel link` contient le token OIDC Vercel (gitignoré).
- Dernier état du preview : serveur Metro CI lancé sur le port 8081.

---

## 7. Contraintes et règles du projet

- **Tout texte UI en anglais** dans l'app ; les docs internes peuvent rester en français.
- Ne pas pousser : `Screenshot/`, `maquette/`, `font/` (dépôt Git), `assets/images/`, `Screenshot.zip`, `.env`, `.env.*`, `.vercel/`.
- Les polices Recoleta restent locales pour Git mais sont incluses dans le déploiement Vercel (accord explicite de l'utilisateur).
- L'IA doit rester dans le périmètre mode / garde-robe / planning / valise / app et refuser poliment le hors-sujet.
- Les conseils styling sont libres (texte sans outil) ; les propositions de tenues doivent utiliser `suggest_outfit` pour afficher les vrais produits.
- La preview des résultats ne s'ouvre que sur décision de l'utilisateur.
- Les pièces jointes : une seule pièce à la fois ; l'ajout au dressing par photo coûte 1 crédit et remplit les attributs via vision.
- 1 crédit par requête IA, remboursé si erreur.
- Ne pas écraser les photos uploadées utilisateur ; elles sont stockées en data URL compressée dans `customImageUri`.
- Éviter les ajouts de fonctionnalités non demandées sur les écrans de recréation Whering (fidélité au design d'origine).

---

## 8. Limites connues / éléments mock ou non implémentés

### Volontairement non implémentés (hors périmètre actuel)

- **Édition d'image / recoloration de vêtement** : l'IA modifie les métadonnées (`color`, etc.) mais pas les pixels de la photo. Pas de modèle d'image génératif.
- **Rapport d'aide à l'achat** (comparaison futur achat vs dressing, doublons, compatibilité) : non fait.
- **Live View réelle** : démo vidéo/transcriptions scriptées ; pas de caméra live ni de conversation IA vocale réelle. Le micro du chat est également visuel/simulé.
- **Essayage virtuel**, **détection multi-articles / selfie miroir**, **nettoyage photo (détourage)**, **import boutiques/e-mails**, **extension Chrome** : non faits.

### Mock / démo dans l'app

- Boutons de partage (Download, WhatsApp, Stories, X, More), widget « Add a widget », `Save` de Dress me, `Create a new outfit` dans DaySheet.
- Action sheets `Review` / `Read` : placeholders « To be defined ».
- Add items : onglets Gallery (autorisation refusée simulée), Database (ajout local visuel), Web (Google Images mock + capture factice).
- Some actions dans Agenda (filtres looks, likes, boutons édition/copie) visuelles.
- Icônes header Community (notifications, recherche) visuelles.
- Lookbook : formulaire minimal qui se ferme sans sauvegarde réelle.
- Paiement/crédits : simulés (paywall + packs).
- Statistiques : réelles sur le store local, mais pas de backend.
- Calendrier : fixé sur novembre/décembre 2026 (pas de navigation dynamique au-delà).
- La plupart des données Community/Thoughts/lookbook sont des seeds de démo.

### Dettes techniques / limites prototype

- Persistance AsyncStorage locale uniquement ; pas de compte, pas de sync, pas de backend.
- Photos uploadées stockées en data URL dans AsyncStorage (taille limitée, pas de stockage objet).
- Session AI et crédits côté client (un clear du localStorage réinitialise).
- `window.__wheringTools` est installé même en production (pratique pour reset debug, mais à retirer ou protéger en prod réelle).
- Le rendu des tool events dans `resultCards.ts` utilise encore quelques `any` pour parser des payloads dynamiques (toléré, borné par `asRecord`).
- Pas de linter ESLint configuré ; vérifications via TypeScript strict + `--noUnusedLocals --noUnusedParameters` + tests manuels.

---

## 9. Vérifications et débogage

### Commandes de contrôle

```bash
npx tsc --noEmit
npx tsc --noEmit --noUnusedLocals --noUnusedParameters
```

Dernier état : **0 erreur** sur les deux commandes.

### Console de debug (preview web)

```js
window.__wheringTools.getState()
await window.__wheringTools.reset() // remet l'état initial (5 crédits, 13 articles, 2 tenues, 3 plans, profil vide, valise vide, chat vide)
await window.__wheringTools.execute('list_wardrobe_items', {})
await window.__wheringTools.execute('suggest_outfit', { item_ids: ['i10', 'i9', 'i13'], title: 'Test look' })
```

### Parcours testés récemment (production + local)

- Carrousel : auto-play 4 s, transition ease-in-out, pause, dots, swipe, hauteur égale, CTA `Let's unpack` et `Try AI Stylist`.
- Chat IA : conseils libres, refus hors sujet, proposition de tenue via `list_wardrobe_items` + `suggest_outfit` (produits inline, pas d'ouverture auto du tiroir), clic carte produits → tiroir avec suggestion + `Save outfit`.
- Plan : création/planification d'une tenue pour le jour sélectionné avec météo + profil, planification hebdomadaire, retrait de plan, refus hors périmètre.
- Pièces jointes : sélection garde-robe, upload galerie/caméra, `Attach to chat`, `Add to wardrobe` avec analyse vision.
- Profil styliste : sauvegarde + utilisation dans les réponses IA.
- Valise : génération météo réelle, checkboxes, suppression, création via IA (carte `PACKING LIST`).
- Statistiques dynamiques + `log_wear`.
- Fiche article : édition métadonnées, `I wore it today`.
- Navigation : retour depuis Style profile / Packing assistant / paywall vers l'AI Stylist en conservant l'onglet et le chat ; retour Style profile ouvert depuis Agenda vers Agenda.
- API serverless : `/api/chat` et `/api/vision` répondent 200 ; clé absente du bundle public.

---

## 10. Historique récent des commits

```
fb5ed87 Place le gradient jaune derriere les bulles et cartes du chat
fca15c0 Conserve l'AI Stylist en arriere-plan pour que les retours depuis profil/valise/paywall reviennent au chat
cb78888 N'ouvre plus la preview automatiquement, affiche les produits inline pour les tenues proposees et ajoute l'outil suggest_outfit
0b79a08 Adoucit la transition gauche-droite du carrousel avec une animation ease-in-out
475350f Aligne les deux cards du carrousel sur la meme hauteur
f15e05d Allonge legerement les points du carrousel
b10ba00 Retire les fleches du carrousel de la home (auto-play, dots et swipe conserves)
4613344 Ajoute le carrousel auto-defilant Unpacked + AI Stylist sur la home avec fleches, dots et CTA vers le styliste
1abf661 Prepare le deploiement Vercel : proxy API serverless, config env securisee et URL de production
5afea27 Nettoie le code : supprime imports, styles et code morts, type les reponses API et met a jour le README
9a24106 Passe toute l'app en anglais (UI, donnees de demo, categories, accessibilite et outils IA)
cffee2a Priorite 1 : attributs vetements enrichis, profil styliste, suivi des ports et stats reelles, assistant valise et meteo reelle
6d050a4 Remet la barre de chat dans l'onglet Plan avec un perimetre dedie aux tenues (creation, planning hebdo, retrait, questions/suggestions)
0197ffb Nettoie l'UI IA : retire le composeur et la vignette de l'onglet Plan, le sous-titre du tiroir de resultats et la legende de la carte AI Stylist
```

---

## 11. Prochaines étapes potentielles (non engagées)

1. **Édition d'image** : recoloration de vêtement via modèle d'édition (OpenAI Images / Flux Kontext / Gemini image), proxy serveur `/api/edit-image`, outil `edit_wardrobe_item_image`, choix remplacer la photo ou créer une variante, masque de zone.
2. **Sécuriser les endpoints IA** : auth/rate-limit, retirer le debug bridge en prod.
3. **Backend réel** : comptes, sync, stockage objet pour les photos, paiements.
4. **Live View réelle** : caméra, STT/TTS, vision temps réel.
5. **Fonctions shopping** : rapport d'aide à l'achat, essayage virtuel, import boutiques/e-mails, extension Chrome.
6. **Nettoyage/typage** : réduire les `any` restants dans `resultCards.ts`, ajouter ESLint, tests automatisés.
