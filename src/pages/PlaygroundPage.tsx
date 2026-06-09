"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Send, Trash2, ChevronDown, ChevronUp, AlertCircle, SlidersHorizontal, X } from "lucide-react";
import { ChatMessage, TypingIndicator } from "@/components/ChatMessage";
import { ParameterPanel } from "@/components/ParameterPanel";
import { CodeBlock } from "@/components/CodeBlock";
import { chatCompletion, type ChatMessage as ChatMessageType } from "@/lib/virtuals-client";
import { generatePython, generateCurl, generateJS } from "@/lib/code-gen";
import { cn } from "@/lib/utils";
import type { Model } from "@/lib/virtuals-client";

interface PlaygroundPageProps {
  apiKey: string;
  models: Model[];
  initialModel?: string;
}

interface MessageWithMeta extends ChatMessageType {
  latencyMs?: number;
  totalTokens?: number;
}

export function PlaygroundPage({ apiKey, models, initialModel }: PlaygroundPageProps) {
  const [selectedModel, setSelectedModel] = useState(initialModel ?? models[0]?.id ?? "");
  const [systemPrompt, setSystemPrompt] = useState("You are a helpful AI assistant.");
  const [systemOpen, setSystemOpen] = useState(false);
  const [messages, setMessages] = useState<MessageWithMeta[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(512);
  const [lastMeta, setLastMeta] = useState<{ latencyMs: number; totalTokens?: number } | null>(null);
  const [activePanel, setActivePanel] = useState<"params" | "code">("params");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (models.length > 0 && !selectedModel) {
      setSelectedModel(models[0].id);
    }
  }, [models, selectedModel]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (initialModel) setSelectedModel(initialModel);
  }, [initialModel]);

  const codeParams = useMemo(() => {
    const msgs: ChatMessageType[] = [];
    if (systemPrompt.trim()) msgs.push({ role: "system", content: systemPrompt });
    msgs.push(
      ...messages
        .filter((m) => m.role !== "system")
        .map((m) => ({ role: m.role, content: m.content }))
    );
    if (msgs.length === 0) {
      msgs.push({ role: "user", content: "Hello! Tell me something interesting." });
    }
    return { model: selectedModel, messages: msgs, maxTokens, temperature };
  }, [selectedModel, systemPrompt, messages, maxTokens, temperature]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading || !selectedModel) return;

    const userMsg: MessageWithMeta = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const history: ChatMessageType[] = [];
      if (systemPrompt.trim()) history.push({ role: "system", content: systemPrompt });
      history.push(...messages.map((m) => ({ role: m.role, content: m.content })), { role: "user", content: text });

      const result = await chatCompletion(apiKey, selectedModel, history, { maxTokens, temperature });

      const assistantMsg: MessageWithMeta = {
        role: "assistant",
        content: result.content,
        latencyMs: result.latencyMs,
        totalTokens: result.usage?.total_tokens,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setLastMeta({ latencyMs: result.latencyMs, totalTokens: result.usage?.total_tokens });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
    setLastMeta(null);
  };

  return (
    <div className="flex h-full relative">
      <div className="flex flex-col flex-1 min-w-0">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1C2533]">
          <div className="min-w-0">
            <h1 className="text-base font-bold text-white">Playground</h1>
            {selectedModel && (
              <p className="text-xs text-slate-500 font-mono mt-0.5 truncate max-w-[180px]">{selectedModel}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile: toggle sidebar */}
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg transition-all"
              style={sidebarOpen
                ? { color: "#3BD6AC", backgroundColor: "rgba(59,214,172,0.1)", border: "1px solid rgba(59,214,172,0.2)" }
                : { color: "#4D6070", backgroundColor: "#0B121E", border: "1px solid #1C2533" }
              }
            >
              {sidebarOpen ? <X className="w-3.5 h-3.5" /> : <SlidersHorizontal className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={clearChat}
              disabled={messages.length === 0}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-red-400 hover:bg-red-500/5 transition-all disabled:opacity-30 border border-transparent hover:border-red-500/20"
            >
              <Trash2 className="w-3 h-3" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>

        <div className="px-4 py-2 border-b border-[#1C2533]">
          <button
            onClick={() => setSystemOpen((o) => !o)}
            className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors w-full"
          >
            {systemOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            System prompt
            {systemPrompt.trim() && (
              <span className="ml-auto font-mono truncate max-w-[200px]" style={{ color: "#3BD6AC" }}>
                {systemPrompt.slice(0, 40)}…
              </span>
            )}
          </button>
          {systemOpen && (
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={3}
              placeholder="You are a helpful assistant…"
              className="mt-2 w-full bg-[#0B121E] border border-[#202835] rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-600 outline-none focus:border-[#167D6F]/60 transition-all"
            />
          )}
        </div>

        <div className="flex-1 overflow-auto px-4 py-4 space-y-4">
          {messages.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              {models.length === 0 ? (
                <>
                  <span style={{ fontSize: "32px", lineHeight: 1, opacity: 0.3, color: "#3BD6AC" }}>◈</span>
                  <p className="text-sm" style={{ color: "#4D6070" }}>Paste your API key in the header to load models</p>
                </>
              ) : (
                <>
                  <span style={{ fontSize: "32px", lineHeight: 1, opacity: 0.25, color: "#3BD6AC" }}>◈</span>
                  <p className="text-sm" style={{ color: "#4D6070" }}>Send a message to start chatting</p>
                  <p className="text-xs" style={{ color: "#2a3848" }}>⌘↵ to send</p>
                </>
              )}
            </div>
          )}

          {messages.map((msg, i) => (
            <ChatMessage
              key={i}
              message={msg}
              latencyMs={msg.latencyMs}
              tokenCount={msg.totalTokens}
            />
          ))}

          {loading && <TypingIndicator />}

          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <AlertCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />
              <p className="text-xs text-red-300">{error}</p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="px-4 pb-4 pt-2 border-t border-[#1C2533]">
          <div className="relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message… (⌘↵ to send)"
              rows={3}
              disabled={loading || !selectedModel}
              className={cn(
                "w-full bg-[#0B121E] border border-[#202835] rounded-xl px-4 py-3 pr-12 text-sm text-white",
                "placeholder-slate-600 outline-none resize-none transition-all",
                "focus:border-[#167D6F]/60 disabled:opacity-40"
              )}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim() || !selectedModel}
              className={cn(
                "absolute right-3 bottom-3 w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                "text-white disabled:opacity-30",
                input.trim() && !loading
                  ? "bg-[#167D6F] hover:bg-[#1C9383]"
                  : "bg-slate-700"
              )}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar — always visible; Mobile sidebar — overlay when open */}
      <div
        className={cn(
          "shrink-0 border-l border-[#1C2533] flex flex-col",
          "md:relative md:w-80 md:flex",
          sidebarOpen
            ? "absolute inset-y-0 right-0 w-full sm:w-80 z-40 flex"
            : "hidden md:flex"
        )}
        style={{ backgroundColor: "#060C18" }}
      >
        <div className="flex border-b border-[#1C2533]">
          {(["params", "code"] as const).map((panel) => (
            <button
              key={panel}
              onClick={() => setActivePanel(panel)}
              className={cn(
                "flex-1 py-2.5 text-xs font-medium transition-all",
                activePanel === panel
                  ? "text-[#3BD6AC] border-b-2 border-[#167D6F]"
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              {panel === "params" ? "Parameters" : "Code Snippet"}
            </button>
          ))}
        </div>

        {activePanel === "params" ? (
          <div className="flex-1 overflow-auto">
            <ParameterPanel
              models={models}
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
              temperature={temperature}
              onTemperatureChange={setTemperature}
              maxTokens={maxTokens}
              onMaxTokensChange={setMaxTokens}
              latencyMs={lastMeta?.latencyMs}
              totalTokens={lastMeta?.totalTokens}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-hidden bg-[#060C18]">
            <CodeBlock
              python={generatePython(codeParams)}
              curl={generateCurl(codeParams)}
              js={generateJS(codeParams)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
