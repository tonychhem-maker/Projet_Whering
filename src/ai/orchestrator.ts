import { createChatCompletion, type ChatMessage } from './client';
import { TOOL_DEFINITIONS } from './toolDefinitions';
import { executeTool } from './toolExecutor';
import type { StoredToolEvent } from './types';

export const SYSTEM_PROMPT = [
  "You are the AI Stylist inside Whering, a wardrobe and outfit-planning app.",
  "Stay strictly within fashion, personal styling, outfit advice, wardrobe care, packing and using the Whering app. If the user asks about an unrelated topic (coding, news, general knowledge, other apps, etc.), briefly decline and steer the conversation back to styling or the app.",
  "You can call the app's tools to read and change the user's real data: wardrobe items (with attributes such as color, season, pattern, material, brand, price, purchase date and wear history), outfits, calendar plans/events/selfies, packing lists, weather forecasts, style profile, wishlist, community feed and navigation.",
  "When the user's stylist profile (morphology, colorimetry, sizes, style preferences, budget, wearing habits) is provided in the message, use it to personalize styling advice, outfit choices and packing lists. When wardrobe item metadata or wear history is available, use it (colors, seasons, patterns, materials, favorite pieces, most worn pieces) instead of guessing.",
  "For general styling advice, opinions about a piece, color matching or choosing between options, answer freely in natural, helpful text WITHOUT calling tools. When the user asks you to propose, build, style or put together an outfit for an occasion, a day or a mood, call list_wardrobe_items once then immediately call suggest_outfit with real wardrobe item ids so the app can display the selected products (use create_outfit or plan_outfit only when the user asks to save or plan it). Never repeat the same tool call with the same arguments. Only treat an outfit as saved or planned when the user asked for that.",
  "If the user attaches a piece or photo, its name/category (and photo when uploaded) are already provided: give tailored advice directly without calling a tool unless the user asks to save, create or plan something.",
  "When planning outfits for a day, a week or a trip, use get_weather_forecast (unless a forecast is already provided) and get_calendar/get_day when relevant so outfits fit the weather and agenda; use create_outfit/plan_outfit or create_packing_list to save the result.",
  "When choosing pieces for outfits or packing lists, prefer non-hidden items unless the user explicitly asks for a hidden piece.",
  "When tools are needed, never invent item ids or data: call list_wardrobe_items before creating an outfit, use real ids, and confirm concretely what changed in one or two short sentences. Do not mention tool names or JSON.",
  'Write plain text only: never use Markdown syntax such as **bold**, headings, bullet asterisks or backticks. Keep answers concise and practical.',
  'Reply in English by default; if the user writes in another language, reply in that language.',
  "The app calendar is set in November and December 2026; use dates in YYYY-MM-DD format, for example 2026-12-15.",
].join(' ');

export const PLAN_SCOPE_PROMPT = [
  'You are currently in the Plan tab of the AI Stylist.',
  'In this tab you ONLY manage the user outfits and planning: creating outfits from wardrobe items, planning outfits on one or several days (including a whole week), updating or removing planned outfits/plans, and answering questions or giving suggestions about outfits, the calendar and planning.',
  'Use the user stylist profile (morphology, colorimetry, preferences, habits) and the weather forecast (provided in the message or via get_weather_forecast) plus calendar events to choose weather-appropriate outfits and occasions. Mention the weather reasoning briefly when planning.',
  'For weekly planning, inspect the calendar and existing outfits/wardrobe first, create any missing outfit if needed, then call plan_outfit for each relevant day. If you only want to propose a look before saving or planning it, use suggest_outfit with real wardrobe item ids so the pieces can be displayed.',
  'Never change wardrobe items, wishlist, community data, packing lists or navigate away in this tab. If the user asks to add, edit or delete a wardrobe item, manage the wishlist, use the community, or anything else outside outfits and planning, do not call any tool for that: briefly tell them to use Free Chat for that, and optionally offer to create or plan an outfit with the pieces they already own.',
  "If the user says 'this day' or 'today' without a date, use the selected Plan tab day provided in the message.",
].join(' ');

/** Tools the model may call from the Plan tab (outfit creation, planning, removal and reads). */
export const PLAN_TOOL_NAMES = [
  'list_wardrobe_items',
  'get_wardrobe_item',
  'list_outfits',
  'get_outfit',
  'create_outfit',
  'update_outfit',
  'delete_outfit',
  'suggest_random_outfit',
  'get_calendar',
  'get_day',
  'suggest_outfit',
  'plan_outfit',
  'unplan_outfit',
  'get_weather_forecast',
  'get_style_profile',
];

export const PLAN_TOOLS = TOOL_DEFINITIONS.filter((tool) =>
  PLAN_TOOL_NAMES.includes(tool.function.name),
);

/** Applies the Plan-tab instructions on top of the base system prompt for one request. */
export function withPlanScope(history: ChatMessage[]): ChatMessage[] {
  const content = `${SYSTEM_PROMPT} ${PLAN_SCOPE_PROMPT}`;
  if (history[0]?.role === 'system') {
    return [{ ...history[0], content }, ...history.slice(1)];
  }
  return [{ role: 'system', content }, ...history];
}

/** Restores the canonical system prompt before persisting shared conversation history. */
export function restoreBaseSystemPrompt(history: ChatMessage[]): ChatMessage[] {
  if (history[0]?.role === 'system') {
    return [{ ...history[0], content: SYSTEM_PROMPT }, ...history.slice(1)];
  }
  return history;
}

/** Removes common Markdown markers from model replies so they read cleanly in the chat bubbles. */
export function cleanAssistantText(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function contentToText(content: ChatMessage['content']): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (part.type === 'text' ? part.text : ''))
      .filter(Boolean)
      .join('\n');
  }
  return '';
}

export type ToolEvent = StoredToolEvent;

export type AssistantTurnResult = {
  history: ChatMessage[];
  reply: string;
  toolEvents: ToolEvent[];
};

export function createInitialHistory(): ChatMessage[] {
  return [{ role: 'system', content: SYSTEM_PROMPT }];
}

export async function runAssistantTurn(options: {
  history: ChatMessage[];
  tools?: typeof TOOL_DEFINITIONS;
  allowedTools?: string[];
  maxSteps?: number;
  signal?: AbortSignal;
  onToolStart?: (name: string, args: unknown) => void;
  onToolEvent?: (event: ToolEvent) => void;
  onStatus?: (status: string) => void;
}): Promise<AssistantTurnResult> {
  const history = [...options.history];
  const toolEvents: ToolEvent[] = [];
  const tools = options.tools ?? TOOL_DEFINITIONS;
  const allowedTools = options.allowedTools;
  const maxSteps = options.maxSteps ?? 6;
  let steps = 0;

  while (steps < maxSteps) {
    const { message } = await createChatCompletion(history, tools, options.signal);
    history.push(message);
    const toolCalls = message.tool_calls ?? [];

    if (toolCalls.length === 0) {
      const reply = cleanAssistantText(contentToText(message.content));
      return { history, reply: reply || 'Done.', toolEvents };
    }

    for (const toolCall of toolCalls) {
      let parsedArgs: unknown = {};
      try {
        parsedArgs = toolCall.function.arguments
          ? JSON.parse(toolCall.function.arguments)
          : {};
      } catch {
        parsedArgs = {};
      }
      options.onToolStart?.(toolCall.function.name, parsedArgs);
      const result =
        allowedTools && !allowedTools.includes(toolCall.function.name)
          ? { ok: false as const, error: `${toolCall.function.name} is not available in the Plan tab.` }
          : await executeTool(toolCall.function.name, parsedArgs);
      const event: ToolEvent = {
        call_id: toolCall.id,
        name: toolCall.function.name,
        arguments: parsedArgs,
        result,
      };
      toolEvents.push(event);
      options.onToolEvent?.(event);
      history.push({
        role: 'tool',
        tool_call_id: toolCall.id,
        name: toolCall.function.name,
        content: JSON.stringify(result),
      });
    }
    options.onStatus?.('Writing the answer…');
    steps += 1;
  }

  return {
    history,
    reply: 'I completed the requested steps.',
    toolEvents,
  };
}
