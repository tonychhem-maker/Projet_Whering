import { createChatCompletion, type ChatMessage } from './client';
import { TOOL_DEFINITIONS } from './toolDefinitions';
import { executeTool } from './toolExecutor';
import type { StoredToolEvent } from './types';

export const SYSTEM_PROMPT = [
  "You are the AI Stylist inside Whering, a wardrobe and outfit-planning app.",
  "You can call the app's tools to read and change the user's real data: wardrobe items, outfits, calendar plans/events/selfies, wishlist, community feed and navigation.",
  'Always use the tools for app data and actions instead of inventing item ids, outfits or events.',
  'Before creating an outfit, call list_wardrobe_items to use real item ids and names. Before planning an outfit, make sure the outfit id exists (create_outfit returns it).',
  'After tools run, confirm concretely what changed in one or two short sentences. Do not mention tool names or JSON.',
  'Write plain text only: never use Markdown syntax such as **bold**, headings, bullet asterisks or backticks.',
  'Reply in English by default; if the user writes in another language, reply in that language.',
  "The app calendar is set in November and December 2026; use dates in YYYY-MM-DD format, for example 2026-12-15.",
].join(' ');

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
  maxSteps?: number;
  signal?: AbortSignal;
  onToolStart?: (name: string, args: unknown) => void;
  onToolEvent?: (event: ToolEvent) => void;
  onStatus?: (status: string) => void;
}): Promise<AssistantTurnResult> {
  const history = [...options.history];
  const toolEvents: ToolEvent[] = [];
  const maxSteps = options.maxSteps ?? 6;
  let steps = 0;

  while (steps < maxSteps) {
    const { message } = await createChatCompletion(history, TOOL_DEFINITIONS, options.signal);
    history.push(message);
    const toolCalls = message.tool_calls ?? [];

    if (toolCalls.length === 0) {
      const reply = cleanAssistantText(message.content ?? '');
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
      const result = await executeTool(toolCall.function.name, parsedArgs);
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
