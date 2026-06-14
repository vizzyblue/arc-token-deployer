import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon.jsx";
import { truncateAddr, formatGas, copyToClipboard } from "../lib/format.js";

export function ConnectButton({
  hasWallet,
  connected,
  connecting,
  address,
  gasBalance,
  onArc,
  onConnect,
  onDisconnect,
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!connected) {
    return (
      <button
        onClick={onConnect}
        disabled={connecting}
        className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 h-9 text-sm font-semibold text-white hover:bg-accent-hover transition-colors disabled:opacity-60"
      >
        {connecting ? (
          <span className="spinner w-4 h-4" />
        ) : (
          <Icon name="wallet" className="w-4 h-4" />
        )}
        {connecting ? "Connecting…" : hasWallet ? "Connect Wallet" : "Install Wallet"}
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-lg border border-app bg-card2 px-3 h-9 text-sm font-medium text-app hover:border-accent/50 transition-colors"
      >
        <span
          className={`h-2 w-2 rounded-full ${
            onArc ? "bg-emerald-400" : "bg-amber-400"
          }`}
        />
        <span className="tabular-nums">{truncateAddr(address)}</span>
        <Icon name="chevron-down" className="w-4 h-4 text-muted" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl border border-app bg-card shadow-xl p-3 z-50 animate-fade-in">
          <div className="text-xs text-muted mb-1">Connected account</div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="font-mono text-sm text-app">
              {truncateAddr(address, 8, 6)}
            </span>
            <button
              onClick={async () => {
                const ok = await copyToClipboard(address);
                if (ok) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1200);
                }
              }}
              className="text-muted hover:text-accent transition-colors"
              title="Copy address"
            >
              <Icon name={copied ? "check" : "copy"} className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-lg bg-card2 px-3 py-2 mb-3">
            <div className="text-xs text-muted">USDC (gas) balance</div>
            <div className="text-sm font-semibold text-app tabular-nums">
              {formatGas(gasBalance)} USDC
            </div>
          </div>

          <button
            onClick={() => {
              setOpen(false);
              onDisconnect();
            }}
            className="w-full rounded-lg border border-app px-3 py-2 text-sm text-app hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/40 transition-colors"
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
