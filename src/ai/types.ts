import type { AppImageKey } from '../components/PhotoVisual';

export type ToolCall = {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
};

export type ChatContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | ChatContentPart[] | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
};

export type ToolResult = { ok: true; data: unknown } | { ok: false; error: string };

export type StoredToolEvent = {
  call_id: string;
  name: string;
  arguments: unknown;
  result: ToolResult;
};

export type ChatAttachment =
  | {
      kind: 'item';
      itemId: string;
      name: string;
      category: string;
      image: AppImageKey;
      customImageUri?: string;
    }
  | {
      kind: 'upload';
      name: string;
      dataUrl: string;
      mimeType: string;
    };

export type AiUiMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Which AI tab produced the message. Plan messages are shown in the Plan tab. */
  scope?: 'free' | 'plan';
  attachment?: ChatAttachment;
  toolEvents?: StoredToolEvent[];
  createdAt: number;
};
