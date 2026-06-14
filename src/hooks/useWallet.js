import { useCallback, useEffect, useRef, useState } from "react";
import { ethers } from "ethers";
import {
  ARC_TESTNET,
  CHAIN_ID_DEC,
  CHAIN_ID_HEX,
  GAS_DECIMALS,
} from "../config/arc.js";

const HAS_ETH = typeof window !== "undefined" && !!window.ethereum;

// Centralised wallet state machine.
// Exposes: connect/disconnect, chain correctness, native USDC gas balance,
// and a BrowserProvider/signer for deploys.
export function useWallet() {
  const [hasWallet] = useState(HAS_ETH);
  const [address, setAddress] = useState(null);
  const [chainId, setChainId] = useState(null); // decimal number
  const [gasBalance, setGasBalance] = useState(null); // bigint (wei, 18dp)
  const [connecting, setConnecting] = useState(false);
  const [switching, setSwitching] = useState(false);

  const providerRef = useRef(null);

  const onArc = chainId === CHAIN_ID_DEC;
  const connected = !!address;

  const getProvider = useCallback(() => {
    if (!window.ethereum) return null;
    if (!providerRef.current) {
      providerRef.current = new ethers.BrowserProvider(window.ethereum, "any");
    }
    return providerRef.current;
  }, []);

  const refreshBalance = useCallback(
    async (addr = address) => {
      if (!addr || !window.ethereum) return;
      try {
        // USDC is the NATIVE gas token -> eth_getBalance, NOT balanceOf.
        const hex = await window.ethereum.request({
          method: "eth_getBalance",
          params: [addr, "latest"],
        });
        setGasBalance(BigInt(hex));
      } catch {
        /* ignore transient RPC errors */
      }
    },
    [address]
  );

  const syncChain = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      const hex = await window.ethereum.request({ method: "eth_chainId" });
      setChainId(parseInt(hex, 16));
    } catch {
      /* ignore */
    }
  }, []);

  const connect = useCallback(async () => {
    if (!window.ethereum) return { error: "no-wallet" };
    setConnecting(true);
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const addr = accounts?.[0] ?? null;
      setAddress(addr);
      await syncChain();
      if (addr) await refreshBalance(addr);
      return { address: addr };
    } catch (e) {
      return { error: e?.message || "connect-failed" };
    } finally {
      setConnecting(false);
    }
  }, [refreshBalance, syncChain]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setGasBalance(null);
  }, []);

  // Add + switch to Arc Testnet. Always sends the full config so the wallet
  // gets correct chain name / native currency / RPC / explorer.
  const switchToArc = useCallback(async () => {
    if (!window.ethereum) return { error: "no-wallet" };
    setSwitching(true);
    try {
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: CHAIN_ID_HEX }],
        });
      } catch (switchErr) {
        // 4902 = chain not added yet. Add it, then it becomes current.
        if (switchErr?.code === 4902 || /Unrecognized chain/i.test(switchErr?.message || "")) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [ARC_TESTNET],
          });
        } else if (switchErr?.code === 4001) {
          return { error: "rejected" };
        } else {
          // Fallback: try adding anyway.
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [ARC_TESTNET],
          });
        }
      }
      await syncChain();
      return { ok: true };
    } catch (e) {
      return { error: e?.message || "switch-failed" };
    } finally {
      setSwitching(false);
    }
  }, [syncChain]);

  const getSigner = useCallback(async () => {
    const provider = getProvider();
    if (!provider) throw new Error("No wallet provider");
    return provider.getSigner();
  }, [getProvider]);

  // Wire up wallet events + eager reconnect if already authorised.
  useEffect(() => {
    if (!window.ethereum) return;
    const eth = window.ethereum;

    eth
      .request({ method: "eth_accounts" })
      .then((accts) => {
        if (accts?.[0]) {
          setAddress(accts[0]);
          syncChain();
          refreshBalance(accts[0]);
        }
      })
      .catch(() => {});

    const onAccounts = (accts) => {
      const addr = accts?.[0] ?? null;
      setAddress(addr);
      if (addr) refreshBalance(addr);
      else setGasBalance(null);
    };
    const onChain = (hex) => {
      setChainId(parseInt(hex, 16));
      if (address) refreshBalance(address);
    };

    eth.on?.("accountsChanged", onAccounts);
    eth.on?.("chainChanged", onChain);
    return () => {
      eth.removeListener?.("accountsChanged", onAccounts);
      eth.removeListener?.("chainChanged", onChain);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll the gas balance while connected + on Arc.
  useEffect(() => {
    if (!connected || !onArc) return;
    const id = setInterval(() => refreshBalance(), 12000);
    return () => clearInterval(id);
  }, [connected, onArc, refreshBalance]);

  return {
    hasWallet,
    address,
    chainId,
    connected,
    onArc,
    gasBalance,
    gasDecimals: GAS_DECIMALS,
    connecting,
    switching,
    connect,
    disconnect,
    switchToArc,
    getSigner,
    getProvider,
    refreshBalance,
  };
}
