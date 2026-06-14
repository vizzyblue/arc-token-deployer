import { useEffect, useState } from "react";
import { Icon } from "../components/Icon.jsx";
import { CopyButton } from "../components/CopyButton.jsx";
import { readProvider, explorerAddress, explorerTx } from "../config/arc.js";
import { truncateAddr, formatTimestamp } from "../lib/format.js";

export function TokensPage({ tokens, onNavigateDeploy, onVerify }) {
  const [verifying, setVerifying] = useState(false);

  // On load, re-verify each saved address with getCode() and badge it.
  useEffect(() => {
    if (!tokens.length) return;
    let alive = true;
    setVerifying(true);
    (async () => {
      for (const t of tokens) {
        try {
          const code = await readProvider.getCode(t.address);
          if (!alive) return;
          onVerify?.(t.address, !!code && code !== "0x");
        } catch {
          /* leave existing badge on RPC error */
        }
      }
      if (alive) setVerifying(false);
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokens.length]);

  if (!tokens.length) {
    return (
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-app mb-6">My Tokens</h1>
        <div className="rounded-xl border border-app bg-card p-12 text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent">
            <Icon name="list" className="w-7 h-7" />
          </span>
          <h2 className="text-lg font-semibold text-app">No tokens yet</h2>
          <p className="mt-1.5 text-sm text-muted max-w-sm mx-auto">
            Tokens you deploy will appear here, saved locally in your browser.
          </p>
          <button
            onClick={onNavigateDeploy}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            <Icon name="rocket" className="w-4 h-4" />
            Deploy your first token
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-app">My Tokens</h1>
        <span className="text-xs text-muted">
          {verifying ? "Verifying on-chain…" : `${tokens.length} token(s)`}
        </span>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-xl border border-app bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted border-b border-app">
              <th className="px-4 py-3 font-medium">Token</th>
              <th className="px-4 py-3 font-medium">Supply</th>
              <th className="px-4 py-3 font-medium">Dec</th>
              <th className="px-4 py-3 font-medium">Contract</th>
              <th className="px-4 py-3 font-medium">Deployed</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {tokens.map((t) => (
              <tr
                key={t.address}
                className="border-b border-app/60 last:border-0 hover:bg-card2/50 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="font-semibold text-app">{t.name}</div>
                  <div className="text-xs text-muted">{t.symbol}</div>
                </td>
                <td className="px-4 py-3 text-app tabular-nums">
                  {Number(t.supply).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-muted">{t.decimals}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-app">
                      {truncateAddr(t.address, 8, 6)}
                    </span>
                    <CopyButton value={t.address} />
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {formatTimestamp(t.deployedAt)}
                </td>
                <td className="px-4 py-3">
                  <VerifiedBadge verified={t.verified} />
                </td>
                <td className="px-4 py-3 text-right">
                  <a
                    href={explorerAddress(t.address)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                  >
                    ArcScan <Icon name="external" className="w-3.5 h-3.5" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {tokens.map((t) => (
          <div key={t.address} className="rounded-xl border border-app bg-card p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold text-app">{t.name}</div>
                <div className="text-xs text-muted">{t.symbol}</div>
              </div>
              <VerifiedBadge verified={t.verified} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <div className="text-muted">Supply</div>
                <div className="text-app">{Number(t.supply).toLocaleString()}</div>
              </div>
              <div>
                <div className="text-muted">Decimals</div>
                <div className="text-app">{t.decimals}</div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-card2 px-3 py-2">
              <span className="font-mono text-xs text-app break-all flex-1">
                {truncateAddr(t.address, 10, 8)}
              </span>
              <CopyButton value={t.address} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted">
                {formatTimestamp(t.deployedAt)}
              </span>
              <a
                href={explorerAddress(t.address)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
              >
                ArcScan <Icon name="external" className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VerifiedBadge({ verified }) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-400">
        <Icon name="check" className="w-3.5 h-3.5" /> Verified
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-400">
      <Icon name="alert" className="w-3.5 h-3.5" /> Unverified
    </span>
  );
}
