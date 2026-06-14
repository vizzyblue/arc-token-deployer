import { useCallback, useEffect, useState } from "react";

const KEY = "arc-tokens";

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function save(tokens) {
  try {
    localStorage.setItem(KEY, JSON.stringify(tokens));
  } catch {
    /* ignore quota errors */
  }
}

export function useTokens() {
  const [tokens, setTokens] = useState(load);

  useEffect(() => {
    save(tokens);
  }, [tokens]);

  // Sync across tabs.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEY) setTokens(load());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addToken = useCallback((token) => {
    setTokens((prev) => {
      // de-dupe by address (case-insensitive)
      const exists = prev.some(
        (t) => t.address?.toLowerCase() === token.address?.toLowerCase()
      );
      if (exists) return prev;
      return [token, ...prev];
    });
  }, []);

  const removeToken = useCallback((address) => {
    setTokens((prev) =>
      prev.filter((t) => t.address?.toLowerCase() !== address?.toLowerCase())
    );
  }, []);

  const setVerified = useCallback((address, verified) => {
    setTokens((prev) =>
      prev.map((t) =>
        t.address?.toLowerCase() === address?.toLowerCase()
          ? { ...t, verified }
          : t
      )
    );
  }, []);

  return { tokens, addToken, removeToken, setVerified };
}
