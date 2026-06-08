"use client";

import { useState } from "react";
import { Copy, Check, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

type CodeTab = "python" | "curl" | "js";

interface CodeBlockProps {
  python: string;
  curl: string;
  js: string;
}

const tabLabels: Record<CodeTab, string> = {
  python: "Python",
  curl: "curl",
  js: "JavaScript",
};

export function CodeBlock({ python, curl, js }: CodeBlockProps) {
  const [activeTab, setActiveTab] = useState<CodeTab>("python");
  const [copied, setCopied] = useState(false);

  const code = activeTab === "python" ? python : activeTab === "curl" ? curl : js;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col h-full">
      <div
        className="flex items-center justify-between px-3 py-2"
        style={{ borderBottom: "1px solid #1C2533" }}
      >
        <div className="flex items-center gap-1.5">
          <Code2 className="w-3.5 h-3.5" style={{ color: "#454d6a" }} />
          <span className="text-xs" style={{ color: "#454d6a" }}>Code snippet</span>
        </div>
        <div className="flex items-center gap-1">
          {(["python", "curl", "js"] as CodeTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn("px-2.5 py-0.5 rounded text-xs transition-all")}
              style={
                activeTab === tab
                  ? { backgroundColor: "rgba(59,214,172,0.1)", color: "#3BD6AC", border: "1px solid rgba(59,214,172,0.25)" }
                  : { color: "#4D6070", border: "1px solid transparent" }
              }
            >
              {tabLabels[tab]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex-1 overflow-auto">
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all"
          style={{
            backgroundColor: copied ? "rgba(59,214,172,0.1)" : "rgba(255,255,255,0.04)",
            border: copied ? "1px solid rgba(59,214,172,0.35)" : "1px solid #1C2533",
            color: copied ? "#3BD6AC" : "#4D6070",
          }}
          title="Copy code"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? "Copied!" : "Copy"}</span>
        </button>
        <pre className="p-4 text-xs leading-relaxed overflow-auto h-full" style={{ color: "#7A9AAD", fontFamily: "'Fira Code', monospace" }}>
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
