"use client";

import { Search, RefreshCw, AlertCircle } from "lucide-react";
import { useState, useMemo } from "react";
import { ModelCard } from "@/components/ModelCard";
import { cn } from "@/lib/utils";
import type { Model } from "@/lib/virtuals-client";

interface ModelsPageProps {
  models: Model[];
  loading: boolean;
  error: string | null;
  onTryInChat: (modelId: string) => void;
  onRefresh: () => void;
}

export function ModelsPage({ models, loading, error, onTryInChat, onRefresh }: ModelsPageProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return models;
    const q = search.toLowerCase();
    return models.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
    );
  }, [models, search]);

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 pt-6 pb-4 border-b border-[#1C2533]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-white">Models</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {loading
                ? "Fetching available models…"
                : `${models.length} models available via compute.virtuals.io`}
            </p>
          </div>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-400 border border-[#1C2533] hover:border-[rgba(59,214,172,0.35)] hover:text-[#3BD6AC] transition-all disabled:opacity-40"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            Refresh
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search models by name, ID, or provider…"
            className="w-full bg-[#0B121E] border border-[#202835] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-600 outline-none focus:border-[#167D6F]/60 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {error ? (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-300">Failed to load models</p>
              <p className="text-xs text-red-400/70 mt-1">{error}</p>
            </div>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl p-5 h-52 animate-pulse border border-[#1C2533]"
                style={{ backgroundColor: "#0B121E", animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-lg bg-slate-800" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-slate-800 rounded w-2/3" />
                    <div className="h-2 bg-slate-800 rounded w-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-2 bg-slate-800 rounded w-full" />
                  <div className="h-2 bg-slate-800 rounded w-5/6" />
                  <div className="h-2 bg-slate-800 rounded w-4/6" />
                </div>
              </div>
            ))}
          </div>
        ) : models.length === 0 && !search ? (
          <div className="flex flex-col items-center justify-center h-64 gap-3" style={{ color: "#363c5a" }}>
            <span style={{ fontSize: "36px", lineHeight: 1, opacity: 0.3 }}>◈</span>
            <p className="text-sm" style={{ color: "#454d6a" }}>Paste your Virtuals API key in the header to discover models</p>
            <a
              href="https://app.virtuals.io/compute"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline underline-offset-2 transition-opacity hover:opacity-70"
              style={{ color: "#3BD6AC" }}
            >
              app.virtuals.io/compute → Compute → API Keys
            </a>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3" style={{ color: "#454d6a" }}>
            <Search className="w-8 h-8 opacity-30" />
            <p className="text-sm">No models match &ldquo;{search}&rdquo;</p>
            <button
              onClick={() => setSearch("")}
              className="text-xs underline underline-offset-2 transition-opacity hover:opacity-70"
              style={{ color: "#3BD6AC" }}
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((model) => (
              <ModelCard key={model.id} model={model} onTryInChat={onTryInChat} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
