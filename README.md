# Projet Whering — AI Stylist prototype

An Expo / React Native prototype recreating the Whering app (Community, Agenda, Style, Wardrobe, Wishlist, Stats, Calendar) with an **AI Stylist** that acts on real local app state through tool calling.

**Live demo:** https://projet-whering.vercel.app

## Features

- **Free Chat**: conversational styling advice, wardrobe/outfit management, wishlist, community, thoughts, weather and packing tools.
- **Plan tab**: same chat bar, scoped to outfit management (create, plan a day/week, remove plans, questions/suggestions).
- **Style profile**: morphology, colorimetry, sizes, preferences, colors, budget and wearing habits, injected into AI requests.
- **Wardrobe metadata**: color, season, pattern, material, brand, price, purchase date, wear count and last worn; editable from the item sheet with a one-tap "I wore it today" action.
- **Photo upload**: gallery/camera attachment, vision analysis for name, category and attributes; can attach to chat or add to the wardrobe.
- **Real weather & packing assistant**: Open-Meteo forecasts, weather-aware packing lists with checkboxes and progress.
- **Real stats**: wardrobe value, utilization, cost per wear, most/never worn items, category/color/season breakdowns.
- **Visual results drawer**: cards derived deterministically from tool events with direct actions and deep links.
- **Credits**: 1 credit per AI request (including advice and photo analysis), refunded on API errors, with local persistence.

## Stack

- Expo SDK 58, React Native, TypeScript, Expo Web preview inside an iPhone frame.
- Central external store in `src/store/appStore.ts` persisted with AsyncStorage (`whering.appState.v1`, versioned).
- AI calls use an OpenAI-compatible `chat/completions` endpoint with deterministic function calling (see `src/ai/`).
- Weather forecasts from Open-Meteo (no API key required).

## Getting started

1. `npm install`
2. Create a local `.env` file (gitignored):

```env
API_KEY=your_api_key
# Optional:
AI_ENDPOINT=https://api.oriyaka.com/v1/chat/completions
AI_MODEL=openai/gpt-4o-mini
```

3. Run the web preview:

```bash
npx expo start --web
```

### Deployment (Vercel)

Production is hosted at `https://projet-whering.vercel.app`. The production web build never receives the API key: `app.config.js` reads `API_KEY` only from the local (gitignored) `.env`, and the deployed client calls `/api/chat` and `/api/vision` (serverless functions in `api/`) which keep `API_KEY` in Vercel environment variables and force the configured model.

To deploy again:

```bash
npx vercel --prod
```

The Recoleta font files are local-only (`font/Recoleta/*.otf`, gitignored) and must be present for display typography.

## Project structure

- `App.tsx` — app shell, navigation overlays and action sheets.
- `src/store/appStore.ts` — state, actions, versioned persistence.
- `src/ai/` — API client, agent loop, tool definitions/executor, result card derivation.
- `src/screens/` — recreated Whering screens + AI screens (chat, results drawer, attach sheet, paywall, style profile, packing assistant).
- `src/components/` — shared UI (phone frame, photo renderer, sliding tabs, item sheet, transitions).
- `src/utils/` — weather, packing suggestions, stats, profile prompt formatting, image picker.
- `src/data/fakeData.ts` — English demo wardrobe, outfits and editorial content.
- `docs/` — design system notes and AI tool documentation.

## Known prototype limitations

- Local-only data and demo seeds; no backend, auth or sync.
- API key is used from the client for the prototype and must move behind a server proxy before production.
- Uploaded photos are stored as compressed data URLs in AsyncStorage; production should use object storage.
- Credits/payments are simulated.
- Live View is an animated scripted demo (no real camera/speech/AI live session).
- Purchase decision reports, virtual try-on, multi-item detection and the Chrome extension are not implemented.
