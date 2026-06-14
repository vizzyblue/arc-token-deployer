import { useMemo, useState } from "react";
import { ethers } from "ethers";
import { Icon } from "../components/Icon.jsx";
import { Banner } from "../components/Banner.jsx";
import { CopyButton } from "../components/CopyButton.jsx";
import { NetworkBanner, FaucetHint } from "../components/NetworkBanner.jsx";
import { deployToken } from "../lib/deploy.js";
import { decodeError, formatGas } from "../lib/format.js";
import { explorerTx, explorerAddress, LINKS } from "../config/arc.js";

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-sm font-medium text-app">{label}</span>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-app bg-card2 px-3.5 py-2.5 text-sm text-app outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 transition-colors";

export function DeployPage({ wallet, onDeployed }) {
  const {
    hasWallet,
    connected,
    onArc,
    gasBalance,
    switching,
    connect,
    switchToArc,
    getSigner,
  } = wallet;

  const [form, setForm] = useState({
    name: "",
    symbol: "",
    supply: "1000000",
    decimals: "18",
    mintable: false,
    burnable: false,
  });

  const [status, setStatus] = useState("idle"); // idle | deploying | success
  const [error, setError] = useState(null);
  const [txHash, setTxHash] = useState(null);
  const [result, setResult] = useState(null); // { address, ... }

  const set = (k) => (e) => {
    const v =
      e?.target?.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
  };

  const hasGas = gasBalance != null && gasBalance > 0n;
  const lowGas = connected && onArc && gasBalance != null && gasBalance === 0n;

  const validation = useMemo(() => {
    const errs = {};
    if (!form.name.trim()) errs.name = true;
    if (!form.symbol.trim()) errs.symbol = true;
    const sup = Number(form.supply);
    if (!Number.isFinite(sup) || sup <= 0) errs.supply = true;
    const dec = Number(form.decimals);
    if (!Number.isInteger(dec) || dec < 0 || dec > 36) errs.decimals = true;
    return errs;
  }, [form]);

  const canDeploy =
    connected &&
    onArc &&
    Object.keys(validation).length === 0 &&
    status !== "deploying";

  async function handleDeploy() {
    setError(null);
    setResult(null);
    setTxHash(null);

    // Guard 1: chain
    if (!connected) {
      const r = await connect();
      if (r.error) return;
    }
    if (!onArc) {
      await switchToArc();
      return; // user re-clicks after switch
    }

    // Guard 2: native USDC gas balance
    if (gasBalance != null && gasBalance === 0n) {
      setError("Not enough USDC for gas. Claim testnet USDC from the faucet.");
      return;
    }

    setStatus("deploying");
    try {
      const signer = await getSigner();
      const { address, txHash } = await deployToken({
        signer,
        name: form.name.trim(),
        symbol: form.symbol.trim().toUpperCase(),
        supply: form.supply,
        decimals: form.decimals,
        mintable: form.mintable,
        burnable: form.burnable,
        onHash: (h) => setTxHash(h),
      });

      const token = {
        name: form.name.trim(),
        symbol: form.symbol.trim().toUpperCase(),
        supply: form.supply,
        decimals: Number(form.decimals),
        mintable: form.mintable,
        burnable: form.burnable,
        address,
        txHash,
        deployedAt: Date.now(),
        verified: true,
      };
      setResult(token);
      setStatus("success");
      onDeployed?.(token);
    } catch (e) {
      setStatus("idle");
      if (e?.code === "NO_BYTECODE") {
        setError(
          "Contract not found at deployed address. Deployment may have failed silently."
        );
      } else {
        setError(decodeError(e));
      }
    }
  }

  function resetForm() {
    setStatus("idle");
    setResult(null);
    setTxHash(null);
    setError(null);
    setForm({
      name: "",
      symbol: "",
      supply: "1000000",
      decimals: "18",
      mintable: false,
      burnable: false,
    });
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-app tracking-tight">
          Deploy Your ERC-20 Token{" "}
          <span className="text-accent">In One Click</span>
        </h1>
        <p className="mt-3 text-muted max-w-xl mx-auto">
          Mint and manage custom tokens on Arc Testnet. Gas is paid natively in
          USDC.
        </p>
      </div>

      {/* Network state */}
      <div className="mb-4 space-y-3">
        <NetworkBanner
          hasWallet={hasWallet}
          connected={connected}
          onArc={onArc}
          switching={switching}
          onConnect={connect}
          onSwitch={switchToArc}
        />
        {lowGas && (
          <Banner variant="warning">
            You need USDC to pay gas. <FaucetHint />
          </Banner>
        )}
      </div>

      {/* Success state */}
      {status === "success" && result ? (
        <SuccessCard token={result} onReset={resetForm} />
      ) : (
        <div className="rounded-xl border border-app bg-card p-6 sm:p-8 dark:shadow-glow">
          {/* gas balance chip */}
          {connected && onArc && (
            <div className="flex items-center justify-end mb-4">
              <div className="inline-flex items-center gap-2 rounded-lg bg-card2 px-3 py-1.5 text-xs">
                <Icon name="fuel" className="w-4 h-4 text-accent" />
                <span className="text-muted">Gas balance</span>
                <span className="font-semibold text-app tabular-nums">
                  {formatGas(gasBalance)} USDC
                </span>
              </div>
            </div>
          )}

          <div className="grid gap-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Token Name">
                <input
                  type="text"
                  className={inputCls}
                  placeholder="e.g. Arc Dollar"
                  value={form.name}
                  onChange={set("name")}
                />
              </Field>
              <Field label="Ticker Symbol">
                <input
                  type="text"
                  className={`${inputCls} uppercase`}
                  placeholder="e.g. ARCD"
                  value={form.symbol}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      symbol: e.target.value.toUpperCase(),
                    }))
                  }
                  maxLength={11}
                />
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Total Supply">
                <input
                  type="number"
                  min="1"
                  className={inputCls}
                  value={form.supply}
                  onChange={set("supply")}
                />
              </Field>
              <Field label="Decimals" hint="default 18">
                <input
                  type="number"
                  min="0"
                  max="36"
                  className={inputCls}
                  value={form.decimals}
                  onChange={set("decimals")}
                />
              </Field>
            </div>

            {/* Capability toggles */}
            <div className="grid sm:grid-cols-2 gap-3">
              <Toggle
                label="Mintable"
                desc="Owner can mint more supply later"
                checked={form.mintable}
                onChange={set("mintable")}
              />
              <Toggle
                label="Burnable"
                desc="Holders can burn their tokens"
                checked={form.burnable}
                onChange={set("burnable")}
              />
            </div>

            {error && (
              <Banner variant="error" onDismiss={() => setError(null)}>
                {error}
                {/insufficient|gas|faucet/i.test(error) && (
                  <>
                    {" "}
                    <FaucetHint />
                  </>
                )}
              </Banner>
            )}

            {/* Pending tx hash */}
            {status === "deploying" && txHash && (
              <Banner variant="info">
                Deploying… transaction submitted.{" "}
                <a
                  href={explorerTx(txHash)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-accent underline underline-offset-2"
                >
                  View on ArcScan →
                </a>
              </Banner>
            )}

            {/* Deploy button */}
            <button
              onClick={handleDeploy}
              disabled={status === "deploying" || (connected && onArc && !canDeploy)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background:
                  "linear-gradient(135deg, #3b82f6 0%, #2563eb 60%, #1d4ed8 100%)",
              }}
            >
              {status === "deploying" ? (
                <>
                  <span className="spinner w-4 h-4" />
                  Deploying…
                </>
              ) : !connected ? (
                "Connect Wallet to Deploy"
              ) : !onArc ? (
                "Switch to Arc Testnet"
              ) : (
                <>
                  <Icon name="rocket" className="w-4 h-4" />
                  Deploy Token
                </>
              )}
            </button>

            <p className="text-center text-xs text-muted">
              Gas paid in USDC on Arc Testnet. Need test USDC?{" "}
              <a
                href={LINKS.faucet}
                target="_blank"
                rel="noreferrer"
                className="text-accent hover:underline"
              >
                Claim from faucet
              </a>
              .
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Toggle({ label, desc, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 rounded-lg border border-app bg-card2 px-4 py-3 cursor-pointer hover:border-accent/40 transition-colors">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange({ target: { type: "checkbox", checked: !checked } })}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-accent" : "bg-app/20"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
      <div>
        <div className="text-sm font-medium text-app">{label}</div>
        <div className="text-xs text-muted">{desc}</div>
      </div>
    </label>
  );
}

function SuccessCard({ token, onReset }) {
  return (
    <div className="rounded-xl border border-emerald-500/40 bg-card p-6 sm:p-8 animate-pop-in dark:shadow-[0_0_0_1px_rgba(16,185,129,0.35),0_0_28px_rgba(16,185,129,0.16)]">
      <div className="flex items-center gap-3 mb-5">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
          <Icon name="check" className="w-6 h-6" strokeWidth={2.5} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-app">Token Deployed & Verified</h2>
          <p className="text-sm text-muted">
            Bytecode confirmed on-chain via getCode().
          </p>
        </div>
      </div>

      <div className="grid gap-3 mb-5">
        <Row label="Name" value={token.name} />
        <Row label="Symbol" value={token.symbol} />
        <Row label="Supply" value={Number(token.supply).toLocaleString()} />
        <Row label="Decimals" value={token.decimals} />
        <div className="rounded-lg bg-card2 px-4 py-3">
          <div className="text-xs text-muted mb-1">Contract Address</div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm text-app break-all">
              {token.address}
            </span>
            <CopyButton value={token.address} label="Copy" />
            <a
              href={explorerAddress(token.address)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
            >
              ArcScan <Icon name="external" className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {token.txHash && (
          <a
            href={explorerTx(token.txHash)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-app px-4 py-2.5 text-sm font-medium text-app hover:border-accent/50 transition-colors"
          >
            View Transaction <Icon name="external" className="w-4 h-4" />
          </a>
        )}
        <button
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors"
        >
          <Icon name="rocket" className="w-4 h-4" />
          Deploy Another
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-app/60 pb-2">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-sm font-medium text-app">{value}</span>
    </div>
  );
}
