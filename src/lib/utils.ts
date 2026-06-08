import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatContextLength(length: number): string {
  if (length >= 1_000_000) return `${(length / 1_000_000).toFixed(0)}M ctx`;
  if (length >= 1_000) return `${(length / 1_000).toFixed(0)}K ctx`;
  return `${length} ctx`;
}

export function formatLatency(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${ms}ms`;
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "…";
}

export function getModelProvider(modelId: string): string {
  if (modelId.startsWith("claude")) return "Anthropic";
  if (modelId.startsWith("openai") || modelId.startsWith("gpt")) return "OpenAI";
  if (modelId.startsWith("deepseek")) return "DeepSeek";
  if (modelId.startsWith("gemini")) return "Google";
  if (modelId.startsWith("minimax")) return "MiniMax";
  if (modelId.startsWith("zai") || modelId.startsWith("glm")) return "Zhiyuan AI";
  if (modelId.startsWith("venice")) return "Venice AI";
  return "Virtuals";
}

export function getProviderColor(provider: string): string {
  const colors: Record<string, string> = {
    Anthropic: "#d97706",
    OpenAI: "#10b981",
    DeepSeek: "#3b82f6",
    Google: "#ef4444",
    MiniMax: "#8b5cf6",
    "Zhiyuan AI": "#06b6d4",
    "Venice AI": "#ec4899",
    Virtuals: "#167D6F",
  };
  return colors[provider] ?? "#167D6F";
}
