# Arc Token Terminal

A focused, client-side React dApp for deploying ERC-20 tokens on the **Arc Testnet** (by Circle). USDC is the native gas token — **no ETH required**.

- **Stack:** React + ethers.js v6 + Tailwind CSS + Vite. No backend; everything runs client-side.
- **Network:** Arc Testnet (EVM-compatible, sub-second finality).

## Arc Testnet network config

These values are verified against [docs.arc.io](https://docs.arc.io/arc/references/connect-to-arc) and live in a single source of truth: `src/config/arc.js`.

| Param | Value |
|---|---|
| Chain ID (decimal) | `5042002` |
| Chain ID (hex) | `0x4cef52` *(derived from decimal in code, never hardcoded)* |
| RPC URL | `https://rpc.testnet.arc.network` |
| Block explorer | `https://testnet.arcscan.app` |
| Native currency | USDC, **18 decimals** |

> ⚠️ **Correctness notes**
> - `5042002 === 0x4cef52`. Hand-written hex values like `0x4CFC12` / `0x4CEE12` are **wrong**. The hex is computed from the decimal at runtime so it can't drift.
> - RPC + explorer are **HTTPS**. `http://` makes modern wallets look broken.
> - USDC is the **native gas token (18 decimals)** — gas balance is read with `eth_getBalance`, never an ERC-20 `balanceOf`.
> - After every deploy, `provider.getCode(address)` is checked — a `0x` result is treated as a failed deployment, never a success.

## Develop

```bash
npm install
npm run compile   # compiles contracts/ArcToken.sol -> src/contracts/arcToken.js (ABI + bytecode)
npm run dev
```

`npm run compile` is only needed if you change the Solidity source; the generated `src/contracts/arcToken.js` is committed.

## Build & deploy (Vercel / static hosting)

```bash
npm run build     # outputs to dist/
npm run preview   # preview the production build locally
```

> **Always run `npm run build` before deploying** — serving a stale static folder (e.g. an old `dist/`) will show old UI even after pushing new source.

## Contract

`contracts/ArcToken.sol` is a self-contained ERC-20 with optional **Mintable** / **Burnable** capabilities toggled via constructor flags, so one bytecode blob serves every option combination. Constructor:

```
constructor(string name, string symbol, uint8 decimals, uint256 initialSupply /* base units */, bool mintable, bool burnable)
```

The initial supply is minted to the deployer.

## Notes on ERC-20 transfers vs. native gas

Native USDC gas (paid automatically by the wallet) is entirely separate from ERC-20 token transfers. If you add a flow that moves ERC-20 tokens, handle it as a distinct **approval flow**: `approve()` → allowance check → decimal-aware amount conversion. Do not conflate it with the native gas balance.
