import Constants from 'expo-constants';

import type { ChatMessage } from './types';
import type { ToolDefinition } from './toolDefinitions';

export type { ChatMessage, ToolCall } from './types';

export type AiConfig = {
  endpoint: string;
  apiKey: string;
  model: string;
};

type ExtraAi = Partial<AiConfig>;

export function getAiConfig(): AiConfig {
  const expoExtra = Constants.expoConfig?.extra as { ai?: ExtraAi } | undefined;
  const manifestExtra = (Constants.manifest2 as { extra?: { extra?: { ai?: ExtraAi } } } | null)?.extra?.extra;
  const extra = expoExtra?.ai ?? manifestExtra?.ai ?? {};
  const rawEndpoint = extra.endpoint || 'https://api.oriyaka.com/v1/chat/completions';
  const endpoint = /^https?:\/\//i.test(rawEndpoint) ? rawEndpoint : `https://${rawEndpoint}`;
  return {
    endpoint,
    apiKey: extra.apiKey || '',
    model: extra.model || 'openai/gpt-4o-mini',
  };
}

const CLOTHING_CATEGORIES = ['Tops', 'Bottoms', 'Dresses', 'Shoes', 'Bags', 'Accessories'] as const;

/**
 * Resolves where AI requests should go.
 * - Production web (not localhost) always goes through the same-origin serverless proxy,
 *   so the API key stays on the server and is never bundled in the client.
 * - Local web and native prototypes call the provider directly with the local .env key.
 */
function getAiRequestTarget(kind: 'chat' | 'vision'): {
  url: string;
  headers: Record<string, string>;
  config: AiConfig;
} {
  const config = getAiConfig();
  const isBrowser = typeof window !== 'undefined';
  const host = isBrowser ? window.location.hostname : '';
  const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  if (isBrowser && !isLocalHost) {
    return {
      url: `/api/${kind}`,
      headers: { 'Content-Type': 'application/json' },
      config,
    };
  }
  if (!config.apiKey) {
    throw new Error('AI is not configured: API_KEY is missing from the local .env file.');
  }
  return {
    url: config.endpoint,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    config,
  };
}

const CATEGORY_ALIASES: Record<string, (typeof CLOTHING_CATEGORIES)[number]> = {
  top: 'Tops',
  tops: 'Tops',
  haut: 'Tops',
  hauts: 'Tops',
  shirt: 'Tops',
  bottom: 'Bottoms',
  bottoms: 'Bottoms',
  bas: 'Bottoms',
  pants: 'Bottoms',
  dress: 'Dresses',
  dresses: 'Dresses',
  robe: 'Dresses',
  robes: 'Dresses',
  shoe: 'Shoes',
  shoes: 'Shoes',
  chaussure: 'Shoes',
  chaussures: 'Shoes',
  bag: 'Bags',
  bags: 'Bags',
  sac: 'Bags',
  sacs: 'Bags',
  accessory: 'Accessories',
  accessories: 'Accessories',
  accessoire: 'Accessories',
  accessoires: 'Accessories',
};

function normalizeCategory(raw: unknown): (typeof CLOTHING_CATEGORIES)[number] {
  const value = String(raw ?? '').trim();

  const direct = CLOTHING_CATEGORIES.find((category) => category.toLowerCase() === value.toLowerCase());
  if (direct) return direct;
  const alias = CATEGORY_ALIASES[value.toLowerCase()];
  return alias ?? 'Tops';
}

type ClothingJson = {
  name?: unknown;
  item?: unknown;
  category?: unknown;
  color?: unknown;
  season?: unknown;
  pattern?: unknown;
  material?: unknown;
  brand?: unknown;
  price?: unknown;
};

function extractJsonObject(text: string): ClothingJson | null {
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned) as ClothingJson;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as ClothingJson;
      } catch {
        return null;
      }
    }
    return null;
  }
}

/** Uses the vision-capable chat endpoint to classify an uploaded clothing photo. */
export async function analyzeClothingImage(
  dataUrl: string,
  signal?: AbortSignal,
): Promise<{
  name: string;
  category: string;
  color: string;
  season: string;
  pattern: string;
  material: string;
  brand?: string;
  price?: number;
}> {
  const target = getAiRequestTarget('vision');
  const config = target.config;
  const response = await fetch(target.url, {
    method: 'POST',
    headers: target.headers,
    body: JSON.stringify({
      model: config.model,
      messages: [
        {
          role: 'system',
          content:
            'You classify clothing items for a wardrobe app. Reply ONLY with a JSON object: {"name": string, "category": string, "color": string, "season": string, "pattern": string, "material": string, "brand": string|null, "price": number|null}. ' +
            'The name must be a short English label like a Whering wardrobe item (for example "Red floral dress" or "Cream sneakers"). ' +
            'The category MUST be exactly one of: Tops, Bottoms, Dresses, Shoes, Bags, Accessories. ' +
            'color is a simple English color name (e.g. Black, Beige, Burgundy, White, Blue, Multicolor). ' +
            'season is one of: All seasons, Spring/Summer, Autumn/Winter, Summer, Winter. ' +
            'pattern is a short label such as Solid, Floral, Polka dots, Striped, Graphic, Checked, Denim. ' +
            'material is a short fabric label such as Cotton, Denim, Leather, Wool, Viscose, Velvet, Suede, Polyester. ' +
            'brand is the visible brand name or null; price is the visible price as a number or null.',
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Identify this clothing item and reply with the JSON object only.' },
            { type: 'image_url', image_url: { url: dataUrl } },
          ],
        },
      ],
      max_tokens: 220,
      temperature: 0.2,
    }),
    signal,
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`AI service error (${response.status})`);
  }
  let data: ChatCompletionResponse;
  try {
    data = JSON.parse(text) as ChatCompletionResponse;
  } catch {
    throw new Error('AI service returned invalid JSON.');
  }
  const rawContent = data.choices?.[0]?.message?.content;
  const content =
    typeof rawContent === 'string'
      ? rawContent
      : Array.isArray(rawContent)
        ? (rawContent as RawMessagePart[])
            .map((part) => (part?.type === 'text' ? String(part.text ?? '') : ''))
            .join('')
        : '';
  const parsed = extractJsonObject(content);
  const name =
    typeof parsed?.name === 'string' && parsed.name.trim()
      ? parsed.name.trim()
      : typeof parsed?.item === 'string' && parsed.item.trim()
        ? parsed.item.trim()
        : 'Uploaded piece';
  const clean = (value: unknown, fallback: string) =>
    typeof value === 'string' && value.trim() ? value.trim() : fallback;
  const rawSeason = clean(parsed?.season, 'All seasons');
  const season = /^(All seasons|Spring\/Summer|Autumn\/Winter|Summer|Winter)$/i.test(rawSeason)
    ? rawSeason.replace(/\b\w/g, (char) => char.toUpperCase()).replace('All Seasons', 'All seasons').replace('Spring/Summer', 'Spring/Summer').replace('Autumn/Winter', 'Autumn/Winter')
    : 'All seasons';
  const rawPrice = typeof parsed?.price === 'number' ? parsed.price : Number(parsed?.price);
  const price = Number.isFinite(rawPrice) && rawPrice > 0 ? Math.round(rawPrice * 100) / 100 : undefined;
  return {
    name,
    category: normalizeCategory(parsed?.category),
    color: clean(parsed?.color, 'Unknown'),
    season,
    pattern: clean(parsed?.pattern, 'Solid'),
    material: clean(parsed?.material, 'Unknown'),
    ...(typeof parsed?.brand === 'string' && parsed.brand.trim() ? { brand: parsed.brand.trim() } : {}),
    ...(price !== undefined ? { price } : {}),
  };
}

type RawToolCall = {
  id?: unknown;
  function?: { name?: unknown; arguments?: unknown };
};

type RawMessagePart = { type?: unknown; text?: unknown };

type RawAssistantMessage = {
  content?: unknown;
  tool_calls?: unknown;
};

type ChatCompletionResponse = {
  choices?: Array<{ message?: RawAssistantMessage }>;
};

function normalizeAssistantMessage(raw: RawAssistantMessage): ChatMessage {
  const rawToolCalls = Array.isArray(raw.tool_calls) ? (raw.tool_calls as RawToolCall[]) : [];
  const toolCalls = rawToolCalls.map((call) => ({
    id: String(call.id ?? `call-${Date.now()}`),
    type: 'function' as const,
    function: {
      name: String(call.function?.name ?? ''),
      arguments:
        typeof call.function?.arguments === 'string'
          ? call.function.arguments
          : JSON.stringify(call.function?.arguments ?? {}),
    },
  }));
  const contentParts = Array.isArray(raw.content) ? (raw.content as RawMessagePart[]) : [];
  return {
    role: 'assistant',
    content:
      typeof raw.content === 'string'
        ? raw.content
        : contentParts.length > 0
          ? contentParts.map((part) => (part?.type === 'text' ? String(part.text ?? '') : '')).join('\n')
          : null,
    ...(toolCalls.length > 0 ? { tool_calls: toolCalls } : {}),
  };
}

export async function createChatCompletion(
  messages: ChatMessage[],
  tools: ToolDefinition[],
  signal?: AbortSignal,
): Promise<{ message: ChatMessage; raw: ChatCompletionResponse }> {
  const target = getAiRequestTarget('chat');
  const config = target.config;
  const response = await fetch(target.url, {
    method: 'POST',
    headers: target.headers,
    body: JSON.stringify({
      model: config.model,
      messages,
      tools,
      tool_choice: 'auto',
      temperature: 0.4,
    }),
    signal,
  });
  const text = await response.text();
  if (!response.ok) {
    let detail = text;
    try {
      const parsed = JSON.parse(text);
      detail = parsed?.error?.message ?? parsed?.message ?? text;
    } catch {
      // keep raw text
    }
    throw new Error(`AI service error (${response.status}): ${String(detail).slice(0, 280)}`);
  }
  let data: ChatCompletionResponse;
  try {
    data = JSON.parse(text) as ChatCompletionResponse;
  } catch {
    throw new Error('AI service returned invalid JSON.');
  }
  const rawMessage = data.choices?.[0]?.message;
  if (!rawMessage) throw new Error('AI service returned no message.');
  return { message: normalizeAssistantMessage(rawMessage), raw: data };
}
