import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { AppImageKey } from '../components/PhotoVisual';
import type { AiUiMessage, ChatMessage, StoredToolEvent } from '../ai/types';
import { FAKE_ITEMS, type FakeItem } from '../data/fakeData';

export type WardrobeItem = FakeItem & {
  /** Data URL / local URI for a piece added from a user-uploaded photo. */
  customImageUri?: string;
};

export type Outfit = {
  id: string;
  name: string;
  itemIds: string[];
  cover: AppImageKey;
  coverUri?: string;
  createdAt: number;
};

export type CalendarPlan = {
  date: string; // YYYY-MM-DD
  outfitId: string;
  occasion?: string;
};

export type CalendarEvent = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  time?: string;
  note?: string;
};

export type DaySelfie = {
  date: string; // YYYY-MM-DD
  image: AppImageKey;
};

export type WishlistItem = {
  id: string;
  name: string;
  url?: string;
  price?: string;
  image: AppImageKey;
};

export type CommunityFilter =
  | 'For You'
  | 'Outfit Selfies'
  | 'Style Submissions: All'
  | 'Outfits'
  | 'Moodboard Images'
  | 'Items: All';

export type CommunityState = {
  filter: CommunityFilter;
  likes: string[];
  follows: string[];
  importedItems: string[];
};

export type TabKey = 'community' | 'agenda' | 'style' | 'wardrobe';
export type StyleTabKey = 'dress' | 'canvas' | 'ai';
export type OverlayKey =
  | 'wishlist'
  | 'stats'
  | 'calendar'
  | 'toile'
  | 'event'
  | 'lookbook'
  | 'addArticles'
  | 'ai'
  | 'profile'
  | 'packing'
  | null;

export type NavigationState = {
  activeTab: TabKey;
  overlay: OverlayKey;
  /** Overlay to restore when closing the current one (e.g. return to AI Stylist). */
  returnOverlay: Exclude<OverlayKey, null> | null;
  styleTab: StyleTabKey;
  calendarInitialDay: number | null;
  wardrobeFocus: { itemId?: string; query?: string; nonce: number } | null;
  agendaFocus: { outfitId: string; nonce: number } | null;
  thoughtDetailId: string | null;
};

export type AiState = {
  credits: number;
  unlocked: boolean;
  messages: AiUiMessage[];
  history: ChatMessage[];
};

export type StylistProfile = {
  city: string;
  morphology: string;
  colorimetry: string;
  height: string;
  sizes: { top: string; bottom: string; shoes: string };
  stylePreferences: string[];
  favoriteColors: string[];
  avoidColors: string[];
  budget: string;
  habits: string;
};

export type PackingListItem = {
  itemId: string;
  packed: boolean;
};

export type PackingList = {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  weatherSummary?: string;
  items: PackingListItem[];
  createdAt: number;
};

export type WearLogEntry = {
  id: string;
  itemId: string;
  date: string;
};

export type AppState = {
  version: number;
  items: WardrobeItem[];
  outfits: Outfit[];
  plans: CalendarPlan[];
  events: CalendarEvent[];
  selfies: DaySelfie[];
  wishlist: WishlistItem[];
  community: CommunityState;
  navigation: NavigationState;
  ai: AiState;
  profile: StylistProfile;
  packingLists: PackingList[];
  wearLog: WearLogEntry[];
};

export const STORE_VERSION = 3;
const STORAGE_KEY = 'whering.appState.v1';
const COMMUNITY_ITEM_TEMPLATE = {
  id: 'community-fox-tee',
  name: 'Foxhound graphic T-shirt',
  category: 'Tops',
  image: 'wardrobe-white-graphic-tee' as AppImageKey,
  source: 'fox-tee',
};

const DEFAULT_IMAGE_BY_CATEGORY: Record<string, AppImageKey> = {
  Tops: 'wardrobe-white-graphic-tee',
  Bottoms: 'wardrobe-black-jeans',
  Dresses: 'wardrobe-burgundy-dress',
  Shoes: 'wardrobe-cream-sneakers',
  Bags: 'wishlist-leather-bag',
  Accessories: 'wishlist-leather-bag',
};

export function createDefaultProfile(): StylistProfile {
  return {
    city: '',
    morphology: '',
    colorimetry: '',
    height: '',
    sizes: { top: '', bottom: '', shoes: '' },
    stylePreferences: [],
    favoriteColors: [],
    avoidColors: [],
    budget: '',
    habits: '',
  };
}

function initialNavigation(): NavigationState {
  return {
    activeTab: 'community',
    overlay: null,
    returnOverlay: null,
    styleTab: 'dress',
    calendarInitialDay: null,
    wardrobeFocus: null,
    agendaFocus: null,
    thoughtDetailId: null,
  };
}

function createInitialWearLog(): WearLogEntry[] {
  const entries: WearLogEntry[] = [];
  FAKE_ITEMS.forEach((item) => {
    if (item.lastWorn) {
      entries.push({ id: `seed-log-${item.id}`, itemId: item.id, date: item.lastWorn });
    }
  });
  return entries;
}

function createInitialState(): AppState {
  return {
    version: STORE_VERSION,
    items: FAKE_ITEMS.map((item) => ({ ...item })),
    outfits: [
      {
        id: 'outfit-street',
        name: 'Streetwear look',
        itemIds: ['i3', 'i5', 'i7', 'i8'],
        cover: 'community-outfit-stack',
        createdAt: 1,
      },
      {
        id: 'outfit-flatlay',
        name: 'Casual chic look',
        itemIds: ['i9', 'i10', 'i13', 'i6'],
        cover: 'community-outfit-flatlay',
        createdAt: 2,
      },
    ],
    plans: [
      { date: '2026-11-03', outfitId: 'outfit-street', occasion: 'Work' },
      { date: '2026-12-02', outfitId: 'outfit-street', occasion: 'Casual' },
      { date: '2026-12-11', outfitId: 'outfit-flatlay', occasion: 'Appointment' },
    ],
    events: [],
    selfies: [{ date: '2026-11-30', image: 'thoughts-london-fashion' }],
    wishlist: [],
    community: { filter: 'For You', likes: [], follows: [], importedItems: [] },
    navigation: initialNavigation(),
    ai: { credits: 5, unlocked: false, messages: [], history: [] },
    profile: createDefaultProfile(),
    packingLists: [],
    wearLog: createInitialWearLog(),
  };
}

let state: AppState = createInitialState();
let hydrated = false;
let persistTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function schedulePersist() {
  if (!hydrated) return;
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    const { navigation: _navigation, ...persisted } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(persisted)).catch(() => {
      // Local persistence is best-effort; the in-memory store keeps working.
    });
  }, 120);
}

function setState(updater: (current: AppState) => AppState) {
  const next = updater(state);
  if (next === state) return;
  state = next;
  emit();
  schedulePersist();
}

export function getAppState(): AppState {
  return state;
}

export function subscribeAppState(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribeAppState, getAppState, getAppState);
}

export async function hydrateAppStore() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<AppState>;
      if (saved && saved.version === STORE_VERSION) {
        state = {
          version: STORE_VERSION,
          items: Array.isArray(saved.items) ? saved.items : state.items,
          outfits: Array.isArray(saved.outfits) ? saved.outfits : state.outfits,
          plans: Array.isArray(saved.plans) ? saved.plans : state.plans,
          events: Array.isArray(saved.events) ? saved.events : state.events,
          selfies: Array.isArray(saved.selfies) ? saved.selfies : state.selfies,
          wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : state.wishlist,
          community: saved.community
            ? {
                filter: saved.community.filter ?? 'For You',
                likes: Array.isArray(saved.community.likes) ? saved.community.likes : [],
                follows: Array.isArray(saved.community.follows) ? saved.community.follows : [],
                importedItems: Array.isArray(saved.community.importedItems)
                  ? saved.community.importedItems
                  : [],
              }
            : state.community,
          navigation: initialNavigation(),
          ai: saved.ai
            ? {
                credits: typeof saved.ai.credits === 'number' ? saved.ai.credits : 5,
                unlocked: Boolean(saved.ai.unlocked),
                messages: Array.isArray(saved.ai.messages) ? saved.ai.messages : [],
                history: Array.isArray(saved.ai.history) ? saved.ai.history : [],
              }
            : state.ai,
          profile: saved.profile
            ? { ...createDefaultProfile(), ...saved.profile, sizes: { ...createDefaultProfile().sizes, ...(saved.profile.sizes ?? {}) } }
            : state.profile,
          packingLists: Array.isArray(saved.packingLists) ? saved.packingLists : [],
          wearLog: Array.isArray(saved.wearLog) ? saved.wearLog : state.wearLog,
        };
        emit();
      }
    }
  } catch {
    // Corrupted or unavailable storage: keep the seeded prototype state.
  } finally {
    hydrated = true;
  }
}

/** Debug/test helper: restore seed data and clear local persistence. */
export async function resetAppStore() {
  state = createInitialState();
  emit();
  if (hydrated) {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}

let idCounter = 0;
export function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function dateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Navigation actions
// ---------------------------------------------------------------------------

export function setActiveTab(tab: TabKey) {
  setState((s) => ({
    ...s,
    navigation: {
      ...s.navigation,
      activeTab: tab,
      overlay: null,
      returnOverlay: null,
      wardrobeFocus: null,
      agendaFocus: null,
      thoughtDetailId: null,
    },
  }));
}

export function setOverlay(overlay: OverlayKey, calendarInitialDay: number | null = null) {
  setState((s) => {
    const current = s.navigation.overlay;
    let nextOverlay: OverlayKey = overlay;
    let nextReturn: Exclude<OverlayKey, null> | null = s.navigation.returnOverlay;
    if (overlay === null) {
      nextOverlay = s.navigation.returnOverlay ?? null;
      nextReturn = null;
    } else if (overlay === 'ai') {
      nextReturn = null;
    } else if (current === 'ai') {
      nextReturn = 'ai';
    } else if (current === null) {
      nextReturn = null;
    }
    return {
      ...s,
      navigation: {
        ...s.navigation,
        overlay: nextOverlay,
        returnOverlay: nextReturn,
        calendarInitialDay: overlay === null ? null : calendarInitialDay,
        wardrobeFocus: null,
        agendaFocus: null,
        thoughtDetailId: null,
      },
    };
  });
}

export function setStyleTab(styleTab: StyleTabKey) {
  setState((s) => ({ ...s, navigation: { ...s.navigation, styleTab } }));
}

export function navigateTo(destination: string, opts: { styleTab?: StyleTabKey; calendarDay?: number } = {}) {
  const overlayMap: Record<string, Exclude<OverlayKey, null>> = {
    wishlist: 'wishlist',
    stats: 'stats',
    calendar: 'calendar',
    toile: 'toile',
    lookbook: 'lookbook',
    add_articles: 'addArticles',
    ai: 'ai',
    event: 'event',
    profile: 'profile',
    packing: 'packing',
  };
  if (destination === 'community' || destination === 'agenda' || destination === 'style' || destination === 'wardrobe') {
    setState((s) => ({
      ...s,
      navigation: {
        ...s.navigation,
        activeTab: destination,
        overlay: null,
        returnOverlay: null,
        calendarInitialDay: null,
        styleTab: opts.styleTab ?? s.navigation.styleTab,
        wardrobeFocus: null,
        agendaFocus: null,
        thoughtDetailId: null,
      },
    }));
    return state.navigation;
  }
  const overlay = overlayMap[destination];
  if (!overlay) throw new Error(`Unknown destination: ${destination}`);
  setState((s) => {
    const current = s.navigation.overlay;
    let nextReturn = s.navigation.returnOverlay;
    if (overlay === 'ai') nextReturn = null;
    else if (current === 'ai') nextReturn = 'ai';
    else if (current === null) nextReturn = null;
    return {
      ...s,
      navigation: {
        ...s.navigation,
        styleTab: opts.styleTab ?? s.navigation.styleTab,
        overlay,
        returnOverlay: nextReturn,
        calendarInitialDay: destination === 'calendar' ? opts.calendarDay ?? null : null,
        wardrobeFocus: null,
        agendaFocus: null,
        thoughtDetailId: null,
      },
    };
  });
  return state.navigation;
}

let focusNonce = 0;

export function focusWardrobeItem(focus: { itemId?: string; query?: string }) {
  focusNonce += 1;
  setState((s) => ({
    ...s,
    navigation: {
      ...s.navigation,
      activeTab: 'wardrobe',
      overlay: null,
      returnOverlay: null,
      agendaFocus: null,
      thoughtDetailId: null,
      wardrobeFocus: { ...focus, nonce: focusNonce },
    },
  }));
}

export function focusOutfitInAgenda(outfitId: string) {
  focusNonce += 1;
  setState((s) => ({
    ...s,
    navigation: {
      ...s.navigation,
      activeTab: 'agenda',
      overlay: null,
      returnOverlay: null,
      wardrobeFocus: null,
      thoughtDetailId: null,
      agendaFocus: { outfitId, nonce: focusNonce },
    },
  }));
}

export function openThoughtDetail(thoughtId: string) {
  setState((s) => ({
    ...s,
    navigation: {
      ...s.navigation,
      activeTab: 'community',
      overlay: null,
      returnOverlay: null,
      wardrobeFocus: null,
      agendaFocus: null,
      thoughtDetailId: thoughtId,
    },
  }));
}

export function closeThoughtDetail() {
  setState((s) => ({
    ...s,
    navigation: { ...s.navigation, thoughtDetailId: null },
  }));
}

// ---------------------------------------------------------------------------
// Wardrobe actions
// ---------------------------------------------------------------------------

export type WardrobeItemInput = {
  name: string;
  category: string;
  image?: AppImageKey;
  customImageUri?: string;
  favorite?: boolean;
  hidden?: boolean;
  source?: string;
  color?: string;
  season?: string;
  pattern?: string;
  material?: string;
  brand?: string;
  price?: number;
  purchaseDate?: string;
  wearCount?: number;
  lastWorn?: string;
};

export type WardrobeItemMetaPatch = Partial<
  Pick<
    WardrobeItem,
    | 'name'
    | 'category'
    | 'image'
    | 'customImageUri'
    | 'favorite'
    | 'hidden'
    | 'color'
    | 'season'
    | 'pattern'
    | 'material'
    | 'brand'
    | 'price'
    | 'purchaseDate'
    | 'wearCount'
    | 'lastWorn'
  >
>;

export function addWardrobeItem(input: WardrobeItemInput): WardrobeItem {
  const category = input.category.trim();
  const name = input.name.trim();
  if (!name) throw new Error('Item name is required.');
  if (!category) throw new Error('Item category is required.');
  const item: WardrobeItem = {
    id: makeId('item'),
    name,
    category,
    image: input.image ?? DEFAULT_IMAGE_BY_CATEGORY[category] ?? 'wardrobe-white-graphic-tee',
    ...(input.customImageUri ? { customImageUri: input.customImageUri } : {}),
    ...(input.favorite !== undefined ? { favorite: input.favorite } : {}),
    ...(input.hidden !== undefined ? { hidden: input.hidden } : {}),
    ...(input.source ? { source: input.source } : {}),
    ...(input.color ? { color: input.color } : {}),
    ...(input.season ? { season: input.season } : {}),
    ...(input.pattern ? { pattern: input.pattern } : {}),
    ...(input.material ? { material: input.material } : {}),
    ...(input.brand ? { brand: input.brand } : {}),
    ...(typeof input.price === 'number' ? { price: input.price } : {}),
    ...(input.purchaseDate ? { purchaseDate: input.purchaseDate } : {}),
    ...(typeof input.wearCount === 'number' ? { wearCount: input.wearCount } : {}),
    ...(input.lastWorn ? { lastWorn: input.lastWorn } : {}),
  };
  setState((s) => ({ ...s, items: [...s.items, item] }));
  return item;
}

export function updateWardrobeItem(
  id: string,
  patch: WardrobeItemMetaPatch,
): WardrobeItem | null {
  const existing = state.items.find((item) => item.id === id);
  if (!existing) return null;
  const updated: WardrobeItem = { ...existing, ...patch };
  setState((s) => ({
    ...s,
    items: s.items.map((item) => (item.id === id ? updated : item)),
  }));
  return updated;
}

export function deleteWardrobeItem(id: string): { deleted: boolean; removedFromOutfits: string[] } {
  if (!state.items.some((item) => item.id === id)) return { deleted: false, removedFromOutfits: [] };
  const removedFromOutfits: string[] = [];
  setState((s) => {
    const nextOutfits = s.outfits
      .map((outfit) => {
        if (!outfit.itemIds.includes(id)) return outfit;
        removedFromOutfits.push(outfit.id);
        return { ...outfit, itemIds: outfit.itemIds.filter((itemId) => itemId !== id) };
      })
      .filter((outfit) => outfit.itemIds.length > 0);
    const validOutfitIds = new Set(nextOutfits.map((outfit) => outfit.id));
    return {
      ...s,
      items: s.items.filter((item) => item.id !== id),
      outfits: nextOutfits,
      plans: s.plans.filter((plan) => validOutfitIds.has(plan.outfitId)),
    };
  });
  return { deleted: true, removedFromOutfits };
}

export function toggleWardrobeFavorite(id: string): WardrobeItem | null {
  const existing = state.items.find((item) => item.id === id);
  if (!existing) return null;
  return updateWardrobeItem(id, { favorite: !existing.favorite });
}

/** Logs one wear for an item (increments wear count and stores a dated wear log entry). */
export function logItemWear(itemId: string, date?: string): { item: WardrobeItem; entry: WearLogEntry } {
  const existing = state.items.find((item) => item.id === itemId);
  if (!existing) throw new Error(`Wardrobe item not found: ${itemId}`);
  const wornDate = date ?? localDateKey(new Date());
  if (!isDateKey(wornDate)) throw new Error('Wear date must use YYYY-MM-DD.');
  const updated: WardrobeItem = {
    ...existing,
    wearCount: (existing.wearCount ?? 0) + 1,
    lastWorn: wornDate,
  };
  const entry: WearLogEntry = { id: makeId('wear'), itemId, date: wornDate };
  setState((s) => ({
    ...s,
    items: s.items.map((item) => (item.id === itemId ? updated : item)),
    wearLog: [...s.wearLog, entry],
  }));
  return { item: updated, entry };
}

function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Stylist profile actions
// ---------------------------------------------------------------------------

export function updateStylistProfile(patch: Partial<StylistProfile>): StylistProfile {
  setState((s) => ({
    ...s,
    profile: {
      ...s.profile,
      ...patch,
      ...(patch.sizes ? { sizes: { ...s.profile.sizes, ...patch.sizes } } : {}),
    },
  }));
  return state.profile;
}

// ---------------------------------------------------------------------------
// Packing assistant actions
// ---------------------------------------------------------------------------

export function addPackingList(input: {
  destination: string;
  startDate: string;
  endDate: string;
  weatherSummary?: string;
  itemIds: string[];
}): PackingList {
  const destination = input.destination.trim();
  if (!destination) throw new Error('Destination is required.');
  if (!isDateKey(input.startDate) || !isDateKey(input.endDate)) {
    throw new Error('Start and end dates must use YYYY-MM-DD.');
  }
  if (input.endDate < input.startDate) throw new Error('End date must be after start date.');
  const validIds = Array.from(new Set(input.itemIds)).filter((id) =>
    state.items.some((item) => item.id === id),
  );
  const list: PackingList = {
    id: makeId('packing'),
    destination,
    startDate: input.startDate,
    endDate: input.endDate,
    ...(input.weatherSummary ? { weatherSummary: input.weatherSummary } : {}),
    items: validIds.map((itemId) => ({ itemId, packed: false })),
    createdAt: Date.now(),
  };
  setState((s) => ({ ...s, packingLists: [list, ...s.packingLists] }));
  return list;
}

export function updatePackingList(
  id: string,
  patch: Partial<Pick<PackingList, 'destination' | 'startDate' | 'endDate' | 'weatherSummary' | 'items'>>,
): PackingList | null {
  const existing = state.packingLists.find((list) => list.id === id);
  if (!existing) return null;
  const updated: PackingList = {
    ...existing,
    ...patch,
    items: patch.items
      ? patch.items.filter((entry) => state.items.some((item) => item.id === entry.itemId))
      : existing.items,
  };
  setState((s) => ({
    ...s,
    packingLists: s.packingLists.map((list) => (list.id === id ? updated : list)),
  }));
  return updated;
}

export function togglePackingItem(listId: string, itemId: string): PackingList | null {
  const existing = state.packingLists.find((list) => list.id === listId);
  if (!existing) return null;
  return updatePackingList(listId, {
    items: existing.items.map((entry) =>
      entry.itemId === itemId ? { ...entry, packed: !entry.packed } : entry,
    ),
  });
}

export function deletePackingList(id: string): boolean {
  const existed = state.packingLists.some((list) => list.id === id);
  if (existed) setState((s) => ({ ...s, packingLists: s.packingLists.filter((list) => list.id !== id) }));
  return existed;
}

// ---------------------------------------------------------------------------
// Outfit actions
// ---------------------------------------------------------------------------

export type OutfitInput = {
  name?: string;
  itemIds: string[];
  cover?: AppImageKey;
  coverUri?: string;
};

export function createOutfit(input: OutfitInput): Outfit {
  const uniqueIds = Array.from(new Set(input.itemIds));
  if (uniqueIds.length === 0) throw new Error('An outfit needs at least one item.');
  const invalid = uniqueIds.filter((id) => !state.items.some((item) => item.id === id));
  if (invalid.length > 0) throw new Error(`Unknown item id(s): ${invalid.join(', ')}`);
  const outfit: Outfit = {
    id: makeId('outfit'),
    name: input.name?.trim() || `Outfit ${state.outfits.length + 1}`,
    itemIds: uniqueIds,
    cover: input.cover ?? 'community-outfit-stack',
    ...(input.coverUri ? { coverUri: input.coverUri } : {}),
    createdAt: Date.now(),
  };
  setState((s) => ({ ...s, outfits: [...s.outfits, outfit] }));
  return outfit;
}

export function updateOutfit(
  id: string,
  patch: Partial<Pick<Outfit, 'name' | 'itemIds' | 'cover' | 'coverUri'>>,
): Outfit | null {
  const existing = state.outfits.find((outfit) => outfit.id === id);
  if (!existing) return null;
  if (patch.itemIds) {
    const uniqueIds = Array.from(new Set(patch.itemIds));
    if (uniqueIds.length === 0) throw new Error('An outfit needs at least one item.');
    const invalid = uniqueIds.filter((itemId) => !state.items.some((item) => item.id === itemId));
    if (invalid.length > 0) throw new Error(`Unknown item id(s): ${invalid.join(', ')}`);
    patch = { ...patch, itemIds: uniqueIds };
  }
  const updated: Outfit = { ...existing, ...patch };
  setState((s) => ({
    ...s,
    outfits: s.outfits.map((outfit) => (outfit.id === id ? updated : outfit)),
  }));
  return updated;
}

export function deleteOutfit(id: string): boolean {
  if (!state.outfits.some((outfit) => outfit.id === id)) return false;
  setState((s) => ({
    ...s,
    outfits: s.outfits.filter((outfit) => outfit.id !== id),
    plans: s.plans.filter((plan) => plan.outfitId !== id),
  }));
  return true;
}

// ---------------------------------------------------------------------------
// Calendar / planning actions
// ---------------------------------------------------------------------------

export function planOutfit(date: string, outfitId: string, occasion?: string): CalendarPlan {
  if (!isDateKey(date)) throw new Error('Invalid date, expected YYYY-MM-DD.');
  if (!state.outfits.some((outfit) => outfit.id === outfitId)) {
    throw new Error(`Unknown outfit id: ${outfitId}`);
  }
  const plan: CalendarPlan = { date, outfitId, ...(occasion ? { occasion } : {}) };
  setState((s) => ({
    ...s,
    plans: [...s.plans.filter((existing) => existing.date !== date), plan],
  }));
  return plan;
}

export function unplanOutfit(date: string): boolean {
  const existed = state.plans.some((plan) => plan.date === date);
  if (existed) setState((s) => ({ ...s, plans: s.plans.filter((plan) => plan.date !== date) }));
  return existed;
}

export function addCalendarEvent(input: {
  date: string;
  title: string;
  time?: string;
  note?: string;
}): CalendarEvent {
  if (!isDateKey(input.date)) throw new Error('Invalid date, expected YYYY-MM-DD.');
  const title = input.title.trim();
  if (!title) throw new Error('Event title is required.');
  const event: CalendarEvent = {
    id: makeId('event'),
    date: input.date,
    title,
    ...(input.time ? { time: input.time } : {}),
    ...(input.note ? { note: input.note } : {}),
  };
  setState((s) => ({ ...s, events: [...s.events, event] }));
  return event;
}

export function deleteCalendarEvent(id: string): boolean {
  const existed = state.events.some((event) => event.id === id);
  if (existed) setState((s) => ({ ...s, events: s.events.filter((event) => event.id !== id) }));
  return existed;
}

export function addDaySelfie(date: string, image: AppImageKey = 'thoughts-london-fashion'): DaySelfie {
  if (!isDateKey(date)) throw new Error('Invalid date, expected YYYY-MM-DD.');
  const selfie: DaySelfie = { date, image };
  setState((s) => ({
    ...s,
    selfies: [...s.selfies.filter((existing) => existing.date !== date), selfie],
  }));
  return selfie;
}

// ---------------------------------------------------------------------------
// Wishlist actions
// ---------------------------------------------------------------------------

export function addWishlistItem(input: {
  name: string;
  url?: string;
  price?: string;
  image?: AppImageKey;
}): WishlistItem {
  const name = input.name.trim();
  if (!name) throw new Error('Wishlist item name is required.');
  const item: WishlistItem = {
    id: makeId('wish'),
    name,
    image: input.image ?? 'wishlist-leather-bag',
    ...(input.url ? { url: input.url } : {}),
    ...(input.price ? { price: input.price } : {}),
  };
  setState((s) => ({ ...s, wishlist: [...s.wishlist, item] }));
  return item;
}

export function removeWishlistItem(id: string): boolean {
  const existed = state.wishlist.some((item) => item.id === id);
  if (existed) setState((s) => ({ ...s, wishlist: s.wishlist.filter((item) => item.id !== id) }));
  return existed;
}

// ---------------------------------------------------------------------------
// Community actions
// ---------------------------------------------------------------------------

export function setCommunityFilter(filter: CommunityFilter) {
  setState((s) => ({
    ...s,
    community: { ...s.community, filter },
    navigation: { ...s.navigation, activeTab: 'community', overlay: null, returnOverlay: null },
  }));
}

export function toggleCommunityLike(postId: string): boolean {
  const liked = state.community.likes.includes(postId);
  setState((s) => ({
    ...s,
    community: {
      ...s.community,
      likes: liked
        ? s.community.likes.filter((id) => id !== postId)
        : [...s.community.likes, postId],
    },
  }));
  return !liked;
}

export function toggleCommunityFollow(accountId: string): boolean {
  const followed = state.community.follows.includes(accountId);
  setState((s) => ({
    ...s,
    community: {
      ...s.community,
      follows: followed
        ? s.community.follows.filter((id) => id !== accountId)
        : [...s.community.follows, accountId],
    },
  }));
  return !followed;
}

export function addCommunityItemToWardrobe(communityItemId = 'fox-tee'): {
  item: WardrobeItem;
  alreadyImported: boolean;
} {
  if (communityItemId !== 'fox-tee') throw new Error(`Unknown community item: ${communityItemId}`);
  const existing = state.items.find((item) => item.source === communityItemId);
  if (existing) return { item: existing, alreadyImported: true };
  const item = addWardrobeItem({ ...COMMUNITY_ITEM_TEMPLATE });
  setState((s) => ({
    ...s,
    community: {
      ...s.community,
      importedItems: Array.from(new Set([...s.community.importedItems, communityItemId])),
    },
  }));
  return { item, alreadyImported: false };
}

// ---------------------------------------------------------------------------
// AI credits actions
// ---------------------------------------------------------------------------

export function consumeAiCredit(): boolean {
  if (state.ai.credits <= 0) return false;
  setState((s) => ({ ...s, ai: { ...s.ai, credits: s.ai.credits - 1 } }));
  return true;
}

export function addAiCredits(amount: number) {
  setState((s) => ({ ...s, ai: { ...s.ai, credits: s.ai.credits + amount } }));
}

export function unlockAiFeatureWithCredits(packCredits: number): number {
  const bonus = state.ai.unlocked ? 0 : 20;
  const newBalance = state.ai.credits + packCredits + bonus;
  setState((s) => ({
    ...s,
    ai: { ...s.ai, credits: newBalance, unlocked: true },
  }));
  return newBalance;
}

// ---------------------------------------------------------------------------
// AI conversation + tool-result actions
// ---------------------------------------------------------------------------

export function appendAiMessage(message: AiUiMessage) {
  setState((s) => ({ ...s, ai: { ...s.ai, messages: [...s.ai.messages, message] } }));
}

export function setAiHistory(history: ChatMessage[]) {
  setState((s) => ({ ...s, ai: { ...s.ai, history } }));
}

export function clearAiConversation() {
  setState((s) => ({ ...s, ai: { ...s.ai, messages: [], history: [] } }));
}

export function replaceAiToolEvent(
  messageId: string,
  callId: string,
  replacement: StoredToolEvent,
) {
  setState((s) => ({
    ...s,
    ai: {
      ...s.ai,
      messages: s.ai.messages.map((message) => {
        if (message.id !== messageId || !message.toolEvents) return message;
        return {
          ...message,
          toolEvents: message.toolEvents.map((event) =>
            event.call_id === callId ? replacement : event,
          ),
        };
      }),
    },
  }));
}

export function removeAiToolEvent(messageId: string, callId: string) {
  setState((s) => ({
    ...s,
    ai: {
      ...s.ai,
      messages: s.ai.messages.map((message) => {
        if (message.id !== messageId || !message.toolEvents) return message;
        return {
          ...message,
          toolEvents: message.toolEvents.filter((event) => event.call_id !== callId),
        };
      }),
    },
  }));
}
