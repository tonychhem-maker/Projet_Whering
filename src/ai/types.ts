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

export type ToolResult = { ok: true; data: unknown } | { ok: false; error: string };

export type StoredToolEvent = {
  call_id: string;
  name: string;
  arguments: unknown;
  result: ToolResult;
};

export type AiUiMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  toolEvents?: StoredToolEvent[];
  createdAt: number;
};
