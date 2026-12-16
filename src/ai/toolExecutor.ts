import { isAppImageKey } from '../components/PhotoVisual';
import {
  THOUGHTS,
  THOUGHT_ARTICLE_BODY,
  OCCASIONS,
} from '../data/fakeData';
import type { ToolResult } from './types';
import {
  addCalendarEvent,
  addCommunityItemToWardrobe,
  addDaySelfie,
  addPackingList,
  addWardrobeItem,
  addWishlistItem,
  consumeAiCredit,
  createOutfit,
  deleteCalendarEvent,
  deleteOutfit,
  deletePackingList,
  deleteWardrobeItem,
  getAppState,
  isDateKey,
  logItemWear,
  navigateTo,
  planOutfit,
  removeWishlistItem,
  resetAppStore,
  setCommunityFilter,
  toggleCommunityFollow,
  toggleCommunityLike,
  unplanOutfit,
  updateOutfit,
  updatePackingList,
  updateStylistProfile,
  updateWardrobeItem,
  type AppState,
  type CommunityFilter,
  type Outfit,
  type PackingList,
  type WardrobeItem,
  type WardrobeItemMetaPatch,
} from '../store/appStore';
import { buildPackingSuggestion } from '../utils/packing';
import { computeWardrobeStats } from '../utils/stats';
import { fetchWeatherForecast, localDateKey } from '../utils/weather';

export type { ToolResult } from './types';

class ToolInputError extends Error {}

function ok(data: unknown): ToolResult {
  return { ok: true, data };
}

function fail(error: unknown): ToolResult {
  return { ok: false, error: error instanceof Error ? error.message : String(error) };
}

function requireString(args: Record<string, unknown>, key: string): string {
  const value = args[key];
  if (typeof value !== 'string' || !value.trim()) throw new ToolInputError(`"${key}" must be a non-empty string.`);
  return value.trim();
}

function optionalString(args: Record<string, unknown>, key: string): string | undefined {
  const value = args[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw new ToolInputError(`"${key}" must be a string.`);
  return value.trim() || undefined;
}

function optionalBoolean(args: Record<string, unknown>, key: string): boolean | undefined {
  const value = args[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'boolean') throw new ToolInputError(`"${key}" must be a boolean.`);
  return value;
}

function optionalImage(args: Record<string, unknown>, key: string) {
  const value = args[key];
  if (value === undefined || value === null) return undefined;
  if (!isAppImageKey(value)) throw new ToolInputError(`"${key}" is not a valid app image key.`);
  return value;
}

function requireStringArray(args: Record<string, unknown>, key: string): string[] {
  const value = args[key];
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
    throw new ToolInputError(`"${key}" must be an array of strings.`);
  }
  return value as string[];
}

function optionalStringArray(args: Record<string, unknown>, key: string): string[] | undefined {
  const value = args[key];
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
    throw new ToolInputError(`"${key}" must be an array of strings.`);
  }
  return (value as string[]).map((entry) => entry.trim()).filter(Boolean);
}

function optionalNumber(args: Record<string, unknown>, key: string): number | undefined {
  const value = args[key];
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ToolInputError(`"${key}" must be a number.`);
  }
  return value;
}

function itemMetaPatchFromArgs(args: Record<string, unknown>): WardrobeItemMetaPatch {
  const patch: WardrobeItemMetaPatch = {};
  const color = optionalString(args, 'color');
  if (color !== undefined) patch.color = color;
  const season = optionalString(args, 'season');
  if (season !== undefined) patch.season = season;
  const pattern = optionalString(args, 'pattern');
  if (pattern !== undefined) patch.pattern = pattern;
  const material = optionalString(args, 'material');
  if (material !== undefined) patch.material = material;
  const brand = optionalString(args, 'brand');
  if (brand !== undefined) patch.brand = brand;
  const price = optionalNumber(args, 'price');
  if (price !== undefined) patch.price = price;
  const purchaseDate = optionalString(args, 'purchase_date');
  if (purchaseDate !== undefined) {
    if (!isDateKey(purchaseDate)) throw new ToolInputError('"purchase_date" must use YYYY-MM-DD.');
    patch.purchaseDate = purchaseDate;
  }
  return patch;
}

function publicItem(item: WardrobeItem) {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    image: item.image,
    favorite: Boolean(item.favorite),
    hidden: Boolean(item.hidden),
    custom_image: Boolean(item.customImageUri),
    ...(item.source ? { source: item.source } : {}),
    color: item.color ?? null,
    season: item.season ?? null,
    pattern: item.pattern ?? null,
    material: item.material ?? null,
    brand: item.brand ?? null,
    price: item.price ?? null,
    purchase_date: item.purchaseDate ?? null,
    wear_count: item.wearCount ?? 0,
    last_worn: item.lastWorn ?? null,
  };
}

function packingListSummary(state: AppState, list: PackingList) {
  return {
    id: list.id,
    destination: list.destination,
    start_date: list.startDate,
    end_date: list.endDate,
    weather_summary: list.weatherSummary ?? null,
    created_at: list.createdAt,
    items: list.items.map((entry) => {
      const item = state.items.find((candidate) => candidate.id === entry.itemId);
      return {
        item_id: entry.itemId,
        packed: entry.packed,
        name: item?.name ?? 'Unknown item',
        category: item?.category ?? null,
      };
    }),
    packed_count: list.items.filter((entry) => entry.packed).length,
    total_count: list.items.length,
  };
}

function outfitSummary(state: AppState, outfit: Outfit) {
  const items = outfit.itemIds
    .map((id) => state.items.find((item) => item.id === id))
    .filter((item): item is WardrobeItem => Boolean(item))
    .map(publicItem);
  return {
    id: outfit.id,
    name: outfit.name,
    cover: outfit.cover,
    cover_uri: outfit.coverUri ?? null,
    item_ids: outfit.itemIds,
    items,
    scheduled_dates: state.plans.filter((plan) => plan.outfitId === outfit.id).map((plan) => plan.date),
  };
}

function pickRandom<T>(list: T[]): T | undefined {
  if (list.length === 0) return undefined;
  return list[Math.floor(Math.random() * list.length)];
}

function buildRandomOutfit(state: AppState) {
  const available = state.items.filter((item) => !item.hidden);
  const pool = available.length > 0 ? available : state.items;
  const byCategory = (categories: string[]) => pool.filter((item) => categories.includes(item.category));
  const top = pickRandom(byCategory(['Tops']));
  const dress = pickRandom(byCategory(['Dresses']));
  const bottom = pickRandom(byCategory(['Bottoms']));
  const shoes = pickRandom(byCategory(['Shoes']));
  const bag = pickRandom(byCategory(['Bags']));
  const chosen: WardrobeItem[] = [];
  const add = (item?: WardrobeItem) => {
    if (item && !chosen.some((existing) => existing.id === item.id)) chosen.push(item);
  };
  const useDress = Boolean(dress) && (!top || !bottom || Math.random() < 0.35);
  if (useDress) {
    add(dress);
  } else {
    add(top);
    add(bottom);
  }
  add(shoes);
  if (bag && chosen.length < 4 && Math.random() < 0.5) add(bag);
  while (chosen.length < Math.min(3, pool.length)) {
    const candidate = pickRandom(pool);
    if (!candidate || chosen.some((item) => item.id === candidate.id)) break;
    chosen.push(candidate);
  }
  return chosen;
}

const COMMUNITY_FILTERS: CommunityFilter[] = [
  'For You',
  'Outfit Selfies',
  'Style Submissions: All',
  'Outfits',
  'Moodboard Images',
  'Items: All',
];

function assertCommunityFilter(value: unknown): CommunityFilter {
  if (typeof value !== 'string' || !COMMUNITY_FILTERS.includes(value as CommunityFilter)) {
    throw new ToolInputError(`Invalid filter. Expected one of: ${COMMUNITY_FILTERS.join(', ')}.`);
  }
  return value as CommunityFilter;
}

function communityPosts(state: AppState, filter?: CommunityFilter) {
  const all = [
    {
      id: 'liam-outfit',
      type: 'outfit',
      author: 'liamdude619',
      account_id: 'liam',
      likes: 12,
      filters: ['For You', 'Outfits'],
      description: 'Suggested streetwear outfit: grey hoodie, black graphic tee, camo cargo pants, sneakers.',
    },
    {
      id: 'fox-tee',
      type: 'item',
      author: 'liamdude619',
      account_id: 'liam',
      likes: 23,
      filters: ['Items: All'],
      description: 'Downloaded community item: cream graphic tee. Can be imported to the wardrobe.',
    },
    {
      id: 'sub-srchinito',
      type: 'style_submission',
      author: 'Srchinito',
      account_id: 'sub-srchinito',
      likes: 0,
      filters: ['Style Submissions: All'],
      description: 'Srchinito styled Stoleherksubiii with a cream knit, dark jeans, leather bag and beige sneakers.',
    },
    {
      id: 'sub-bkii',
      type: 'style_submission',
      author: 'Bkii',
      account_id: 'sub-bkii',
      likes: 0,
      filters: ['Style Submissions: All'],
      description: 'Bkii styled Stoleherksubiii with a leather bag and burgundy dress.',
    },
    {
      id: 'selfie-mia',
      type: 'outfit_selfie',
      author: '@miawearing',
      account_id: 'selfie-mia',
      likes: 48,
      filters: ['Outfit Selfies'],
      description: 'Outfit selfie by @miawearing in London.',
    },
    {
      id: 'selfie-zoey',
      type: 'outfit_selfie',
      author: '@zoeyinparis',
      account_id: 'selfie-zoey',
      likes: 31,
      filters: ['Outfit Selfies'],
      description: 'Outfit selfie by @zoeyinparis.',
    },
    {
      id: 'moodboard',
      type: 'moodboard',
      author: 'WHERING',
      account_id: 'whering',
      likes: 0,
      filters: ['Moodboard Images'],
      description: 'Moodboard collage image.',
    },
  ];
  return all
    .filter((post) => !filter || post.filters.includes(filter))
    .map((post) => ({
      id: post.id,
      type: post.type,
      author: post.author,
      account_id: post.account_id,
      likes: post.likes + (state.community.likes.includes(post.id) ? 1 : 0),
      liked: state.community.likes.includes(post.id),
      followed: state.community.follows.includes(post.account_id),
      description: post.description,
      ...(post.id === 'fox-tee'
        ? { imported: state.community.importedItems.includes('fox-tee') }
        : {}),
    }));
}

export async function executeTool(name: string, rawArgs: unknown): Promise<ToolResult> {
  const args = (rawArgs && typeof rawArgs === 'object' ? rawArgs : {}) as Record<string, unknown>;
  try {
    const state = getAppState();
    switch (name) {
      case 'navigate': {
        const destination = requireString(args, 'destination');
        const styleTab = optionalString(args, 'styleTab');
        if (styleTab && !['dress', 'canvas', 'ai'].includes(styleTab)) {
          throw new ToolInputError('"styleTab" must be dress, canvas or ai.');
        }
        const calendarDay = args.calendarDay;
        if (calendarDay !== undefined && (typeof calendarDay !== 'number' || !Number.isFinite(calendarDay))) {
          throw new ToolInputError('"calendarDay" must be a number.');
        }
        const navigation = navigateTo(destination, {
          styleTab: styleTab as 'dress' | 'canvas' | 'ai' | undefined,
          calendarDay: calendarDay as number | undefined,
        });
        return ok({ navigation });
      }
      case 'list_wardrobe_items': {
        const query = optionalString(args, 'query')?.toLowerCase();
        const category = optionalString(args, 'category');
        const favoritesOnly = optionalBoolean(args, 'favorites_only') ?? false;
        const hiddenOnly = optionalBoolean(args, 'hidden_only') ?? false;
        const items = state.items
          .filter((item) => {
            if (category && item.category.toLowerCase() !== category.toLowerCase()) return false;
            if (favoritesOnly && !item.favorite) return false;
            if (hiddenOnly && !item.hidden) return false;
            if (query && !`${item.name} ${item.category}`.toLowerCase().includes(query)) return false;
            return true;
          })
          .map(publicItem);
        return ok({ count: items.length, items });
      }
      case 'get_wardrobe_item': {
        const itemId = requireString(args, 'item_id');
        const item = state.items.find((entry) => entry.id === itemId);
        if (!item) return fail(`Wardrobe item not found: ${itemId}`);
        return ok(publicItem(item));
      }
      case 'add_wardrobe_item': {
        const name = requireString(args, 'name');
        const category = requireString(args, 'category');
        const image = optionalImage(args, 'image');
        const favorite = optionalBoolean(args, 'favorite');
        const hidden = optionalBoolean(args, 'hidden');
        const meta = itemMetaPatchFromArgs(args);
        const item = addWardrobeItem({
          name,
          category,
          image,
          favorite,
          hidden,
          color: meta.color,
          season: meta.season,
          pattern: meta.pattern,
          material: meta.material,
          brand: meta.brand,
          price: meta.price,
          purchaseDate: meta.purchaseDate,
        });
        return ok(publicItem(item));
      }
      case 'update_wardrobe_item': {
        const itemId = requireString(args, 'item_id');
        const patch: WardrobeItemMetaPatch = { ...itemMetaPatchFromArgs(args) };
        const name = optionalString(args, 'name');
        if (name !== undefined) patch.name = name;
        const category = optionalString(args, 'category');
        if (category !== undefined) patch.category = category;
        const image = optionalImage(args, 'image');
        if (image !== undefined) patch.image = image;
        const favorite = optionalBoolean(args, 'favorite');
        if (favorite !== undefined) patch.favorite = favorite;
        const hidden = optionalBoolean(args, 'hidden');
        if (hidden !== undefined) patch.hidden = hidden;
        const updated = updateWardrobeItem(itemId, patch);
        if (!updated) return fail(`Wardrobe item not found: ${itemId}`);
        return ok(publicItem(updated));
      }
      case 'log_wear': {
        const itemId = requireString(args, 'item_id');
        const date = optionalString(args, 'date') ?? localDateKey(new Date());
        const result = logItemWear(itemId, date);
        return ok({
          item: publicItem(result.item),
          wear_count: result.item.wearCount ?? 0,
          date: result.entry.date,
        });
      }
      case 'delete_wardrobe_item': {
        const itemId = requireString(args, 'item_id');
        const result = deleteWardrobeItem(itemId);
        if (!result.deleted) return fail(`Wardrobe item not found: ${itemId}`);
        return ok({ deleted: true, item_id: itemId, removed_from_outfits: result.removedFromOutfits });
      }
      case 'list_outfits': {
        const outfits = state.outfits.map((outfit) => outfitSummary(state, outfit));
        return ok({ count: outfits.length, outfits });
      }
      case 'get_outfit': {
        const outfitId = requireString(args, 'outfit_id');
        const outfit = state.outfits.find((entry) => entry.id === outfitId);
        if (!outfit) return fail(`Outfit not found: ${outfitId}`);
        return ok(outfitSummary(state, outfit));
      }
      case 'create_outfit': {
        const itemIds = requireStringArray(args, 'item_ids');
        const name = optionalString(args, 'name');
        const cover = optionalImage(args, 'cover');
        const outfit = createOutfit({ name, itemIds, cover });
        return ok(outfitSummary(getAppState(), outfit));
      }
      case 'update_outfit': {
        const outfitId = requireString(args, 'outfit_id');
        const patch: Parameters<typeof updateOutfit>[1] = {};
        const name = optionalString(args, 'name');
        if (name !== undefined) patch.name = name;
        if (args.item_ids !== undefined) patch.itemIds = requireStringArray(args, 'item_ids');
        const cover = optionalImage(args, 'cover');
        if (cover !== undefined) patch.cover = cover;
        const updated = updateOutfit(outfitId, patch);
        if (!updated) return fail(`Outfit not found: ${outfitId}`);
        return ok(outfitSummary(getAppState(), updated));
      }
      case 'delete_outfit': {
        const outfitId = requireString(args, 'outfit_id');
        const deleted = deleteOutfit(outfitId);
        if (!deleted) return fail(`Outfit not found: ${outfitId}`);
        return ok({ deleted: true, outfit_id: outfitId });
      }
      case 'suggest_random_outfit': {
        const items = buildRandomOutfit(state);
        return ok({ items: items.map(publicItem), item_ids: items.map((item) => item.id) });
      }
      case 'suggest_outfit': {
        const itemIds = requireStringArray(args, 'item_ids');
        const uniqueIds = Array.from(new Set(itemIds));
        const items = uniqueIds
          .map((id) => state.items.find((item) => item.id === id))
          .filter((item): item is WardrobeItem => Boolean(item));
        if (items.length === 0) {
          return fail('No valid wardrobe item ids found for this outfit suggestion.');
        }
        const title = optionalString(args, 'title');
        return ok({
          items: items.map(publicItem),
          item_ids: items.map((item) => item.id),
          ...(title ? { title } : {}),
        });
      }
      case 'get_calendar': {
        const month = optionalString(args, 'month');
        if (month && !/^\d{4}-\d{2}$/.test(month)) throw new ToolInputError('"month" must use YYYY-MM.');
        const inScope = (date: string) => !month || date.startsWith(month);
        const plans = state.plans
          .filter((plan) => inScope(plan.date))
          .map((plan) => {
            const outfit = state.outfits.find((entry) => entry.id === plan.outfitId);
            return {
              ...plan,
              outfit_name: outfit?.name ?? null,
              outfit_cover: outfit?.cover ?? null,
              item_ids: outfit?.itemIds ?? [],
            };
          });
        const events = state.events.filter((event) => inScope(event.date));
        const selfies = state.selfies.filter((selfie) => inScope(selfie.date));
        return ok({ month: month ?? null, plans, events, selfies });
      }
      case 'get_day': {
        const date = requireString(args, 'date');
        if (!isDateKey(date)) throw new ToolInputError('"date" must be a valid YYYY-MM-DD date.');
        const plan = state.plans.find((entry) => entry.date === date) ?? null;
        const outfit = plan ? state.outfits.find((entry) => entry.id === plan.outfitId) : undefined;
        const events = state.events.filter((event) => event.date === date);
        const selfie = state.selfies.find((entry) => entry.date === date) ?? null;
        return ok({
          date,
          plan: plan && outfit ? { ...plan, outfit: outfitSummary(state, outfit) } : plan,
          events,
          selfie,
        });
      }
      case 'plan_outfit': {
        const date = requireString(args, 'date');
        const outfitId = requireString(args, 'outfit_id');
        const occasion = optionalString(args, 'occasion');
        const plan = planOutfit(date, outfitId, occasion);
        const outfit = getAppState().outfits.find((entry) => entry.id === outfitId)!;
        return ok({ plan, outfit: outfitSummary(getAppState(), outfit) });
      }
      case 'unplan_outfit': {
        const date = requireString(args, 'date');
        if (!isDateKey(date)) throw new ToolInputError('"date" must be a valid YYYY-MM-DD date.');
        return ok({ date, removed: unplanOutfit(date) });
      }
      case 'add_calendar_event': {
        const date = requireString(args, 'date');
        const title = requireString(args, 'title');
        const time = optionalString(args, 'time');
        const note = optionalString(args, 'note');
        return ok(addCalendarEvent({ date, title, time, note }));
      }
      case 'delete_calendar_event': {
        const eventId = requireString(args, 'event_id');
        const deleted = deleteCalendarEvent(eventId);
        if (!deleted) return fail(`Calendar event not found: ${eventId}`);
        return ok({ deleted: true, event_id: eventId });
      }
      case 'add_day_selfie': {
        const date = requireString(args, 'date');
        const image = optionalImage(args, 'image');
        return ok(addDaySelfie(date, image));
      }
      case 'list_wishlist': {
        return ok({ count: state.wishlist.length, items: state.wishlist });
      }
      case 'add_wishlist_item': {
        const name = requireString(args, 'name');
        const url = optionalString(args, 'url');
        const price = optionalString(args, 'price');
        const image = optionalImage(args, 'image');
        return ok(addWishlistItem({ name, url, price, image }));
      }
      case 'remove_wishlist_item': {
        const wishlistId = requireString(args, 'wishlist_item_id');
        const removed = removeWishlistItem(wishlistId);
        if (!removed) return fail(`Wishlist item not found: ${wishlistId}`);
        return ok({ removed: true, wishlist_item_id: wishlistId });
      }
      case 'search_thoughts': {
        const query = optionalString(args, 'query')?.toLowerCase();
        const thoughts = THOUGHTS.filter((thought) =>
          !query
            ? true
            : `${thought.headline} ${thought.excerpt} ${thought.author}`.toLowerCase().includes(query),
        ).map((thought) => ({
          id: thought.id,
          headline: thought.headline,
          date: thought.date,
          read_time: thought.readTime,
          excerpt: thought.excerpt,
          author: thought.author,
          image: thought.image,
        }));
        return ok({ count: thoughts.length, thoughts });
      }
      case 'read_thought': {
        const thoughtId = requireString(args, 'thought_id');
        const thought = THOUGHTS.find((entry) => entry.id === thoughtId);
        if (!thought) return fail(`Thought not found: ${thoughtId}`);
        return ok({
          id: thought.id,
          headline: thought.headline,
          date: thought.date,
          read_time: thought.readTime,
          excerpt: thought.excerpt,
          author: thought.author,
          image: thought.image,
          body: THOUGHT_ARTICLE_BODY,
        });
      }
      case 'list_community_posts': {
        const filter = args.filter === undefined ? undefined : assertCommunityFilter(args.filter);
        const posts = communityPosts(state, filter);
        return ok({ count: posts.length, posts });
      }
      case 'set_community_filter': {
        const filter = assertCommunityFilter(requireString(args, 'filter'));
        setCommunityFilter(filter);
        return ok({ filter, navigation: getAppState().navigation });
      }
      case 'toggle_like': {
        const postId = requireString(args, 'post_id');
        const liked = toggleCommunityLike(postId);
        return ok({ post_id: postId, liked });
      }
      case 'toggle_follow': {
        const accountId = requireString(args, 'account_id');
        const followed = toggleCommunityFollow(accountId);
        return ok({ account_id: accountId, followed });
      }
      case 'add_community_item_to_wardrobe': {
        const communityItemId = optionalString(args, 'community_item_id') ?? 'fox-tee';
        const result = addCommunityItemToWardrobe(communityItemId);
        return ok({ item: publicItem(result.item), already_imported: result.alreadyImported });
      }
      case 'get_wardrobe_stats': {
        return ok(computeWardrobeStats(state));
      }
      case 'get_weather_forecast': {
        const destination = optionalString(args, 'destination') ?? state.profile.city;
        if (!destination) {
          return fail('No destination provided and no city saved in the style profile.');
        }
        const startDate = optionalString(args, 'start_date');
        const endDate = optionalString(args, 'end_date');
        if (startDate && !isDateKey(startDate)) throw new ToolInputError('"start_date" must use YYYY-MM-DD.');
        if (endDate && !isDateKey(endDate)) throw new ToolInputError('"end_date" must use YYYY-MM-DD.');
        const forecast = await fetchWeatherForecast(destination, startDate, endDate);
        return ok(forecast);
      }
      case 'get_style_profile': {
        return ok({ profile: state.profile });
      }
      case 'update_style_profile': {
        const patch: Record<string, unknown> = {};
        for (const key of ['city', 'morphology', 'colorimetry', 'height', 'budget', 'habits'] as const) {
          const value = optionalString(args, key);
          if (value !== undefined) patch[key] = value;
        }
        const stylePreferences = optionalStringArray(args, 'style_preferences');
        if (stylePreferences !== undefined) patch.stylePreferences = stylePreferences;
        const favoriteColors = optionalStringArray(args, 'favorite_colors');
        if (favoriteColors !== undefined) patch.favoriteColors = favoriteColors;
        const avoidColors = optionalStringArray(args, 'avoid_colors');
        if (avoidColors !== undefined) patch.avoidColors = avoidColors;
        const sizesRaw = args.sizes;
        if (sizesRaw && typeof sizesRaw === 'object') {
          const sizes = sizesRaw as Record<string, unknown>;
          const sizePatch: Record<string, string> = {};
          for (const key of ['top', 'bottom', 'shoes'] as const) {
            const value = sizes[key];
            if (typeof value === 'string' && value.trim()) sizePatch[key] = value.trim();
          }
          patch.sizes = sizePatch;
        }
        const profile = updateStylistProfile(patch as Parameters<typeof updateStylistProfile>[0]);
        return ok({ profile });
      }
      case 'create_packing_list': {
        const destination = requireString(args, 'destination');
        const startDate = requireString(args, 'start_date');
        const endDate = requireString(args, 'end_date');
        if (!isDateKey(startDate) || !isDateKey(endDate)) {
          throw new ToolInputError('"start_date" and "end_date" must use YYYY-MM-DD.');
        }
        if (endDate < startDate) throw new ToolInputError('"end_date" must be after "start_date".');
        const explicitIds = optionalStringArray(args, 'item_ids');
        let forecast = null;
        let weatherError: string | null = null;
        try {
          forecast = await fetchWeatherForecast(destination, startDate, endDate);
        } catch (error) {
          weatherError = error instanceof Error ? error.message : String(error);
        }
        const [sy, sm, sd] = startDate.split('-').map(Number);
        const [ey, em, ed] = endDate.split('-').map(Number);
        const days = Math.max(
          1,
          Math.round(
            (new Date(ey, em - 1, ed).getTime() - new Date(sy, sm - 1, sd).getTime()) / 86400000,
          ) + 1,
        );
        const itemIds =
          explicitIds && explicitIds.length > 0
            ? explicitIds
            : buildPackingSuggestion(state.items, forecast, days);
        const list = addPackingList({
          destination: forecast?.destination ?? destination,
          startDate,
          endDate,
          ...(forecast?.summary ? { weatherSummary: forecast.summary } : {}),
          itemIds,
        });
        return ok({
          packing_list: packingListSummary(getAppState(), list),
          forecast: forecast ? { destination: forecast.destination, summary: forecast.summary, daily: forecast.daily } : null,
          ...(weatherError ? { weather_error: weatherError } : {}),
        });
      }
      case 'list_packing_lists': {
        return ok({
          count: state.packingLists.length,
          packing_lists: state.packingLists.map((list) => packingListSummary(state, list)),
        });
      }
      case 'update_packing_list': {
        const listId = requireString(args, 'packing_list_id');
        const existing = state.packingLists.find((list) => list.id === listId);
        if (!existing) return fail(`Packing list not found: ${listId}`);
        const patch: Parameters<typeof updatePackingList>[1] = {};
        const destination = optionalString(args, 'destination');
        if (destination !== undefined) patch.destination = destination;
        const startDate = optionalString(args, 'start_date');
        if (startDate !== undefined) {
          if (!isDateKey(startDate)) throw new ToolInputError('"start_date" must use YYYY-MM-DD.');
          patch.startDate = startDate;
        }
        const endDate = optionalString(args, 'end_date');
        if (endDate !== undefined) {
          if (!isDateKey(endDate)) throw new ToolInputError('"end_date" must use YYYY-MM-DD.');
          patch.endDate = endDate;
        }
        const addIds = optionalStringArray(args, 'add_item_ids') ?? [];
        const removeIds = optionalStringArray(args, 'remove_item_ids') ?? [];
        const toggleId = optionalString(args, 'toggle_item_id');
        const packedIds = optionalStringArray(args, 'packed_item_ids');
        if (addIds.length > 0 || removeIds.length > 0 || toggleId || packedIds) {
          let items = [...existing.items];
          for (const itemId of addIds) {
            if (state.items.some((item) => item.id === itemId) && !items.some((entry) => entry.itemId === itemId)) {
              items.push({ itemId, packed: false });
            }
          }
          if (removeIds.length > 0) {
            const removeSet = new Set(removeIds);
            items = items.filter((entry) => !removeSet.has(entry.itemId));
          }
          if (toggleId) {
            items = items.map((entry) =>
              entry.itemId === toggleId ? { ...entry, packed: !entry.packed } : entry,
            );
          }
          if (packedIds) {
            const packedSet = new Set(packedIds);
            items = items.map((entry) => ({ ...entry, packed: packedSet.has(entry.itemId) }));
          }
          patch.items = items;
        }
        const updated = updatePackingList(listId, patch);
        if (!updated) return fail(`Packing list not found: ${listId}`);
        return ok({ packing_list: packingListSummary(getAppState(), updated) });
      }
      case 'delete_packing_list': {
        const listId = requireString(args, 'packing_list_id');
        const deleted = deletePackingList(listId);
        if (!deleted) return fail(`Packing list not found: ${listId}`);
        return ok({ deleted: true, packing_list_id: listId });
      }
      case 'get_credits': {
        return ok({ credits: state.ai.credits, unlocked: state.ai.unlocked });
      }
      default:
        return fail(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return fail(error);
  }
}

// Dev/test bridge: lets us exercise every tool from the browser preview without a model.
export function installToolDebugBridge() {
  const globalRef = globalThis as typeof globalThis & {
    __wheringTools?: {
      execute: typeof executeTool;
      getState: typeof getAppState;
      consumeCredit: typeof consumeAiCredit;
      reset: typeof resetAppStore;
      occasions: string[];
    };
  };
  globalRef.__wheringTools = {
    execute: executeTool,
    getState: getAppState,
    consumeCredit: consumeAiCredit,
    reset: resetAppStore,
    occasions: OCCASIONS,
  };
}
