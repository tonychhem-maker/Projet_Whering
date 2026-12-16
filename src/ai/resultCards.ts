import type { AppImageKey } from '../components/PhotoVisual';
import type { StoredToolEvent } from './types';
import { isAppImageKey } from '../components/PhotoVisual';
import type { AppState, CommunityFilter, WardrobeItem } from '../store/appStore';

export type ItemLite = {
  id: string;
  name: string;
  category: string;
  image: AppImageKey;
  customImageUri?: string;
  favorite: boolean;
  hidden: boolean;
};

type BaseCard = {
  key: string;
  messageId: string;
  callId: string;
};

export type OutfitCard = BaseCard & {
  kind: 'outfit';
  outfitId: string;
  name: string;
  cover: AppImageKey;
  coverUri?: string;
  items: ItemLite[];
  scheduledDates: string[];
  occasion?: string;
  removed: boolean;
  role: 'created' | 'updated' | 'planned' | 'listed';
};

export type SuggestionCard = BaseCard & {
  kind: 'suggestion';
  title: string;
  items: ItemLite[];
};

export type ItemCard = BaseCard & {
  kind: 'item';
  itemId: string;
  item: ItemLite;
  removed: boolean;
  role: 'added' | 'updated' | 'listed' | 'imported';
};

export type WishlistCard = BaseCard & {
  kind: 'wishlist';
  wishlistId: string;
  name: string;
  image: AppImageKey;
  price?: string;
  url?: string;
  removed: boolean;
  role: 'added' | 'listed';
};

export type EventCard = BaseCard & {
  kind: 'event';
  eventId: string;
  title: string;
  date: string;
  time?: string;
  note?: string;
  removed: boolean;
};

export type SelfieCard = BaseCard & {
  kind: 'selfie';
  date: string;
  image: AppImageKey;
  removed: boolean;
};

export type ThoughtCard = BaseCard & {
  kind: 'thought';
  thoughtId: string;
  headline: string;
  date: string;
  readTime: string;
  excerpt: string;
  author: string;
  image: AppImageKey;
};

export type PostCard = BaseCard & {
  kind: 'post';
  postId: string;
  postType: string;
  author: string;
  accountId: string;
  description: string;
  cover: AppImageKey;
  filter?: CommunityFilter;
  imported: boolean;
};

export type PackingCard = BaseCard & {
  kind: 'packing';
  packingListId: string;
  destination: string;
  startDate: string;
  endDate: string;
  weatherSummary?: string;
  items: ItemLite[];
  packedCount: number;
  removed: boolean;
};

export type ResultCard =
  | OutfitCard
  | SuggestionCard
  | ItemCard
  | WishlistCard
  | EventCard
  | SelfieCard
  | ThoughtCard
  | PostCard
  | PackingCard;

const POST_VISUALS: Record<string, AppImageKey> = {
  'liam-outfit': 'community-outfit-stack',
  'fox-tee': 'wardrobe-white-graphic-tee',
  'sub-srchinito': 'community-outfit-flatlay',
  'sub-bkii': 'community-outfit-flatlay',
  'selfie-mia': 'thoughts-london-fashion',
  'selfie-zoey': 'community-outfit-flatlay',
  moodboard: 'style-moodboard-collage',
};

const POST_META: Record<
  string,
  { postType: string; author: string; accountId: string; description: string; filter: CommunityFilter }
> = {
  'liam-outfit': {
    postType: 'outfit',
    author: 'liamdude619',
    accountId: 'liam',
    description: 'Suggested streetwear outfit.',
    filter: 'Outfits',
  },
  'fox-tee': {
    postType: 'item',
    author: 'liamdude619',
    accountId: 'liam',
    description: 'Downloaded community item.',
    filter: 'Items: All',
  },
  'sub-srchinito': {
    postType: 'style_submission',
    author: 'Srchinito',
    accountId: 'sub-srchinito',
    description: 'A styling submission for Stoleherksubiii.',
    filter: 'Style Submissions: All',
  },
  'sub-bkii': {
    postType: 'style_submission',
    author: 'Bkii',
    accountId: 'sub-bkii',
    description: 'A styling submission for Stoleherksubiii.',
    filter: 'Style Submissions: All',
  },
  'selfie-mia': {
    postType: 'outfit_selfie',
    author: '@miawearing',
    accountId: 'selfie-mia',
    description: 'Outfit selfie by @miawearing.',
    filter: 'Outfit Selfies',
  },
  'selfie-zoey': {
    postType: 'outfit_selfie',
    author: '@zoeyinparis',
    accountId: 'selfie-zoey',
    description: 'Outfit selfie by @zoeyinparis.',
    filter: 'Outfit Selfies',
  },
  moodboard: {
    postType: 'moodboard',
    author: 'WHERING',
    accountId: 'whering',
    description: 'Moodboard collage image.',
    filter: 'Moodboard Images',
  },
};

function asRecord(value: unknown): Record<string, any> | null {
  return value && typeof value === 'object' ? (value as Record<string, any>) : null;
}

function itemFrom(value: unknown, state: AppState, id?: string): ItemLite | null {
  const live = id ? state.items.find((item) => item.id === id) : undefined;
  const raw = live ?? (asRecord(value) as Partial<WardrobeItem> | null);
  if (!raw || typeof (raw as any).id !== 'string') return null;
  const image = (raw as any).image;
  if (!isAppImageKey(image)) return null;
  return {
    id: (raw as any).id,
    name: String((raw as any).name ?? ''),
    category: String((raw as any).category ?? ''),
    image,
    ...(typeof (raw as any).customImageUri === 'string' ? { customImageUri: (raw as any).customImageUri } : {}),
    favorite: Boolean((raw as any).favorite),
    hidden: Boolean((raw as any).hidden),
  };
}

function liveItemsFromIds(ids: string[], state: AppState): ItemLite[] {
  return ids
    .map((id) => itemFrom(null, state, id))
    .filter((item): item is ItemLite => Boolean(item));
}

function outfitCard(
  messageId: string,
  callId: string,
  raw: any,
  state: AppState,
  role: OutfitCard['role'],
  extra?: { occasion?: string; keySuffix?: string },
): OutfitCard | null {
  const rec = asRecord(raw);
  const outfitId = rec?.id ?? rec?.outfitId;
  if (typeof outfitId !== 'string') return null;
  const liveOutfit = state.outfits.find((outfit) => outfit.id === outfitId);
  const fallbackName = typeof rec?.name === 'string' ? rec.name : 'Outfit';
  const rawIds: string[] = Array.isArray(rec?.item_ids)
    ? rec.item_ids.filter((id: unknown): id is string => typeof id === 'string')
    : [];
  const itemIds = liveOutfit?.itemIds ?? rawIds;
  const items =
    itemIds.length > 0
      ? liveItemsFromIds(itemIds, state)
      : Array.isArray(rec?.items)
        ? (rec.items.map((item: unknown) => itemFrom(item, state)).filter(Boolean) as ItemLite[])
        : [];
  const coverValue = liveOutfit?.cover ?? rec?.cover;
  const cover: AppImageKey = isAppImageKey(coverValue) ? coverValue : 'community-outfit-stack';
  const coverUri = liveOutfit?.coverUri ?? (typeof rec?.cover_uri === 'string' ? rec.cover_uri : undefined);
  const scheduledDates = state.plans
    .filter((plan) => plan.outfitId === outfitId)
    .map((plan) => plan.date)
    .sort();
  const planForOccasion = state.plans.find((plan) => plan.outfitId === outfitId && plan.occasion);
  return {
    kind: 'outfit',
    key: `${callId}${extra?.keySuffix ? `-${extra.keySuffix}` : ''}`,
    messageId,
    callId,
    outfitId,
    name: liveOutfit?.name ?? fallbackName,
    cover,
    ...(coverUri ? { coverUri } : {}),
    items,
    scheduledDates,
    occasion: extra?.occasion ?? planForOccasion?.occasion,
    removed: !liveOutfit,
    role,
  };
}

function suggestionCard(
  messageId: string,
  callId: string,
  raw: any,
  state: AppState,
): SuggestionCard | null {
  const rec = asRecord(raw);
  const rawItems: unknown[] = Array.isArray(rec?.items) ? rec.items : [];
  const items = rawItems
    .map((entry) => {
      const entryRecord = asRecord(entry);
      const id = typeof entryRecord?.id === 'string' ? entryRecord.id : undefined;
      return itemFrom(entry, state, id);
    })
    .filter((item): item is ItemLite => Boolean(item));
  if (items.length === 0) return null;
  const title = typeof rec?.title === 'string' && rec.title.trim() ? rec.title.trim() : 'Suggested outfit';
  return {
    kind: 'suggestion',
    key: callId,
    messageId,
    callId,
    title,
    items,
  };
}

function itemCards(
  messageId: string,
  callId: string,
  rawItems: unknown[],
  state: AppState,
  role: ItemCard['role'],
  stateLookup = false,
): ItemCard[] {
  return rawItems
    .map((raw, index) => {
      const rec = asRecord(raw);
      const itemId = rec?.id;
      if (typeof itemId !== 'string') return null;
      const live = state.items.find((item) => item.id === itemId);
      const source = live ?? (stateLookup ? undefined : rec);
      const item = itemFrom(source, state, itemId);
      if (!item) return null;
      return {
        kind: 'item' as const,
        key: `${callId}-${itemId}-${index}`,
        messageId,
        callId,
        itemId,
        item,
        removed: !live,
        role,
      };
    })
    .filter((card): card is ItemCard => Boolean(card));
}

function wishlistCards(
  messageId: string,
  callId: string,
  rawItems: unknown[],
  state: AppState,
  role: WishlistCard['role'],
): WishlistCard[] {
  const cards: WishlistCard[] = [];
  rawItems.forEach((raw, index) => {
    const rec = asRecord(raw);
    const id = rec?.id;
    if (typeof id !== 'string') return;
    const live = state.wishlist.find((entry) => entry.id === id);
    const source = live ?? rec;
    const image = source?.image;
    if (!isAppImageKey(image)) return;
    cards.push({
      kind: 'wishlist',
      key: `${callId}-${id}-${index}`,
      messageId,
      callId,
      wishlistId: id,
      name: String(source?.name ?? ''),
      image,
      ...(source?.price ? { price: String(source.price) } : {}),
      ...(source?.url ? { url: String(source.url) } : {}),
      removed: !live,
      role,
    });
  });
  return cards;
}

function eventCard(messageId: string, callId: string, raw: any, state: AppState): EventCard | null {
  const rec = asRecord(raw);
  const eventId = rec?.id;
  if (typeof eventId !== 'string') return null;
  const live = state.events.find((event) => event.id === eventId);
  const source = live ?? rec;
  return {
    kind: 'event',
    key: callId,
    messageId,
    callId,
    eventId,
    title: String(source?.title ?? 'Event'),
    date: String(source?.date ?? ''),
    time: source?.time ? String(source.time) : undefined,
    note: source?.note ? String(source.note) : undefined,
    removed: !live,
  };
}

function selfieCard(messageId: string, callId: string, raw: any, state: AppState): SelfieCard | null {
  const rec = asRecord(raw);
  const date = rec?.date;
  if (typeof date !== 'string') return null;
  const live = state.selfies.find((selfie) => selfie.date === date);
  const image = live?.image ?? rec?.image;
  if (!isAppImageKey(image)) return null;
  return {
    kind: 'selfie',
    key: callId,
    messageId,
    callId,
    date,
    image,
    removed: !live,
  };
}

function thoughtCard(messageId: string, callId: string, raw: any, index = 0): ThoughtCard | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const id = rec.id;
  if (typeof id !== 'string') return null;
  const image = rec.image;
  if (!isAppImageKey(image)) return null;
  return {
    kind: 'thought',
    key: `${callId}-${id}-${index}`,
    messageId,
    callId,
    thoughtId: id,
    headline: String(rec.headline ?? ''),
    date: String(rec.date ?? ''),
    readTime: String(rec.read_time ?? rec.readTime ?? ''),
    excerpt: String(rec.excerpt ?? ''),
    author: String(rec.author ?? ''),
    image,
  };
}

function postCard(messageId: string, callId: string, raw: any, state: AppState): PostCard | null {
  const rec = asRecord(raw);
  if (!rec) return null;
  const postId = typeof rec.id === 'string' ? rec.id : typeof rec.post_id === 'string' ? rec.post_id : null;
  if (!postId) return null;
  const meta = POST_META[postId];
  const cover = POST_VISUALS[postId] ?? 'community-outfit-stack';
  const filter = (rec?.filter as CommunityFilter | undefined) ?? meta?.filter;
  return {
    kind: 'post',
    key: callId,
    messageId,
    callId,
    postId,
    postType: String(rec?.type ?? meta?.postType ?? 'post'),
    author: String(rec?.author ?? meta?.author ?? 'WHERING'),
    accountId: String(rec?.account_id ?? meta?.accountId ?? postId),
    description: String(rec?.description ?? meta?.description ?? 'Community post'),
    cover,
    filter,
    imported: Boolean(rec?.imported) || state.community.importedItems.includes(postId),
  };
}

function packingCard(
  messageId: string,
  callId: string,
  raw: any,
  state: AppState,
): PackingCard | null {
  const rec = asRecord(raw);
  const id = typeof rec?.id === 'string' ? rec.id : null;
  if (!id) return null;
  const live = state.packingLists.find((list) => list.id === id);
  if (!live) return null;
  const items = live.items
    .map((entry) => state.items.find((item) => item.id === entry.itemId))
    .filter((item): item is WardrobeItem => Boolean(item))
    .map((item) => itemFrom(item, state))
    .filter(Boolean) as ItemLite[];
  return {
    kind: 'packing',
    key: `${callId}-${id}`,
    messageId,
    callId,
    packingListId: id,
    destination: live.destination,
    startDate: live.startDate,
    endDate: live.endDate,
    ...(live.weatherSummary ? { weatherSummary: live.weatherSummary } : {}),
    items,
    packedCount: live.items.filter((entry) => entry.packed).length,
    removed: false,
  };
}

export function deriveResultCards(
  messageId: string,
  toolEvents: StoredToolEvent[] | undefined,
  state: AppState,
): ResultCard[] {
  if (!toolEvents || toolEvents.length === 0) return [];
  const cards: ResultCard[] = [];
  const seenOutfits = new Set<string>();

  for (const event of toolEvents) {
    if (!event.result.ok) continue;
    const data = event.result.data as any;
    const callId = event.call_id;

    const pushOutfit = (card: OutfitCard | null) => {
      if (!card || seenOutfits.has(card.outfitId)) return;
      seenOutfits.add(card.outfitId);
      cards.push(card);
    };

    switch (event.name) {
      case 'create_outfit': {
        pushOutfit(outfitCard(messageId, callId, data, state, 'created'));
        break;
      }
      case 'update_outfit': {
        pushOutfit(outfitCard(messageId, callId, data, state, 'updated'));
        break;
      }
      case 'plan_outfit': {
        const rawOutfit = { ...data?.outfit, occasion: data?.plan?.occasion };
        const card = outfitCard(messageId, callId, rawOutfit, state, 'planned', {
          occasion: data?.plan?.occasion,
          keySuffix: data?.plan?.date,
        });
        pushOutfit(card);
        break;
      }
      case 'suggest_random_outfit':
      case 'suggest_outfit': {
        const card = suggestionCard(messageId, callId, data, state);
        if (card) cards.push(card);
        break;
      }
      case 'list_outfits':
      case 'get_outfit': {
        const outfits = event.name === 'list_outfits' ? (Array.isArray(data?.outfits) ? data.outfits : []) : [data];
        outfits.forEach((outfit: unknown, index: number) => {
          const card = outfitCard(
            messageId,
            callId,
            outfit,
            state,
            'listed',
            event.name === 'list_outfits' ? { keySuffix: `outfit-${index}` } : undefined,
          );
          if (card) cards.push(card);
        });
        break;
      }
      case 'delete_outfit':
      case 'unplan_outfit':
        break;
      case 'add_wardrobe_item': {
        cards.push(...itemCards(messageId, callId, [data], state, 'added'));
        break;
      }
      case 'update_wardrobe_item':
      case 'log_wear': {
        cards.push(...itemCards(messageId, callId, [data?.item ?? data], state, 'updated'));
        break;
      }
      case 'create_packing_list': {
        const card = packingCard(messageId, callId, data?.packing_list ?? data, state);
        if (card) cards.push(card);
        break;
      }
      case 'update_packing_list': {
        const card = packingCard(messageId, callId, data?.packing_list ?? data, state);
        if (card) cards.push(card);
        break;
      }
      case 'list_packing_lists': {
        const lists = Array.isArray(data?.packing_lists) ? data.packing_lists : [];
        for (const list of lists) {
          const card = packingCard(messageId, callId, list, state);
          if (card) cards.push(card);
        }
        break;
      }
      case 'add_community_item_to_wardrobe': {
        cards.push(...itemCards(messageId, callId, [data?.item ?? data], state, 'imported'));
        break;
      }
      case 'get_wardrobe_item': {
        cards.push(...itemCards(messageId, callId, [data], state, 'listed'));
        break;
      }
      case 'list_wardrobe_items': {
        const items = Array.isArray(data?.items) ? data.items : [];
        cards.push(...itemCards(messageId, callId, items, state, 'listed', true));
        break;
      }
      case 'add_wishlist_item': {
        cards.push(...wishlistCards(messageId, callId, [data], state, 'added'));
        break;
      }
      case 'list_wishlist': {
        const items = Array.isArray(data?.items) ? data.items : [];
        cards.push(...wishlistCards(messageId, callId, items, state, 'listed'));
        break;
      }
      case 'add_calendar_event': {
        const card = eventCard(messageId, callId, data, state);
        if (card) cards.push(card);
        break;
      }
      case 'add_day_selfie': {
        const card = selfieCard(messageId, callId, data, state);
        if (card) cards.push(card);
        break;
      }
      case 'get_day': {
        if (data?.plan?.outfit) {
          const card = outfitCard(
            messageId,
            callId,
            { ...data.plan.outfit, occasion: data.plan.occasion },
            state,
            'listed',
            { occasion: data.plan.occasion, keySuffix: data.date },
          );
          if (card) cards.push(card);
        }
        for (const ev of Array.isArray(data?.events) ? data.events : []) {
          const card = eventCard(messageId, callId, ev, state);
          if (card) cards.push({ ...card, key: `${callId}-${card.eventId}` });
        }
        if (data?.selfie) {
          const card = selfieCard(messageId, callId, data.selfie, state);
          if (card) cards.push({ ...card, key: `${callId}-${card.date}` });
        }
        break;
      }
      case 'get_calendar': {
        for (const plan of Array.isArray(data?.plans) ? data.plans : []) {
          const itemIds = Array.isArray(plan.item_ids) ? plan.item_ids : [];
          const card = outfitCard(
            messageId,
            callId,
            {
              id: plan.outfitId,
              name: plan.outfit_name ?? 'Outfit',
              cover: plan.outfit_cover,
              item_ids: itemIds,
              items: liveItemsFromIds(itemIds, state),
            },
            state,
            'listed',
            { occasion: plan.occasion, keySuffix: plan.date },
          );
          if (card) cards.push(card);
        }
        for (const ev of Array.isArray(data?.events) ? data.events : []) {
          const card = eventCard(messageId, callId, ev, state);
          if (card) cards.push({ ...card, key: `${callId}-${card.eventId}` });
        }
        for (const selfie of Array.isArray(data?.selfies) ? data.selfies : []) {
          const card = selfieCard(messageId, callId, selfie, state);
          if (card) cards.push({ ...card, key: `${callId}-${card.date}` });
        }
        break;
      }
      case 'search_thoughts': {
        const thoughts = Array.isArray(data?.thoughts) ? data.thoughts : [];
        thoughts.forEach((thought: unknown, index: number) => {
          const card = thoughtCard(messageId, callId, thought, index);
          if (card) cards.push(card);
        });
        break;
      }
      case 'read_thought': {
        const card = thoughtCard(messageId, callId, data);
        if (card) cards.push(card);
        break;
      }
      case 'list_community_posts': {
        const posts = Array.isArray(data?.posts) ? data.posts : [];
        for (const post of posts) {
          const card = postCard(messageId, callId, post, state);
          if (card) cards.push(card);
        }
        break;
      }
      case 'toggle_like': {
        const card = postCard(messageId, callId, data, state);
        if (card) cards.push(card);
        break;
      }
      default:
        break;
    }
  }

  const hasOutfitCard = cards.some((card) => card.kind === 'outfit' || card.kind === 'suggestion');
  if (hasOutfitCard) {
    return cards.filter((card) => !(card.kind === 'item' && card.role === 'listed'));
  }
  return cards;
}

export function countVisualResults(messageId: string, toolEvents: StoredToolEvent[] | undefined, state: AppState): number {
  return deriveResultCards(messageId, toolEvents, state).length;
}
