import { useState } from "react";
import { Icon } from "./Icon.jsx";
import { copyToClipboard } from "../lib/format.js";

export function CopyButton({ value, className = "", label }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async (e) => {
        e.stopPropagation();
        const ok = await copyToClipboard(value);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        }
      }}
      className={`inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent transition-colors ${className}`}
      title="Copy"
    >
      <Icon name={copied ? "check" : "copy"} className="w-4 h-4" />
      {label ? <span>{copied ? "Copied" : label}</span> : null}
    </button>
  );
}
