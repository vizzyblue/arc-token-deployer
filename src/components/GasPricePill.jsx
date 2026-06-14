import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { readProvider } from "../config/arc.js";
import { Icon } from "./Icon.jsx";

// Live gas price pill — polls eth_gasPrice every 10s via the read-only Arc
// provider (works even before wallet connect). Displays in Gwei.
export function GasPricePill() {
  const [gwei, setGwei] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    async function poll() {
      try {
        const fee = await readProvider.send("eth_gasPrice", []);
        if (!alive) return;
        const g = Number(ethers.formatUnits(BigInt(fee), "gwei"));
        setGwei(g);
        setErr(false);
      } catch {
        if (alive) setErr(true);
      }
    }
    poll();
    const id = setInterval(poll, 10000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const label =
    gwei == null
      ? err
        ? "—"
        : "…"
      : gwei < 0.01
      ? "<0.01"
      : gwei.toLocaleString(undefined, { maximumFractionDigits: 2 });

  return (
    <div className="hidden sm:flex items-center gap-2 rounded-lg border border-app bg-card2 px-3 h-9 text-sm">
      <span className="text-accent">
        <Icon name="fuel" className="w-4 h-4" />
      </span>
      <span className="text-muted">Gas</span>
      <span className="font-medium text-app tabular-nums">{label}</span>
      <span className="text-muted text-xs">Gwei</span>
    </div>
  );
}
