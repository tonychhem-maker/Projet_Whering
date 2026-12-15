import { createChatCompletion, type ChatMessage } from './client';
import { TOOL_DEFINITIONS } from './toolDefinitions';
import { executeTool } from './toolExecutor';
import type { StoredToolEvent } from './types';

export const SYSTEM_PROMPT = [
  "You are the AI Stylist inside Whering, a wardrobe and outfit-planning app.",
  "Stay strictly within fashion, personal styling, outfit advice, wardrobe care and using the Whering app. If the user asks about an unrelated topic (coding, news, general knowledge, other apps, etc.), briefly decline and steer the conversation back to styling or the app.",
  "You can call the app's tools to read and change the user's real data: wardrobe items, outfits, calendar plans/events/selfies, wishlist, community feed and navigation.",
  "For general styling advice, opinions about a piece, color matching, outfit ideas or choosing between options, answer freely in natural, helpful text WITHOUT calling tools and WITHOUT forcing an outfit creation, planning or result cards. Use tools only when the request needs the user's actual app data or an app action.",
  "If the user attaches a piece or photo, its name/category (and photo when uploaded) are already provided: give tailored advice directly without calling a tool unless the user asks to save, create or plan something.",
  "When tools are needed, never invent item ids or data: call list_wardrobe_items before creating an outfit, use real ids, and confirm concretely what changed in one or two short sentences. Do not mention tool names or JSON.",
  'Write plain text only: never use Markdown syntax such as **bold**, headings, bullet asterisks or backticks. Keep answers concise and practical.',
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
