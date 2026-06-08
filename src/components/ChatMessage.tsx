"use client";

import { User, Bot, Copy, Check } from "lucide-react";
import { useState } from "react";
import { cn, formatLatency } from "@/lib/utils";
import type { ChatMessage as ChatMessageType } from "@/lib/virtuals-client";

interface ChatMessageProps {
  message: ChatMessageType;
  latencyMs?: number;
  tokenCount?: number;
}

export function ChatMessage({ message, latencyMs, tokenCount }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={cn("flex gap-3 message-fade-in", isUser ? "flex-row-reverse" : "flex-row")}>
      <div
        className={cn(
          "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
          isUser
            ? "border border-[rgba(59,214,172,0.25)] bg-[rgba(59,214,172,0.08)]"
            : "border border-[#202835]"
        )}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5" style={{ color: "#3BD6AC" }} />
        ) : (
          <Bot className="w-3.5 h-3.5 text-slate-400" />
        )}
      </div>

      <div className={cn("flex flex-col gap-1 max-w-[80%]", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "px-4 py-3 rounded-xl text-sm leading-relaxed whitespace-pre-wrap break-words group relative",
            isUser ? "text-[#E8EDF2]" : "text-[#C8D4DE]"
          )}
          style={isUser
            ? { backgroundColor: "rgba(59,214,172,0.08)", border: "1px solid rgba(59,214,172,0.2)" }
            : { backgroundColor: "#101827", border: "1px solid #202835" }
          }
        >
          {message.content}
          <button
            onClick={handleCopy}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded bg-white/5 hover:bg-white/10"
          >
            {copied ? (
              <Check className="w-3 h-3 text-green-400" />
            ) : (
              <Copy className="w-3 h-3 text-slate-500" />
            )}
          </button>
        </div>

        {!isUser && (latencyMs !== undefined || tokenCount !== undefined) && (
          <div className="flex items-center gap-2 px-1">
            {latencyMs !== undefined && (
              <span className="text-xs text-slate-600 font-mono">{formatLatency(latencyMs)}</span>
            )}
            {latencyMs !== undefined && tokenCount !== undefined && (
              <span className="text-xs text-slate-700">·</span>
            )}
            {tokenCount !== undefined && (
              <span className="text-xs text-slate-600 font-mono">{tokenCount} tok</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex gap-3 message-fade-in">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-slate-700/50 border border-slate-600/30">
        <Bot className="w-3.5 h-3.5 text-slate-400" />
      </div>
      <div className="px-4 py-3 rounded-xl flex items-center gap-1" style={{ backgroundColor: "#101827", border: "1px solid #202835" }}>
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );
}
