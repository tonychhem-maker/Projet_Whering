import Constants from 'expo-constants';

import type { ToolDefinition } from './toolDefinitions';

export type ToolCall = {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
};

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
};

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

function normalizeAssistantMessage(raw: any): ChatMessage {
  const toolCalls = Array.isArray(raw?.tool_calls)
    ? raw.tool_calls.map((call: any) => ({
        id: String(call.id ?? `call-${Date.now()}`),
        type: 'function' as const,
        function: {
          name: String(call.function?.name ?? ''),
          arguments:
            typeof call.function?.arguments === 'string'
              ? call.function.arguments
              : JSON.stringify(call.function?.arguments ?? {}),
        },
      }))
    : undefined;
  return {
    role: 'assistant',
    content: typeof raw?.content === 'string' ? raw.content : null,
    ...(toolCalls && toolCalls.length > 0 ? { tool_calls: toolCalls } : {}),
  };
}

export async function createChatCompletion(
  messages: ChatMessage[],
  tools: ToolDefinition[],
  signal?: AbortSignal,
): Promise<{ message: ChatMessage; raw: any }> {
  const config = getAiConfig();
  if (!config.apiKey) {
    throw new Error('AI is not configured: API_KEY is missing from the local .env file.');
  }
  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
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
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('AI service returned invalid JSON.');
  }
  const rawMessage = data?.choices?.[0]?.message;
  if (!rawMessage) throw new Error('AI service returned no message.');
  return { message: normalizeAssistantMessage(rawMessage), raw: data };
}
