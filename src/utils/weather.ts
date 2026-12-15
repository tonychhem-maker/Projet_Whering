export type WeatherDay = {
  date: string;
  tmin: number;
  tmax: number;
  precipitation: number;
  code: number;
  condition: string;
};

export type WeatherForecast = {
  destination: string;
  country?: string;
  latitude: number;
  longitude: number;
  daily: WeatherDay[];
  summary: string;
  source: 'open-meteo';
};

const CONDITION_LABELS: [number[], string][] = [
  [[0], 'Clear sky'],
  [[1, 2], 'Partly cloudy'],
  [[3], 'Overcast'],
  [[45, 48], 'Fog'],
  [[51, 53, 55, 56, 57], 'Drizzle'],
  [[61, 63, 65, 66, 67], 'Rain'],
  [[71, 73, 75, 77], 'Snow'],
  [[80, 81, 82], 'Rain showers'],
  [[85, 86], 'Snow showers'],
  [[95, 96, 99], 'Thunderstorm'],
];

export function describeWeatherCode(code: number): string {
  for (const [codes, label] of CONDITION_LABELS) {
    if (codes.includes(code)) return label;
  }
  return 'Mixed conditions';
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(): string {
  return localDateKey(new Date());
}

export function addDaysKey(base: string, days: number): string {
  const [y, m, d] = base.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

export function formatWeatherSummary(daily: WeatherDay[]): string {
  if (daily.length === 0) return '';
  const mins = daily.map((day) => day.tmin);
  const maxs = daily.map((day) => day.tmax);
  const min = Math.round(Math.min(...mins));
  const max = Math.round(Math.max(...maxs));
  const rainyDays = daily.filter((day) => day.precipitation >= 40 || /Rain|Drizzle|Snow|Thunder/i.test(day.condition)).length;
  const conditions = Array.from(new Set(daily.map((day) => day.condition))).slice(0, 2).join(', ');
  return `${min}–${max}°C · ${rainyDays > 0 ? `${rainyDays} wet day${rainyDays > 1 ? 's' : ''}` : 'dry'} · ${conditions}`;
}

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

type GeocodeResponse = {
  results?: Array<{
    name?: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
};

type ForecastResponse = {
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: number[];
    weather_code?: number[];
  };
};

export async function fetchWeatherForecast(
  destination: string,
  startDate?: string,
  endDate?: string,
  signal?: AbortSignal,
): Promise<WeatherForecast> {
  const place = destination.trim();
  if (!place) throw new Error('Destination is required to fetch a weather forecast.');

  const geoRes = await fetch(
    `${GEO_URL}?name=${encodeURIComponent(place)}&count=1&language=en&format=json`,
    { signal },
  );
  if (!geoRes.ok) throw new Error(`Could not look up destination "${place}" (${geoRes.status}).`);
  const geoData = (await geoRes.json()) as GeocodeResponse;
  const match = Array.isArray(geoData.results) ? geoData.results[0] : null;
  if (!match) throw new Error(`Destination not found: "${place}".`);

  const today = todayKey();
  const maxForecast = addDaysKey(today, 15);
  let fetchStart = startDate && startDate >= today && startDate <= maxForecast ? startDate : today;
  let fetchEnd = endDate && endDate >= today && endDate <= maxForecast ? endDate : addDaysKey(today, 6);
  if (fetchStart > fetchEnd) {
    fetchStart = today;
    fetchEnd = addDaysKey(today, 6);
  }

  const params = new URLSearchParams({
    latitude: String(match.latitude),
    longitude: String(match.longitude),
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code',
    timezone: 'auto',
    start_date: fetchStart,
    end_date: fetchEnd,
  });
  const forecastRes = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
  if (!forecastRes.ok) throw new Error(`Weather service error (${forecastRes.status}).`);
  const data = (await forecastRes.json()) as ForecastResponse;
  const dailyRaw = data.daily ?? {};
  const times: string[] = Array.isArray(dailyRaw.time) ? dailyRaw.time : [];
  const daily: WeatherDay[] = times.map((date, index) => {
    const code = Number(dailyRaw.weather_code?.[index] ?? 0);
    return {
      date,
      tmin: Number(dailyRaw.temperature_2m_min?.[index] ?? 0),
      tmax: Number(dailyRaw.temperature_2m_max?.[index] ?? 0),
      precipitation: Number(dailyRaw.precipitation_probability_max?.[index] ?? 0),
      code,
      condition: describeWeatherCode(code),
    };
  });
  if (daily.length === 0) throw new Error('Weather service returned no forecast days.');

  const label = [match.name, match.country].filter(Boolean).join(', ');
  return {
    destination: label || place,
    country: match.country,
    latitude: match.latitude,
    longitude: match.longitude,
    daily,
    summary: formatWeatherSummary(daily),
    source: 'open-meteo',
  };
}
