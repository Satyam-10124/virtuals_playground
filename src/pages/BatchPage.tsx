"use client";

import { useState } from "react";
import { Play, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { chatCompletion } from "@/lib/virtuals-client";
import { cn, truncate, formatLatency } from "@/lib/utils";
import type { Model } from "@/lib/virtuals-client";

interface BatchResult {
  modelId: string;
  modelName: string;
  status: "pending" | "running" | "pass" | "fail";
  latencyMs?: number;
  response?: string;
  error?: string;
  totalTokens?: number;
}

interface BatchPageProps {
  apiKey: string;
  models: Model[];
}

export function BatchPage({ apiKey, models }: BatchPageProps) {
  const [prompt, setPrompt] = useState("Hello! Reply in exactly one short sentence.");
  const [maxTokens, setMaxTokens] = useState(128);
  const [results, setResults] = useState<BatchResult[]>([]);
  const [running, setRunning] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const passCount = results.filter((r) => r.status === "pass").length;
  const failCount = results.filter((r) => r.status === "fail").length;
  const doneCount = passCount + failCount;
  const avgLatency =
    results
      .filter((r) => r.status === "pass" && r.latencyMs !== undefined)
      .reduce((sum, r) => sum + (r.latencyMs ?? 0), 0) /
    (passCount || 1);

  const runBatch = async () => {
    if (!prompt.trim() || models.length === 0 || running) return;
    setRunning(true);

    const initial: BatchResult[] = models.map((m) => ({
      modelId: m.id,
      modelName: m.name,
      status: "pending",
    }));
    setResults(initial);
    setExpandedRow(null);

    for (let i = 0; i < models.length; i++) {
      const model = models[i];

      setResults((prev) =>
        prev.map((r) => (r.modelId === model.id ? { ...r, status: "running" } : r))
      );

      try {
        const result = await chatCompletion(
          apiKey,
          model.id,
          [{ role: "user", content: prompt.trim() }],
          { maxTokens }
        );

        setResults((prev) =>
          prev.map((r) =>
            r.modelId === model.id
              ? {
                  ...r,
                  status: "pass",
                  latencyMs: result.latencyMs,
                  response: result.content,
                  totalTokens: result.usage?.total_tokens,
                }
              : r
          )
        );
      } catch (err) {
        setResults((prev) =>
          prev.map((r) =>
            r.modelId === model.id
              ? {
                  ...r,
                  status: "fail",
                  error: err instanceof Error ? err.message : "Unknown error",
                }
              : r
          )
        );
      }
    }

    setRunning(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 pt-6 pb-4 border-b border-[#1C2533]">
        <h1 className="text-xl font-bold text-white mb-1">Batch Test</h1>
        <p className="text-sm text-slate-500 mb-4">
          Run a single prompt against all {models.length} models and compare results.
        </p>

        <div className="flex flex-col gap-3">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            disabled={running}
            placeholder="Enter your test prompt…"
            className="w-full bg-[#0B121E] border border-[#202835] rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none resize-none focus:border-[#167D6F]/60 transition-all disabled:opacity-50"
          />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(parseInt(e.target.value) || 128)}
                min={32}
                max={512}
                disabled={running}
                className="w-20 bg-[#0B121E] border border-[#202835] rounded-lg px-2 py-2 text-xs text-white font-mono outline-none focus:border-[#167D6F]/60 transition-all text-center disabled:opacity-50"
                title="Max tokens per request"
              />
              <span className="text-xs text-slate-600">max tokens</span>
            </div>
            <button
              onClick={runBatch}
              disabled={running || models.length === 0 || !prompt.trim()}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all ml-auto",
                "disabled:opacity-40 disabled:cursor-not-allowed",
                running ? "bg-[#0D4A40]" : "bg-[#167D6F] hover:bg-[#1C9383]"
              )}
            >
              <Play className={cn("w-3.5 h-3.5", running && "animate-pulse")} />
              {running ? `${doneCount}/${models.length}` : "Run All"}
            </button>
          </div>
        </div>

        {results.length > 0 && !running && (
          <div className="flex items-center gap-6 mt-4 pt-4 border-t border-[#1C2533]">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" style={{ color: "#3BD6AC" }} />
              <span className="text-sm font-medium" style={{ color: "#3BD6AC" }}>{passCount} passed</span>
            </div>
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-400" />
              <span className="text-sm text-red-300 font-medium">{failCount} failed</span>
            </div>
            {passCount > 0 && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-cyan-300 font-medium">
                  avg {formatLatency(Math.round(avgLatency))}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto">
        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3" style={{ color: "#454d6a" }}>
            {models.length === 0 ? (
              <>
                <span style={{ fontSize: "32px", lineHeight: 1, opacity: 0.25, color: "#3BD6AC" }}>◈</span>
                <p className="text-sm text-center px-6">Paste your API key in the header to load models</p>
              </>
            ) : (
              <>
                <Play className="w-8 h-8 opacity-30" />
                <p className="text-sm text-center px-6">Tap &ldquo;Run All&rdquo; to test all {models.length} models</p>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <table className="hidden md:table w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#1C2533]">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-64">Model</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">Latency</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-20">Tokens</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Response</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => (
                  <>
                    <tr
                      key={result.modelId}
                      className={cn(
                        "border-b border-[#1C2533] transition-colors cursor-pointer",
                        expandedRow === result.modelId ? "bg-[rgba(59,214,172,0.04)]" : "hover:bg-white/[0.02]"
                      )}
                      onClick={() => setExpandedRow((prev) => (prev === result.modelId ? null : result.modelId))}
                    >
                      <td className="px-6 py-3">
                        <p className="font-medium text-slate-200 text-xs">{result.modelName}</p>
                        <p className="text-xs font-mono text-slate-600 mt-0.5 truncate max-w-[200px]">{result.modelId}</p>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={result.status} /></td>
                      <td className="px-4 py-3 font-mono text-xs text-cyan-400">
                        {result.latencyMs !== undefined ? formatLatency(result.latencyMs) : "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{result.totalTokens ?? "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400 truncate max-w-[300px]">
                            {result.status === "pass" && result.response ? truncate(result.response, 80)
                              : result.status === "fail" && result.error ? truncate(result.error, 80)
                              : result.status === "running" ? "Testing…" : "—"}
                          </span>
                          {(result.status === "pass" || result.status === "fail") && (
                            <span className="ml-auto text-slate-600 shrink-0">
                              {expandedRow === result.modelId ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                    {expandedRow === result.modelId && (
                      <tr key={`${result.modelId}-expanded`} className="bg-[#060C18]">
                        <td colSpan={5} className="px-6 py-4">
                          <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-auto">
                            {result.status === "pass" ? result.response : result.error}
                          </pre>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>

            {/* Mobile cards */}
            <div className="md:hidden flex flex-col divide-y divide-[#1C2533]">
              {results.map((result) => (
                <div key={result.modelId}>
                  <button
                    className={cn(
                      "w-full text-left px-4 py-4 transition-colors",
                      expandedRow === result.modelId ? "bg-[rgba(59,214,172,0.04)]" : ""
                    )}
                    onClick={() => setExpandedRow((prev) => (prev === result.modelId ? null : result.modelId))}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-200 truncate">{result.modelName}</p>
                        <p className="text-xs font-mono text-slate-600 mt-0.5 truncate">{result.modelId}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-2">
                        <StatusBadge status={result.status} />
                        {(result.status === "pass" || result.status === "fail") && (
                          expandedRow === result.modelId ? <ChevronUp className="w-3.5 h-3.5 text-slate-600" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
                        )}
                      </div>
                    </div>
                    {result.latencyMs !== undefined && (
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs font-mono text-cyan-400">{formatLatency(result.latencyMs)}</span>
                        {result.totalTokens && <span className="text-xs font-mono text-slate-500">{result.totalTokens} tok</span>}
                      </div>
                    )}
                    {result.status === "pass" && result.response && expandedRow !== result.modelId && (
                      <p className="text-xs text-slate-500 mt-1.5 truncate">{truncate(result.response, 60)}</p>
                    )}
                  </button>
                  {expandedRow === result.modelId && (
                    <div className="px-4 pb-4" style={{ backgroundColor: "#060C18" }}>
                      <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed max-h-40 overflow-auto p-3 rounded-lg" style={{ backgroundColor: "#0B121E", border: "1px solid #202835" }}>
                        {result.status === "pass" ? result.response : result.error}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: BatchResult["status"] }) {
  if (status === "pending")
    return <span className="text-xs text-slate-600 font-mono">pending</span>;
  if (status === "running")
    return (
      <span className="flex items-center gap-1.5 text-xs font-mono" style={{ color: "#3BD6AC" }}>
        <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: "#3BD6AC" }} />
        running
      </span>
    );
  if (status === "pass")
    return (
      <span className="flex items-center gap-1.5 text-xs text-green-400 font-mono">
        <CheckCircle className="w-3.5 h-3.5" style={{ color: "#3BD6AC" }} />
        <span style={{ color: "#3BD6AC" }}>PASS</span>
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 text-xs text-red-400 font-mono">
      <XCircle className="w-3.5 h-3.5" />
      FAIL
    </span>
  );
}
