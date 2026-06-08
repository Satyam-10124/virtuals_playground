"use client";

import { ExternalLink, MessageSquare, Cpu } from "lucide-react";
import { cn, formatContextLength, getModelProvider, getProviderColor } from "@/lib/utils";
import type { Model } from "@/lib/virtuals-client";

interface ModelCardProps {
  model: Model;
  onTryInChat: (modelId: string) => void;
  isSelected?: boolean;
}

export function ModelCard({ model, onTryInChat, isSelected }: ModelCardProps) {
  const provider = getModelProvider(model.id);
  const providerColor = getProviderColor(provider);

  return (
    <div
      className={cn(
        "glass-card rounded-xl p-5 flex flex-col gap-4 transition-all duration-200",
        "hover:border-[rgba(59,214,172,0.2)] hover:shadow-[0_0_20px_rgba(59,214,172,0.06)]",
        isSelected && "border-[rgba(59,214,172,0.35)] glow-border-teal"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: `${providerColor}18`, border: `1px solid ${providerColor}30` }}
          >
            <Cpu className="w-4 h-4" style={{ color: providerColor }} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white truncate">{model.name}</h3>
            <p className="text-xs font-mono text-slate-500 truncate mt-0.5">{model.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{
              color: providerColor,
              background: `${providerColor}15`,
              border: `1px solid ${providerColor}25`,
            }}
          >
            {provider}
          </span>
        </div>
      </div>

      {model.contextLength > 0 && (
        <div className="flex items-center gap-1.5">
          <ExternalLink className="w-3 h-3 text-slate-600" />
          <span className="text-xs text-slate-500 font-mono">
            {formatContextLength(model.contextLength)}
          </span>
        </div>
      )}

      {model.description && (
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{model.description}</p>
      )}

      <button
        onClick={() => onTryInChat(model.id)}
        className={cn(
          "mt-auto flex items-center justify-center gap-2 w-full py-2 rounded-lg text-xs font-medium",
          "transition-all duration-150"
        )}
        style={{
          color: "#3BD6AC",
          backgroundColor: "rgba(59,214,172,0.08)",
          border: "1px solid rgba(59,214,172,0.2)",
        }}
      >
        <MessageSquare className="w-3.5 h-3.5" />
        Try in Chat
      </button>
    </div>
  );
}
