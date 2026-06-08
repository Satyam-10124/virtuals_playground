"use client";

import { type ReactNode, useState, useRef } from "react";
import { Eye, EyeOff, RefreshCw, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type Page = "models" | "playground" | "batch" | "compare";

const navItems: { id: Page; label: string }[] = [
  { id: "models", label: "Models" },
  { id: "playground", label: "Playground" },
  { id: "batch", label: "Batch" },
  { id: "compare", label: "Compare" },
];

interface AppShellProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  modelCount: number;
  modelsLoading: boolean;
  onRefreshModels: () => void;
  children: ReactNode;
}

export function AppShell({
  currentPage,
  onNavigate,
  apiKey,
  onApiKeyChange,
  modelCount,
  modelsLoading,
  onRefreshModels,
  children,
}: AppShellProps) {
  const [keyVisible, setKeyVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isConnected = apiKey.trim().length > 0;

  const handleCopyKey = async () => {
    if (!apiKey) return;
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col h-screen" style={{ backgroundColor: "#060C18", fontFamily: "'Fira Code', monospace" }}>
      {/* ── Top header ── */}
      <header
        className="flex items-center shrink-0 px-5 gap-4"
        style={{
          height: "52px",
          backgroundColor: "#080F1D",
          borderBottom: "1px solid #1C2533",
        }}
      >
        {/* Brand — logo + slash + page label */}
        <div className="flex items-center gap-3 shrink-0">
          <img
            src="/logo.png"
            alt="Virtuals"
            style={{ height: "26px", objectFit: "contain", mixBlendMode: "screen", opacity: 0.92 }}
          />
          <span style={{ color: "#1C2533" }}>/</span>
          <span className="text-xs tracking-widest uppercase" style={{ color: "#3D5060" }}>
            Playground
          </span>
        </div>

        {/* Divider */}
        <div
          className="shrink-0 self-stretch my-3"
          style={{ width: "1px", backgroundColor: "#1C2533" }}
        />

        {/* Navigation */}
        <nav className="flex items-center gap-0.5">
          {navItems.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={cn(
                "px-4 py-1.5 rounded text-xs transition-all duration-150",
              )}
              style={
                currentPage === id
                  ? { color: "#3BD6AC", backgroundColor: "rgba(59,214,172,0.08)", border: "1px solid rgba(59,214,172,0.15)" }
                  : { color: "#4D6070", border: "1px solid transparent" }
              }
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Push right */}
        <div className="flex-1" />

        {/* Right section */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Model count badge */}
          {isConnected && modelCount > 0 && (
            <span
              className="flex items-center gap-1.5 px-2.5 py-[3px] rounded-full text-xs"
              style={{
                color: "#3BD6AC",
                backgroundColor: "rgba(59,214,172,0.08)",
                border: "1px solid rgba(59,214,172,0.2)",
              }}
            >
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  backgroundColor: "#3BD6AC",
                  display: "inline-block",
                }}
              />
              {modelCount} models
            </span>
          )}

          {/* Refresh */}
          <button
            onClick={onRefreshModels}
            disabled={modelsLoading || !isConnected}
            title="Refresh models"
            className="transition-colors disabled:opacity-30"
            style={{ color: "#2a3848" }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#9AA3AF")}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#2a3848")}
          >
            <RefreshCw className={cn("w-3.5 h-3.5", modelsLoading && "animate-spin")} />
          </button>

          {/* API Key input pill */}
          <div
            className="flex items-center gap-2 px-3 rounded-lg transition-all duration-200"
            style={{
              height: "32px",
              border: isConnected ? "1px solid rgba(59,214,172,0.25)" : "1px solid #1C2533",
              backgroundColor: isConnected ? "rgba(59,214,172,0.05)" : "#0B121E",
            }}
          >
            <span
              className="text-[10px] shrink-0 tracking-widest select-none"
              style={{ color: "#2a3848" }}
            >
              API_KEY
            </span>
            <input
              ref={inputRef}
              type={keyVisible ? "text" : "password"}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value.trim())}
              placeholder="paste your Virtuals API key"
              spellCheck={false}
              autoComplete="off"
              className="key-input bg-transparent outline-none text-xs w-52"
              style={{
                color: "#E8EDF2",
                fontFamily: "'Fira Code', monospace",
              }}
            />
            {isConnected && (
              <button
                onClick={handleCopyKey}
                title="Copy key"
                className="shrink-0 transition-colors"
                style={{ color: copied ? "#3BD6AC" : "#2a3848" }}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setKeyVisible((v) => !v)}
              className="shrink-0 transition-colors"
              style={{ color: "#2a3848" }}
            >
              {keyVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            </button>
            <span
              className="shrink-0 rounded-full transition-colors"
              style={{
                width: "6px",
                height: "6px",
                backgroundColor: isConnected ? "#3BD6AC" : "#1C2533",
              }}
            />
          </div>
        </div>
      </header>

      {/* Hint bar when no key */}
      {!isConnected && (
        <div
          className="flex items-center justify-center gap-1 py-2 text-xs shrink-0"
          style={{
            backgroundColor: "rgba(59,214,172,0.04)",
            borderBottom: "1px solid rgba(59,214,172,0.08)",
            color: "#3D5060",
          }}
        >
          Get your key from{" "}
          <a
            href="https://app.virtuals.io/compute"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#3BD6AC" }}
            className="underline underline-offset-2 hover:opacity-80 transition-opacity"
          >
            app.virtuals.io/compute
          </a>
          {" "}→ Compute → API Keys, then paste it above
        </div>
      )}

      {/* Page content */}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
