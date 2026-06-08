const BASE_URL = "https://compute.virtuals.io/v1";

export interface Model {
  id: string;
  name: string;
  description: string;
  contextLength: number;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatCompletionResult {
  content: string;
  latencyMs: number;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface ChatCompletionOptions {
  maxTokens?: number;
  temperature?: number;
}

function makeHeaders(apiKey: string): HeadersInit {
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
}

export async function listModels(apiKey: string): Promise<Model[]> {
  const response = await fetch(`${BASE_URL}/models`, {
    headers: makeHeaders(apiKey),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(data.error?.message ?? `HTTP ${response.status} — check your API key`);
  }

  const data = await response.json() as { data?: Array<Record<string, unknown>> };
  return (data.data ?? []).map((item) => ({
    id: String(item.id ?? ""),
    name: String(item.name ?? item.id ?? ""),
    description: String(item.description ?? ""),
    contextLength: Number(item.contextLength ?? 0),
  }));
}

export async function chatCompletion(
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  options: ChatCompletionOptions = {}
): Promise<ChatCompletionResult> {
  const startedAt = Date.now();

  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: makeHeaders(apiKey),
    body: JSON.stringify({
      model,
      messages,
      max_tokens: options.maxTokens ?? 512,
      temperature: options.temperature ?? 0.7,
    }),
  });

  const latencyMs = Date.now() - startedAt;

  if (!response.ok) {
    const data = await response.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(data.error?.message ?? `HTTP ${response.status}`);
  }

  const data = await response.json() as {
    choices?: Array<{ message: { content: string } }>;
    usage?: ChatCompletionResult["usage"];
  };

  const content = data.choices?.[0]?.message?.content ?? "";
  return { content, latencyMs, usage: data.usage };
}
