import { useEffect, useRef, useState } from "react";
import { readProvider } from "../config/arc.js";

// Bottom status bar. Pulls what it can from the RPC; the rest are styled
// placeholders (clearly static, never fabricated as live).
export function StatusBar() {
  const [blockNumber, setBlockNumber] = useState(null);
  const [blockTime, setBlockTime] = useState(null); // avg secs between last blocks
  const [networkLoad, setNetworkLoad] = useState(null); // gas used / limit %
  const lastRef = useRef(null);

  useEffect(() => {
    let alive = true;

    async function tick() {
      try {
        const bn = await readProvider.getBlockNumber();
        if (!alive) return;
        setBlockNumber(bn);

        const block = await readProvider.getBlock(bn);
        if (!alive || !block) return;

        if (block.gasLimit && block.gasUsed != null) {
          const load = Number((block.gasUsed * 10000n) / block.gasLimit) / 100;
          setNetworkLoad(load);
        }

        // Estimate avg block time from two recent blocks.
        if (lastRef.current && lastRef.current.number !== bn) {
          const prev = await readProvider.getBlock(lastRef.current.number);
          if (prev) {
            const dt =
              (block.timestamp - prev.timestamp) /
              Math.max(1, bn - lastRef.current.number);
            if (dt > 0) setBlockTime(dt);
          }
        }
        lastRef.current = { number: bn, ts: block.timestamp };
      } catch {
        /* ignore transient RPC errors */
      }
    }

    tick();
    const id = setInterval(tick, 8000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const stats = [
    { label: "Total TXNs", value: "—", live: false },
    { label: "TXNs Today", value: "—", live: false },
    {
      label: "Avg Block Time",
      value: blockTime != null ? `${blockTime.toFixed(2)}s` : "<1s",
      live: blockTime != null,
    },
    {
      label: "Total Blocks",
      value: blockNumber != null ? blockNumber.toLocaleString() : "…",
      live: blockNumber != null,
    },
    {
      label: "Network Load",
      value: networkLoad != null ? `${networkLoad.toFixed(1)}%` : "—",
      live: networkLoad != null,
    },
  ];

  return (
    <div className="theme-surface border-t border-app bg-card">
      <div className="flex items-center gap-1 overflow-x-auto px-4 py-2 text-xs">
        {stats.map((s, i) => (
          <div key={s.label} className="flex items-center">
            {i > 0 && <span className="mx-3 text-app opacity-20">|</span>}
            <span className="text-muted whitespace-nowrap">{s.label}</span>
            <span className="ml-2 font-semibold text-app tabular-nums whitespace-nowrap">
              {s.value}
            </span>
            {s.live && (
              <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
