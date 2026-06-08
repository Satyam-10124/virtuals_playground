"use client";

import { useState } from "react";
import { Eye, EyeOff, ArrowRight, Zap, Layers, Code2, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ApiKeyGateProps {
  onSubmit: (key: string) => void;
}

const features = [
  { icon: Layers, label: "14 frontier models", desc: "Claude, GPT-5.5, DeepSeek, Gemini & more" },
  { icon: Zap, label: "Live latency metrics", desc: "See response times per model in real-time" },
  { icon: Code2, label: "Instant code snippets", desc: "Python, curl, and JS — ready to copy" },
  { icon: BarChart2, label: "Batch health tester", desc: "Run all models against one prompt at once" },
];

export function ApiKeyGate({ onSubmit }: ApiKeyGateProps) {
  const [key, setKey] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = key.trim();
    if (!trimmed) {
      setError("Please enter your Virtuals API key.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://compute.virtuals.io/v1/models", {
        headers: { Authorization: `Bearer ${trimmed}` },
      });
      if (!res.ok) {
        setError(`Invalid key — API returned ${res.status}. Double-check your key.`);
        return;
      }
      onSubmit(trimmed);
    } catch {
      setError("Could not reach compute.virtuals.io. Check your network or try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen animated-gradient-bg dot-grid-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="glass-card rounded-2xl p-8 glow-border-indigo">
          <div className="flex items-center gap-3 mb-8">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)" }}
            >
              <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white leading-tight">Virtuals Playground</h1>
              <p className="text-xs text-slate-400 mt-0.5">EconomyOS Compute · Model Tester</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1">
            Enter your{" "}
            <span className="gradient-text">API key</span>
          </h2>
          <p className="text-sm text-slate-400 mb-6">
            Your key is stored in the browser only — never sent to any server except{" "}
            <code className="text-slate-300 text-xs bg-slate-800 px-1 py-0.5 rounded">compute.virtuals.io</code>.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input
                type={visible ? "text" : "password"}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="virt_xxxxxxxxxxxxxxxxxxxx"
                autoComplete="off"
                spellCheck={false}
                className={cn(
                  "w-full bg-[#0a0a18] border rounded-xl px-4 py-3 pr-12 text-sm text-white",
                  "placeholder-slate-600 outline-none transition-all font-mono",
                  "focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]",
                  error ? "border-red-500/70" : "border-[#1e1e3a]"
                )}
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <p className="text-red-400 text-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block shrink-0" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !key.trim()}
              className={cn(
                "w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold",
                "text-white transition-all duration-200",
                "disabled:opacity-40 disabled:cursor-not-allowed",
                "hover:scale-[1.01] active:scale-[0.99]"
              )}
              style={{ background: "linear-gradient(135deg, #6366f1, #22d3ee)" }}
            >
              {loading ? (
                <>
                  <span className="flex gap-1">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </span>
                  <span>Verifying…</span>
                </>
              ) : (
                <>
                  <span>Enter Playground</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#1e1e3a] grid grid-cols-2 gap-3">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-2.5 group">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-300">{label}</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-tight">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-slate-600 mt-5">
            No account required · Key stored locally · Open source
          </p>
        </div>
      </div>
    </div>
  );
}
