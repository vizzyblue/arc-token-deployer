import { ethers } from "ethers";
import { GAS_DECIMALS } from "../config/arc.js";

export function truncateAddr(addr, lead = 6, tail = 4) {
  if (!addr) return "";
  return `${addr.slice(0, lead)}…${addr.slice(-tail)}`;
}

// Format the native USDC gas balance (bigint wei, 18dp) for display.
export function formatGas(balanceWei, maxFrac = 4) {
  if (balanceWei == null) return "—";
  try {
    const s = ethers.formatUnits(balanceWei, GAS_DECIMALS);
    const n = Number(s);
    if (n === 0) return "0";
    if (n < 0.0001) return "<0.0001";
    return n.toLocaleString(undefined, { maximumFractionDigits: maxFrac });
  } catch {
    return "—";
  }
}

export function formatSupply(supply, decimals) {
  try {
    const n = Number(supply);
    if (Number.isFinite(n)) return n.toLocaleString();
    return String(supply);
  } catch {
    return String(supply);
  }
}

export function formatTimestamp(ms) {
  try {
    return new Date(ms).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

// Decode common wallet/RPC errors into friendly messages.
export function decodeError(e) {
  const code = e?.code;
  const msg = (e?.shortMessage || e?.info?.error?.message || e?.message || "")
    .toString()
    .toLowerCase();

  if (code === 4001 || code === "ACTION_REJECTED" || msg.includes("user rejected")) {
    return "Transaction rejected in your wallet.";
  }
  if (
    msg.includes("insufficient funds") ||
    msg.includes("insufficient balance") ||
    code === "INSUFFICIENT_FUNDS"
  ) {
    return "Not enough USDC for gas. Claim testnet USDC from the faucet.";
  }
  if (msg.includes("intrinsic gas") || msg.includes("gas required")) {
    return "Gas estimation failed. You may not have enough USDC for gas.";
  }
  if (msg.includes("nonce")) {
    return "Nonce error — try resetting your wallet's account activity, then retry.";
  }
  return e?.shortMessage || e?.message || "Something went wrong. Please try again.";
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
