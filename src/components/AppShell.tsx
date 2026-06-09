"use client";

import { type ReactNode, useState, useRef } from "react";
import {
  Eye, EyeOff, RefreshCw, Copy, Check,
  KeyRound, X, Cpu, MessageSquare, Layers, GitCompare,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type Page = "models" | "playground" | "batch" | "compare";

const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: "models",     label: "Models",     icon: <Cpu className="w-4 h-4" /> },
  { id: "playground", label: "Chat",       icon: <MessageSquare className="w-4 h-4" /> },
  { id: "batch",      label: "Batch",      icon: <Layers className="w-4 h-4" /> },
  { id: "compare",    label: "Compare",    icon: <GitCompare className="w-4 h-4" /> },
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
  const [keyVisible, setKeyVisible]     = useState(false);
  const [copied, setCopied]             = useState(false);
  const [keyPanelOpen, setKeyPanelOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isConnected = apiKey.trim().length > 0;

  const handleCopyKey = async () => {
    if (!apiKey) return;
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="flex flex-col h-screen"
      style={{ backgroundColor: "#060C18", fontFamily: "'Fira Code', monospace" }}
    >
      {/* ── Top header ── */}
      <header
        className="flex items-center shrink-0 px-4 gap-3"
        style={{ height: "52px", backgroundColor: "#080F1D", borderBottom: "1px solid #1C2533" }}
      >
        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <img
            src="/logo.png"
            alt="Virtuals"
            style={{ height: "24px", objectFit: "contain", mixBlendMode: "screen", opacity: 0.92 }}
          />
          <span className="hidden sm:inline" style={{ color: "#1C2533" }}>/</span>
          <span className="hidden sm:inline text-xs tracking-widest uppercase" style={{ color: "#3D5060" }}>
            Playground
          </span>
        </div>

        {/* ── Desktop: divider + nav ── */}
        <div className="hidden md:flex items-center gap-3 flex-1">
          <div className="shrink-0 self-stretch my-3" style={{ width: "1px", backgroundColor: "#1C2533" }} />
          <nav className="flex items-center gap-0.5">
            {navItems.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className="px-4 py-1.5 rounded text-xs transition-all duration-150"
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
        </div>

        {/* Push right */}
        <div className="flex-1" />

        {/* ── Desktop: model badge + refresh + key pill ── */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {isConnected && modelCount > 0 && (
            <span
              className="flex items-center gap-1.5 px-2.5 py-[3px] rounded-full text-xs"
              style={{ color: "#3BD6AC", backgroundColor: "rgba(59,214,172,0.08)", border: "1px solid rgba(59,214,172,0.2)" }}
            >
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#3BD6AC", display: "inline-block" }} />
              {modelCount} models
            </span>
          )}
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
          <div
            className="flex items-center gap-2 px-3 rounded-lg transition-all duration-200"
            style={{
              height: "32px",
              border: isConnected ? "1px solid rgba(59,214,172,0.25)" : "1px solid #1C2533",
              backgroundColor: isConnected ? "rgba(59,214,172,0.05)" : "#0B121E",
            }}
          >
            <span className="text-[10px] shrink-0 tracking-widest select-none" style={{ color: "#2a3848" }}>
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
              style={{ color: "#E8EDF2", fontFamily: "'Fira Code', monospace" }}
            />
            {isConnected && (
              <button onClick={handleCopyKey} title="Copy key" className="shrink-0 transition-colors" style={{ color: copied ? "#3BD6AC" : "#2a3848" }}>
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </button>
            )}
            <button type="button" onClick={() => setKeyVisible((v) => !v)} className="shrink-0 transition-colors" style={{ color: "#2a3848" }}>
              {keyVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            </button>
            <span
              className="shrink-0 rounded-full transition-colors"
              style={{ width: "6px", height: "6px", backgroundColor: isConnected ? "#3BD6AC" : "#1C2533" }}
            />
          </div>
        </div>

        {/* ── Mobile: status dot + refresh + key toggle ── */}
        <div className="flex md:hidden items-center gap-3 shrink-0">
          {isConnected && modelCount > 0 && (
            <span className="flex items-center gap-1 text-xs" style={{ color: "#3BD6AC" }}>
              <span style={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: "#3BD6AC", display: "inline-block" }} />
              {modelCount}
            </span>
          )}
          <button
            onClick={onRefreshModels}
            disabled={modelsLoading || !isConnected}
            className="transition-colors disabled:opacity-30"
            style={{ color: "#4D6070" }}
          >
            <RefreshCw className={cn("w-4 h-4", modelsLoading && "animate-spin")} />
          </button>
          <button
            onClick={() => setKeyPanelOpen((v) => !v)}
            className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
            style={
              keyPanelOpen
                ? { color: "#E8EDF2", backgroundColor: "rgba(59,214,172,0.1)", border: "1px solid rgba(59,214,172,0.2)" }
                : isConnected
                  ? { color: "#3BD6AC", backgroundColor: "rgba(59,214,172,0.08)", border: "1px solid rgba(59,214,172,0.15)" }
                  : { color: "#4D6070", backgroundColor: "#0B121E", border: "1px solid #1C2533" }
            }
            title="API Key"
          >
            {keyPanelOpen ? <X className="w-3.5 h-3.5" /> : <KeyRound className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* ── Mobile key panel (slide down) ── */}
      {keyPanelOpen && (
        <div
          className="md:hidden shrink-0 px-4 py-3 flex flex-col gap-2"
          style={{ backgroundColor: "#080F1D", borderBottom: "1px solid #1C2533" }}
        >
          <div
            className="flex items-center gap-2 px-3 rounded-lg"
            style={{
              height: "40px",
              border: isConnected ? "1px solid rgba(59,214,172,0.25)" : "1px solid #202835",
              backgroundColor: isConnected ? "rgba(59,214,172,0.05)" : "#0B121E",
            }}
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0" style={{ color: isConnected ? "#3BD6AC" : "#2a3848" }} />
            <input
              type={keyVisible ? "text" : "password"}
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value.trim())}
              placeholder="Paste your Virtuals API key…"
              spellCheck={false}
              autoComplete="off"
              autoFocus
              className="key-input bg-transparent outline-none text-xs flex-1 min-w-0"
              style={{ color: "#E8EDF2", fontFamily: "'Fira Code', monospace" }}
            />
            {isConnected && (
              <button onClick={handleCopyKey} className="shrink-0 transition-colors" style={{ color: copied ? "#3BD6AC" : "#2a3848" }}>
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            )}
            <button type="button" onClick={() => setKeyVisible((v) => !v)} className="shrink-0" style={{ color: "#2a3848" }}>
              {keyVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
          {!isConnected && (
            <p className="text-xs" style={{ color: "#3D5060" }}>
              Get yours at{" "}
              <a
                href="https://app.virtuals.io/compute"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#3BD6AC" }}
                className="underline underline-offset-2"
              >
                app.virtuals.io/compute
              </a>
              {" "}→ API Keys
            </p>
          )}
        </div>
      )}

      {/* ── Desktop hint bar when no key ── */}
      {!isConnected && (
        <div
          className="hidden md:flex items-center justify-center gap-1 py-2 text-xs shrink-0"
          style={{ backgroundColor: "rgba(59,214,172,0.04)", borderBottom: "1px solid rgba(59,214,172,0.08)", color: "#3D5060" }}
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

      {/* ── Mobile hint when no key and panel closed ── */}
      {!isConnected && !keyPanelOpen && (
        <div
          className="md:hidden flex items-center justify-center gap-1.5 py-2 text-xs shrink-0"
          style={{ backgroundColor: "rgba(59,214,172,0.04)", borderBottom: "1px solid rgba(59,214,172,0.08)", color: "#3D5060" }}
        >
          <KeyRound className="w-3 h-3" style={{ color: "#3BD6AC" }} />
          Tap the key icon above to add your API key
        </div>
      )}

      {/* Page content — bottom padding on mobile to clear the nav bar */}
      <main className="flex-1 overflow-auto pb-14 md:pb-0">{children}</main>

      {/* ── Mobile bottom navigation bar ── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 flex items-stretch shrink-0 z-50"
        style={{ backgroundColor: "#080F1D", borderTop: "1px solid #1C2533", height: "56px" }}
      >
        {navItems.map(({ id, label, icon }) => (
          <button
            key={id}
            onClick={() => { onNavigate(id); setKeyPanelOpen(false); }}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-all"
            style={
              currentPage === id
                ? { color: "#3BD6AC" }
                : { color: "#3D5060" }
            }
          >
            {icon}
            <span className="text-[9px] tracking-wide uppercase">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
