import { Banner } from "./Banner.jsx";
import { LINKS } from "../config/arc.js";

// Inline network-state banner shown above page content.
// Handles: no wallet, not connected, wrong network.
export function NetworkBanner({
  hasWallet,
  connected,
  onArc,
  switching,
  onConnect,
  onSwitch,
}) {
  if (!hasWallet) {
    return (
      <Banner
        variant="error"
        action={
          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noreferrer"
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Install MetaMask
          </a>
        }
      >
        No wallet detected. Install MetaMask to continue.
      </Banner>
    );
  }

  if (!connected) {
    return (
      <Banner
        variant="info"
        action={
          <button
            onClick={onConnect}
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover transition-colors"
          >
            Connect Wallet
          </button>
        }
      >
        Connect your wallet to deploy tokens on Arc Testnet.
      </Banner>
    );
  }

  if (!onArc) {
    return (
      <Banner
        variant="warning"
        action={
          <button
            onClick={onSwitch}
            disabled={switching}
            className="inline-flex items-center gap-2 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover transition-colors disabled:opacity-60"
          >
            {switching && <span className="spinner w-3.5 h-3.5" />}
            {switching ? "Switching…" : "Switch to Arc Testnet"}
          </button>
        }
      >
        Switch to Arc Testnet to continue. You're on the wrong network.
      </Banner>
    );
  }

  return null;
}

export function FaucetHint() {
  return (
    <a
      href={LINKS.faucet}
      target="_blank"
      rel="noreferrer"
      className="font-semibold text-accent underline underline-offset-2 hover:text-accent-hover"
    >
      Claim from the faucet →
    </a>
  );
}
