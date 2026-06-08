"use client";

import { Settings2, Thermometer, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Model } from "@/lib/virtuals-client";

interface ParameterPanelProps {
  models: Model[];
  selectedModel: string;
  onModelChange: (id: string) => void;
  temperature: number;
  onTemperatureChange: (v: number) => void;
  maxTokens: number;
  onMaxTokensChange: (v: number) => void;
  latencyMs?: number;
  totalTokens?: number;
}

export function ParameterPanel({
  models,
  selectedModel,
  onModelChange,
  temperature,
  onTemperatureChange,
  maxTokens,
  onMaxTokensChange,
  latencyMs,
  totalTokens,
}: ParameterPanelProps) {
  return (
    <div className="flex flex-col gap-5 p-4">
      <div className="flex items-center gap-2">
        <Settings2 className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Parameters</span>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-slate-400 font-medium">Model</label>
        <select
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value)}
          className={cn(
            "w-full bg-[#0B121E] border border-[#202835] rounded-lg px-3 py-2 text-xs text-white",
            "outline-none cursor-pointer transition-all font-mono",
            "focus:border-[#167D6F]/60"
          )}
        >
          {models.length === 0 && (
            <option value="" disabled>
              Loading models…
            </option>
          )}
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5 text-slate-500" />
            <label className="text-xs text-slate-400 font-medium">Temperature</label>
          </div>
          <span className="text-xs font-mono" style={{ color: "#3BD6AC" }}>{temperature.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={2}
          step={0.1}
          value={temperature}
          onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #167D6F ${(temperature / 2) * 100}%, #202835 ${(temperature / 2) * 100}%)`,
          }}
        />
        <div className="flex justify-between text-xs text-slate-600">
          <span>precise</span>
          <span>creative</span>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5">
          <Hash className="w-3.5 h-3.5 text-slate-500" />
          <label className="text-xs text-slate-400 font-medium">Max tokens</label>
        </div>
        <input
          type="number"
          min={64}
          max={4096}
          step={64}
          value={maxTokens}
          onChange={(e) => onMaxTokensChange(parseInt(e.target.value) || 512)}
          className={cn(
            "w-full bg-[#0B121E] border border-[#202835] rounded-lg px-3 py-2 text-xs text-white font-mono",
            "outline-none transition-all",
            "focus:border-[#167D6F]/60"
          )}
        />
      </div>

      {(latencyMs !== undefined || totalTokens !== undefined) && (
        <div className="pt-3 border-t border-[#202835] space-y-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Last result</p>
          {latencyMs !== undefined && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Latency</span>
              <span className="text-xs font-mono text-cyan-400">
                {latencyMs >= 1000 ? `${(latencyMs / 1000).toFixed(2)}s` : `${latencyMs}ms`}
              </span>
            </div>
          )}
          {totalTokens !== undefined && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Tokens used</span>
              <span className="text-xs font-mono" style={{ color: "#3BD6AC" }}>{totalTokens}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
