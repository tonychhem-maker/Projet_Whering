import type { AppState, WardrobeItem } from '../store/appStore';
import { addDaysKey, todayKey } from './weather';

export type WardrobeStats = {
  items: number;
  favorites: number;
  hidden: number;
  outfits: number;
  plannedDays: number;
  events: number;
  selfies: number;
  wishlist: number;
  totalValue: number;
  averagePrice: number;
  pricedItems: number;
  totalWears: number;
  itemsWorn: number;
  utilizationPct: number;
  averageWears: number;
  costPerWear: number;
  wearsThisMonth: number;
  mostWorn: {
    id: string;
    name: string;
    category: string;
    image: WardrobeItem['image'];
    customImageUri?: string;
    wearCount: number;
    lastWorn?: string;
  }[];
  neverWorn: {
    id: string;
    name: string;
    category: string;
    image: WardrobeItem['image'];
    customImageUri?: string;
  }[];
  byCategory: { category: string; count: number; value: number }[];
  byColor: { color: string; count: number }[];
  bySeason: { season: string; count: number }[];
  newItems: { count: number; items: WardrobeItem[] };
};

export function computeWardrobeStats(state: AppState): WardrobeStats {
  const items = state.items;
  const pricedItems = items.filter((item) => typeof item.price === 'number' && item.price > 0);
  const totalValue = pricedItems.reduce((sum, item) => sum + (item.price ?? 0), 0);
  const totalWears = items.reduce((sum, item) => sum + (item.wearCount ?? 0), 0);
  const itemsWorn = items.filter((item) => (item.wearCount ?? 0) > 0).length;
  const utilizationPct = items.length > 0 ? Math.round((itemsWorn / items.length) * 100) : 0;
  const averageWears = items.length > 0 ? totalWears / items.length : 0;
  const costPerWear = totalWears > 0 ? totalValue / totalWears : 0;

  const monthPrefix = todayKey().slice(0, 7);
  const wearsThisMonth = state.wearLog.filter((entry) => entry.date.startsWith(monthPrefix)).length;

  const categoryMap = new Map<string, { count: number; value: number }>();
  const colorMap = new Map<string, number>();
  const seasonMap = new Map<string, number>();
  for (const item of items) {
    const cat = categoryMap.get(item.category) ?? { count: 0, value: 0 };
    cat.count += 1;
    cat.value += item.price ?? 0;
    categoryMap.set(item.category, cat);

    const color = item.color?.trim() || 'Unspecified';
    colorMap.set(color, (colorMap.get(color) ?? 0) + 1);
    const season = item.season?.trim() || 'Unspecified';
    seasonMap.set(season, (seasonMap.get(season) ?? 0) + 1);
  }

  const cutoff = addDaysKey(todayKey(), -60);
  const newItems = items.filter((item) => item.purchaseDate && item.purchaseDate >= cutoff);

  const mostWorn = [...items]
    .filter((item) => (item.wearCount ?? 0) > 0)
    .sort((a, b) => (b.wearCount ?? 0) - (a.wearCount ?? 0))
    .slice(0, 5)
    .map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      image: item.image,
      customImageUri: item.customImageUri,
      wearCount: item.wearCount ?? 0,
      lastWorn: item.lastWorn,
    }));

  const neverWorn = items
    .filter((item) => (item.wearCount ?? 0) === 0)
    .map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      image: item.image,
      customImageUri: item.customImageUri,
    }));

  return {
    items: items.length,
    favorites: items.filter((item) => item.favorite).length,
    hidden: items.filter((item) => item.hidden).length,
    outfits: state.outfits.length,
    plannedDays: state.plans.length,
    events: state.events.length,
    selfies: state.selfies.length,
    wishlist: state.wishlist.length,
    totalValue: Math.round(totalValue * 100) / 100,
    averagePrice: pricedItems.length > 0 ? Math.round((totalValue / pricedItems.length) * 100) / 100 : 0,
    pricedItems: pricedItems.length,
    totalWears,
    itemsWorn,
    utilizationPct,
    averageWears: Math.round(averageWears * 10) / 10,
    costPerWear: Math.round(costPerWear * 100) / 100,
    wearsThisMonth,
    mostWorn,
    neverWorn,
    byCategory: Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        count: data.count,
        value: Math.round(data.value * 100) / 100,
      }))
      .sort((a, b) => b.count - a.count),
    byColor: Array.from(colorMap.entries())
      .map(([color, count]) => ({ color, count }))
      .sort((a, b) => b.count - a.count),
    bySeason: Array.from(seasonMap.entries())
      .map(([season, count]) => ({ season, count }))
      .sort((a, b) => b.count - a.count),
    newItems: { count: newItems.length, items: newItems },
  };
}
