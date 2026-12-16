# Outils IA (tool calling) — Prototype Whering

## Vue d'ensemble

L'IA (Free Chat / Plan) appelle un endpoint OpenAI-compatible (`chat completions`) avec une liste
d'outils JSON Schema. Chaque outil est exécuté côté app par `executeTool()` et modifie réellement le
store central (gardé-robe, looks, calendrier, wishlist, communauté, navigation, crédits).
L'interface est branchée sur ce même store : quand l'IA ajoute un article ou planifie une tenue,
l'écran concerné se met à jour.

## Fichiers clés

- `src/store/appStore.ts` — état central + actions + persistance locale (AsyncStorage, clé `whering.appState.v1`)
- `src/ai/toolDefinitions.ts` — définitions JSON Schema des outils envoyées au modèle
- `src/ai/toolExecutor.ts` — validation des arguments, exécution, résultats structurés, pont de debug (`globalThis.__wheringTools`)
- `src/ai/client.ts` — appel `POST /v1/chat/completions` avec `Authorization: Bearer <API_KEY>`
- `src/ai/orchestrator.ts` — boucle agent (modèle → tool calls → exécution → réponse finale), prompt système
- `app.config.js` — lit `.env` (non commité) et expose `extra.ai` (endpoint, clé, modèle)
- `.env` — contient `API_KEY=...` (ignoré par git, ne jamais commiter)

Variables optionnelles dans `.env` : `AI_ENDPOINT`, `AI_MODEL` (défaut : `https://api.oriyaka.com/v1/chat/completions`, `openai/gpt-4o-mini`).

## Outils disponibles

**Navigation** : `navigate` (onglets + écrans/overlays, sous-onglet Style, ouverture du calendrier sur un jour).

**Wardrobe** : `list_wardrobe_items`, `get_wardrobe_item`, `add_wardrobe_item`, `update_wardrobe_item`, `delete_wardrobe_item`, `log_wear`.

Chaque article expose désormais ses attributs : `color`, `season`, `pattern`, `material`, `brand`, `price`, `purchase_date`, `wear_count`, `last_worn` (modifiables via l'IA ou la fiche article de la garde-robe, avec bouton « Je l'ai porté aujourd'hui »).

**Looks / Toile** : `list_outfits`, `get_outfit`, `create_outfit`, `update_outfit`, `delete_outfit`, `suggest_random_outfit`, `suggest_outfit` (proposition de tenue avec pièces réelles, sans sauvegarde).

**Calendrier / planning** : `get_calendar`, `get_day`, `plan_outfit`, `unplan_outfit`, `add_calendar_event`, `delete_calendar_event`, `add_day_selfie`.

**Météo / profil / valise** : `get_weather_forecast` (Open-Meteo, géocodage + prévisions réelles), `get_style_profile`, `update_style_profile`, `create_packing_list`, `list_packing_lists`, `update_packing_list`, `delete_packing_list`.

**Wishlist** : `list_wishlist`, `add_wishlist_item`, `remove_wishlist_item`.

**Thoughts / communauté** : `search_thoughts`, `read_thought`, `list_community_posts`, `set_community_filter`, `toggle_like`, `toggle_follow`, `add_community_item_to_wardrobe`.

**Divers** : `get_wardrobe_stats`, `get_credits`.

## Résultats visuels (tiroir)

Après une réponse qui déclenche des outils visuels, le tiroir « Stylist results » **ne s'ouvre plus automatiquement** :
l'utilisateur clique sur le bouton `View results · N` ou sur la carte produits inline pour l'ouvrir
(`src/screens/ai/AiResultsDrawer.tsx`). Quand l'IA propose une tenue (`suggest_outfit`, `suggest_random_outfit`,
`create_outfit`, `plan_outfit`…), les produits sont affichés directement sous sa réponse dans le chat
(mini-cartes avec image + nom, cliquables pour ouvrir la preview complète). Les résultats sont dérivés des tool events stockés
avec le message (`src/ai/resultCards.ts`) et présentés dans un carrousel horizontal de cartes :

- tenue (collage des pièces, dates planifiées) : `View in agenda`, `Open day`, `Delete`
- suggestion aléatoire : `Save outfit` (crée la tenue et remplace la carte par la tenue sauvegardée)
- article de garde-robe : `View in wardrobe` (filtre + surlignage), `Favorite`, `Remove`
- wishlist : `Open wishlist`, `Remove`
- événement / selfie / planification : `Open day`, `Delete`
- Thought : `Read article` (ouvre l'article dans Community)
- posts community : `Open community`, `Like`, `Follow`, `Add to wardrobe` / `View in wardrobe`

Les actions directes passent par les mêmes outils (`executeTool`) ou les actions du store, donc l'état
de l'app reste cohérent. Les liens ciblés (`focusWardrobeItem`, `focusOutfitInAgenda`, `openThoughtDetail`)
sont dans `src/store/appStore.ts`. La conversation (messages + tool events + historique API) est
persistée dans le store et rechargée à l'ouverture du chat ; un bouton `View results · N` sous chaque
réponse permet de rouvrir le tiroir.

## Réponses libres et pièces jointes

- Le prompt système autorise les conseils styling libres (texte naturel, sans outil ni tiroir) tout en gardant l'IA dans le périmètre mode / garde-robe / app ; les demandes hors sujet sont refusées poliment.
- Le bouton `+` du composeur ouvre `src/screens/ai/AiAttachSheet.tsx` :
  - **Wardrobe** : recherche + sélection d'une pièce de la collection (une pièce à la fois) ;
  - **Upload** : `Choose from gallery` ou `Take a photo` (`src/utils/imagePicker.ts`, galerie/caméra). La photo peut être :
    - **Attach to chat** : envoyée au modèle en multimodal (`image_url`) pour des conseils sur la photo ;
    - **Add to wardrobe** : l'IA (`analyzeClothingImage` dans `src/ai/client.ts`) déduit le nom et la catégorie, crée l'article dans le store avec sa photo (`customImageUri`), puis le joint au chat. Coût : 1 crédit.
- La pièce jointe (article ou photo uploadée) reste visible dans la bulle utilisateur de la conversation persistée.
- Coût : 1 crédit par requête / analyse, y compris pour les conseils libres.

## Onglet Plan (gestion des tenues)

- L'onglet Plan réutilise la même barre de chat que Free Chat.
- Les requêtes envoyées depuis Plan utilisent un prompt système dédié (`PLAN_SCOPE_PROMPT`) et une liste d'outils restreinte (`PLAN_TOOLS`) : lecture garde-robe/tenues/calendrier, `create_outfit`, `update_outfit`, `delete_outfit`, `suggest_random_outfit`, `plan_outfit`, `unplan_outfit`.
- L'IA ne gère donc que les tenues : création, planification (jour ou semaine) et retrait, avec questions/suggestions sur les tenues et le planning. Toute autre demande est redirigée vers Free Chat.
- Le jour sélectionné dans le calendrier est transmis au modèle dans le contexte ; les messages de l'onglet Plan (`scope: 'plan'`) sont affichés sous le calendrier, et le calendrier/tiroir de résultats se mettent à jour en direct.
- L'historique de conversation reste partagé avec Free Chat, mais le prompt système de base est restauré après chaque requête Plan.

## Profil styliste, météo, valise et statistiques

- **Profil styliste** (`src/screens/StylistProfileScreen.tsx`, accessible via le menu ⋮ de l'AI Stylist ou le bandeau météo de l'Agenda) : ville, morphologie, colorimétrie, taille, mensurations, préférences de style, couleurs préférées/à éviter, budget, habitudes. Le résumé est injecté dans chaque requête IA et l'outil `get_style_profile` / `update_style_profile` permet à l'IA de le lire/modifier.
- **Météo réelle** (`src/utils/weather.ts`) : géocodage et prévisions Open-Meteo pour la ville du profil ou une destination. L'onglet Plan précharge la météo de la ville du profil dans le contexte ; l'Agenda affiche la météo du jour ; l'IA peut appeler `get_weather_forecast`.
- **Assistant valise** (`src/screens/PackingScreen.tsx` + `create_packing_list`) : listes de valise persistées avec destination, dates, résumé météo, sélection météo-adaptée de la garde-robe (algorithme déterministe ou choix IA), cases à cocher et progression. Accessible via le menu IA, l'outil `navigate` (`packing`) ou une carte du tiroir de résultats.
- **Suivi des ports et statistiques réelles** (`src/utils/stats.ts`, `StatsScreen` dynamique, `get_wardrobe_stats`) : valeur du dressing, prix moyen, coût par port, taux d'utilisation, ports totaux/mois, pièces les plus portées, jamais portées, répartition catégories/couleurs/saisons, nouveaux articles sur 60 jours. `log_wear` et le bouton « Je l'ai porté aujourd'hui » alimentent l'historique `wearLog`.
- **Upload photo enrichi** : l'analyse vision (`analyzeClothingImage`) renvoie nom, catégorie, couleur, saison, motif, matière, marque et prix quand visibles.

## Crédits

1 crédit est débité par requête utilisateur (quel que soit le nombre de tool calls internes).
En cas d'erreur réseau/API, le crédit est remboursé. Le solde et l'état `unlocked` sont persistés dans le store.

## Tester les outils sans modèle

Le pont de debug est exposé dans le preview web (dev) sous `window.__wheringTools` :

```js
await __wheringTools.execute('list_wardrobe_items', {})
await __wheringTools.execute('add_wardrobe_item', { name: 'Beret', category: 'Accessoires' })
await __wheringTools.execute('plan_outfit', { date: '2026-12-15', outfit_id: 'outfit-street' })
__wheringTools.getState()
await __wheringTools.reset() // restaure les données de départ et vide la persistance locale
```

## Sécurité

Pour ce prototype, l'appel au fournisseur est fait directement depuis le client avec la clé de `.env`
(pratique pour tester). Avant une mise en ligne, déplacer l'appel dans un petit proxy backend qui garde
la clé côté serveur et n'expose que l'endpoint de chat.
