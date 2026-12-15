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

**Wardrobe** : `list_wardrobe_items`, `get_wardrobe_item`, `add_wardrobe_item`, `update_wardrobe_item`, `delete_wardrobe_item`.

**Looks / Toile** : `list_outfits`, `get_outfit`, `create_outfit`, `update_outfit`, `delete_outfit`, `suggest_random_outfit`.

**Calendrier / planning** : `get_calendar`, `get_day`, `plan_outfit`, `unplan_outfit`, `add_calendar_event`, `delete_calendar_event`, `add_day_selfie`.

**Wishlist** : `list_wishlist`, `add_wishlist_item`, `remove_wishlist_item`.

**Thoughts / communauté** : `search_thoughts`, `read_thought`, `list_community_posts`, `set_community_filter`, `toggle_like`, `toggle_follow`, `add_community_item_to_wardrobe`.

**Divers** : `get_wardrobe_stats`, `get_credits`.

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
