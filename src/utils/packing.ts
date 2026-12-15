import type { WardrobeItem } from '../store/appStore';
import type { WeatherForecast } from './weather';

type Climate = 'cold' | 'mild' | 'hot';

function climateFromForecast(forecast: WeatherForecast | null): Climate {
  if (!forecast || forecast.daily.length === 0) return 'mild';
  const avgMax =
    forecast.daily.reduce((sum, day) => sum + day.tmax, 0) / forecast.daily.length;
  const avgMin =
    forecast.daily.reduce((sum, day) => sum + day.tmin, 0) / forecast.daily.length;
  if (avgMax <= 15) return 'cold';
  if (avgMin >= 18 || avgMax >= 26) return 'hot';
  return 'mild';
}

function seasonScore(item: WardrobeItem, climate: Climate): number {
  const season = (item.season ?? '').toLowerCase();
  if (climate === 'cold') {
    if (season.includes('winter') || season.includes('autumn')) return 3;
    if (season.includes('all')) return 2;
    if (season.includes('spring')) return 1;
    return 0;
  }
  if (climate === 'hot') {
    if (season.includes('summer') || season.includes('spring')) return 3;
    if (season.includes('all')) return 2;
    if (season.includes('autumn')) return 1;
    return 0;
  }
  if (season.includes('all')) return 3;
  if (season.includes('spring') || season.includes('autumn')) return 2;
  return 1;
}

function pickForCategory(
  pool: WardrobeItem[],
  category: string,
  count: number,
  climate: Climate,
  exclude: Set<string>,
): WardrobeItem[] {
  return pool
    .filter((item) => item.category === category && !exclude.has(item.id))
    .sort((a, b) => {
      const diff = seasonScore(b, climate) - seasonScore(a, climate);
      if (diff !== 0) return diff;
      return (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0);
    })
    .slice(0, count);
}

/**
 * Deterministic packing suggestion based on the weather forecast (or a mild default)
 * and the user's wardrobe metadata. Used by the Packing assistant UI and as a fallback
 * when the AI creates a packing list without explicit item ids.
 */
export function buildPackingSuggestion(
  items: WardrobeItem[],
  forecast: WeatherForecast | null,
  days = 3,
): string[] {
  const available = items.filter((item) => !item.hidden);
  const pool = available.length > 0 ? available : items;
  const climate = climateFromForecast(forecast);
  const tripDays = Math.max(1, Math.min(10, days));
  const chosen: WardrobeItem[] = [];
  const exclude = new Set<string>();
  const add = (picked: WardrobeItem[]) => {
    for (const item of picked) {
      if (exclude.has(item.id)) continue;
      exclude.add(item.id);
      chosen.push(item);
    }
  };

  if (climate === 'hot') {
    add(pickForCategory(pool, 'Dresses', Math.min(2, Math.ceil(tripDays / 2)), climate, exclude));
    add(pickForCategory(pool, 'Tops', Math.min(3, Math.ceil(tripDays / 2) + 1), climate, exclude));
    add(pickForCategory(pool, 'Bottoms', Math.min(2, Math.ceil(tripDays / 2)), climate, exclude));
  } else {
    add(pickForCategory(pool, 'Tops', Math.min(3, Math.ceil(tripDays / 2) + 1), climate, exclude));
    add(pickForCategory(pool, 'Bottoms', Math.min(2, Math.ceil(tripDays / 2)), climate, exclude));
    add(pickForCategory(pool, 'Dresses', Math.min(1, Math.floor(tripDays / 3)), climate, exclude));
  }
  add(pickForCategory(pool, 'Shoes', Math.min(2, tripDays > 1 ? 2 : 1), climate, exclude));
  add(pickForCategory(pool, 'Accessories', 1, climate, exclude));
  add(pickForCategory(pool, 'Bags', 1, climate, exclude));
  return chosen.map((item) => item.id);
}
