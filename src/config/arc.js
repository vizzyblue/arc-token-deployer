import { ethers } from "ethers";

// ---------------------------------------------------------------------------
// Arc Testnet — single source of truth.
// Values verified against https://docs.arc.io/arc/references/connect-to-arc
//
// IMPORTANT correctness notes (from Arc builder lessons + docs):
//  - Chain ID is 5042002. The hex is DERIVED from the decimal here so it can
//    never drift out of sync. (Hand-written hex values in the wild — including
//    0x4CFC12 and 0x4CEE12 — are WRONG. 5042002 === 0x4CEF52.)
//  - RPC + explorer are HTTPS. http:// makes modern wallets look broken.
//  - USDC is the NATIVE gas token with 18 decimals. Read the gas balance with
//    eth_getBalance — never an ERC-20 balanceOf.
// ---------------------------------------------------------------------------

export const CHAIN_ID_DEC = 5042002;
export const CHAIN_ID_HEX = "0x" + CHAIN_ID_DEC.toString(16); // -> 0x4cef52

export const ARC_TESTNET = {
  chainId: CHAIN_ID_HEX,
  chainName: "Arc Testnet",
  nativeCurrency: { name: "USD Coin", symbol: "USDC", decimals: 18 },
  rpcUrls: ["https://rpc.testnet.arc.network"],
  blockExplorerUrls: ["https://testnet.arcscan.app"],
};

export const RPC_URL = ARC_TESTNET.rpcUrls[0];
export const EXPLORER_URL = ARC_TESTNET.blockExplorerUrls[0];

// Native gas token (USDC) decimals — used for formatting eth_getBalance output.
export const GAS_DECIMALS = ARC_TESTNET.nativeCurrency.decimals;

export const LINKS = {
  faucet: "https://faucet.circle.com/",
  explorer: EXPLORER_URL,
  docs: "https://docs.arc.io",
};

// A read-only provider that always talks to Arc, independent of the wallet.
// Used for header gas pill + status bar polling so stats work pre-connect.
export const readProvider = new ethers.JsonRpcProvider(RPC_URL, {
  chainId: CHAIN_ID_DEC,
  name: "arc-testnet",
});

export function explorerTx(hash) {
  return `${EXPLORER_URL}/tx/${hash}`;
}
export function explorerAddress(addr) {
  return `${EXPLORER_URL}/address/${addr}`;
}
