"use client";

import { useState } from "react";
import { GitCompare, Send, AlertCircle, Clock, Hash } from "lucide-react";
import { chatCompletion, type ChatMessage } from "@/lib/virtuals-client";
import { cn, formatLatency } from "@/lib/utils";
import type { Model } from "@/lib/virtuals-client";

interface CompareResult {
  content: string;
  latencyMs: number;
  totalTokens?: number;
}

interface ComparePageProps {
  apiKey: string;
  models: Model[];
}

export function ComparePage({ apiKey, models }: ComparePageProps) {
  const [prompt, setPrompt] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [modelA, setModelA] = useState(models[0]?.id ?? "");
  const [modelB, setModelB] = useState(models[1]?.id ?? "");
  const [maxTokens, setMaxTokens] = useState(512);
  const [temperature] = useState(0.7);
  const [mobileTab, setMobileTab] = useState<"A" | "B">("A");

  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [resultA, setResultA] = useState<CompareResult | null>(null);
  const [resultB, setResultB] = useState<CompareResult | null>(null);
  const [errorA, setErrorA] = useState<string | null>(null);
  const [errorB, setErrorB] = useState<string | null>(null);

  const runCompare = async () => {
    if (!prompt.trim() || !modelA || !modelB) return;

    const messages: ChatMessage[] = [];
    if (systemPrompt.trim()) messages.push({ role: "system" as const, content: systemPrompt });
    messages.push({ role: "user" as const, content: prompt.trim() });

    setResultA(null);
    setResultB(null);
    setErrorA(null);
    setErrorB(null);
    setLoadingA(true);
    setLoadingB(true);

    const runModel = async (
      modelId: string,
      setLoading: (v: boolean) => void,
      setResult: (r: CompareResult) => void,
      setError: (e: string) => void
    ) => {
      try {
        const result = await chatCompletion(apiKey, modelId, messages, { maxTokens, temperature });
        setResult({
          content: result.content,
          latencyMs: result.latencyMs,
          totalTokens: result.usage?.total_tokens,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Request failed");
      } finally {
        setLoading(false);
      }
    };

    await Promise.all([
      runModel(modelA, setLoadingA, setResultA, setErrorA),
      runModel(modelB, setLoadingB, setResultB, setErrorB),
    ]);
  };

  const hasResults = resultA || resultB || errorA || errorB;

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 pt-6 pb-4 border-b border-[#1C2533]">
        <div className="flex items-center gap-2 mb-1">
          <GitCompare className="w-4 h-4" style={{ color: "#3BD6AC" }} />
          <h1 className="text-xl font-bold text-white">Compare</h1>
        </div>
        <p className="text-sm text-slate-500 mb-4">
          Send the same prompt to two models and see responses side by side.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <ModelSelector
            label="Model A"
            value={modelA}
            onChange={setModelA}
            models={models}
            accentColor="#3BD6AC"
          />
          <ModelSelector
            label="Model B"
            value={modelB}
            onChange={setModelB}
            models={models}
            accentColor="#22D3C5"
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex gap-3">
            <input
              type="text"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="System prompt (optional)"
              className="flex-1 bg-[#0B121E] border border-[#202835] rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-600 outline-none focus:border-[#167D6F]/60 transition-all"
            />
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(parseInt(e.target.value) || 512)}
                min={64}
                max={2048}
                className="w-20 bg-[#0B121E] border border-[#202835] rounded-lg px-2 py-2 text-xs text-white font-mono outline-none focus:border-[#167D6F]/60 transition-all text-center"
                title="Max tokens"
              />
              <span className="text-xs text-slate-600 shrink-0 hidden sm:inline">max tok</span>
            </div>
          </div>
          <div className="flex gap-3">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  runCompare();
                }
              }}
              rows={2}
              placeholder="Enter your prompt… (⌘↵ to compare)"
              className="flex-1 bg-[#0B121E] border border-[#202835] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none resize-none focus:border-[#167D6F]/60 transition-all"
            />
            <button
              onClick={runCompare}
              disabled={loadingA || loadingB || !prompt.trim() || !modelA || !modelB}
              className={cn(
                "flex items-center gap-2 px-4 rounded-lg text-sm font-semibold text-white transition-all self-start py-2.5 shrink-0",
                "disabled:opacity-40 disabled:cursor-not-allowed",
                loadingA || loadingB ? "bg-[#0D4A40]" : "bg-[#167D6F] hover:bg-[#1C9383]"
              )}
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Compare</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto flex flex-col">
        {!hasResults && !loadingA && !loadingB ? (
          <div className="flex flex-col items-center justify-center h-full gap-3" style={{ color: "#454d6a" }}>
            {models.length === 0 ? (
              <>
                <span style={{ fontSize: "32px", lineHeight: 1, opacity: 0.25, color: "#3BD6AC" }}>◈</span>
                <p className="text-sm text-center px-6">Paste your API key in the header to load models</p>
              </>
            ) : (
              <>
                <GitCompare className="w-8 h-8 opacity-30" />
                <p className="text-sm text-center px-6">Select two models and enter a prompt to compare</p>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Mobile: tab switcher */}
            <div className="md:hidden flex border-b border-[#1C2533] shrink-0">
              {(["A", "B"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setMobileTab(tab)}
                  className="flex-1 py-2.5 text-xs font-semibold transition-all"
                  style={mobileTab === tab
                    ? { color: tab === "A" ? "#3BD6AC" : "#22D3C5", borderBottom: `2px solid ${tab === "A" ? "#3BD6AC" : "#22D3C5"}` }
                    : { color: "#4D6070" }
                  }
                >
                  {tab === "A"
                    ? (models.find((m) => m.id === modelA)?.name ?? "Model A")
                    : (models.find((m) => m.id === modelB)?.name ?? "Model B")}
                </button>
              ))}
            </div>

            {/* Mobile: single panel */}
            <div className="md:hidden flex-1 overflow-auto">
              {mobileTab === "A" ? (
                <ResponsePanel
                  modelId={modelA}
                  modelName={models.find((m) => m.id === modelA)?.name ?? modelA}
                  loading={loadingA}
                  result={resultA}
                  error={errorA}
                  accentColor="#3BD6AC"
                />
              ) : (
                <ResponsePanel
                  modelId={modelB}
                  modelName={models.find((m) => m.id === modelB)?.name ?? modelB}
                  loading={loadingB}
                  result={resultB}
                  error={errorB}
                  accentColor="#22D3C5"
                />
              )}
            </div>

            {/* Desktop: side-by-side */}
            <div className="hidden md:grid grid-cols-2 flex-1 divide-x divide-[#1C2533]">
              <ResponsePanel
                modelId={modelA}
                modelName={models.find((m) => m.id === modelA)?.name ?? modelA}
                loading={loadingA}
                result={resultA}
                error={errorA}
                accentColor="#3BD6AC"
              />
              <ResponsePanel
                modelId={modelB}
                modelName={models.find((m) => m.id === modelB)?.name ?? modelB}
                loading={loadingB}
                result={resultB}
                error={errorB}
                accentColor="#22D3C5"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ModelSelector({
  label,
  value,
  onChange,
  models,
  accentColor,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  models: Model[];
  accentColor: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium" style={{ color: accentColor }}>
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#0B121E] border border-[#202835] rounded-lg px-3 py-2 text-xs text-white outline-none cursor-pointer focus:border-[#167D6F]/60 transition-all font-mono"
        style={{ borderColor: value ? `${accentColor}30` : undefined }}
      >
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function ResponsePanel({
  modelName,
  loading,
  result,
  error,
  accentColor,
}: {
  modelId: string;
  modelName: string;
  loading: boolean;
  result: CompareResult | null;
  error: string | null;
  accentColor: string;
}) {
  return (
    <div className="flex flex-col">
      <div
        className="px-5 py-3 border-b border-[#1C2533] flex items-center justify-between"
        style={{ borderBottomColor: `${accentColor}20` }}
      >
        <div>
          <p className="text-sm font-semibold text-white">{modelName}</p>
          {result && (
            <div className="flex items-center gap-3 mt-0.5">
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Clock className="w-3 h-3" />
                {formatLatency(result.latencyMs)}
              </span>
              {result.totalTokens && (
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Hash className="w-3 h-3" />
                  {result.totalTokens} tok
                </span>
              )}
            </div>
          )}
        </div>
        {result && (
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: accentColor, boxShadow: `0 0 8px ${accentColor}` }}
          />
        )}
      </div>

      <div className="flex-1 overflow-auto p-5">
        {loading ? (
          <div className="flex items-center gap-2 text-slate-500">
            <span className="flex gap-1">
              <span className="typing-dot" style={{ background: accentColor }} />
              <span className="typing-dot" style={{ background: accentColor }} />
              <span className="typing-dot" style={{ background: accentColor }} />
            </span>
            <span className="text-xs">Generating…</span>
          </div>
        ) : error ? (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
            <AlertCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
            <p className="text-xs text-red-300">{error}</p>
          </div>
        ) : result ? (
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
            {result.content}
          </p>
        ) : (
          <p className="text-xs text-slate-600">Response will appear here</p>
        )}
      </div>
    </div>
  );
}
