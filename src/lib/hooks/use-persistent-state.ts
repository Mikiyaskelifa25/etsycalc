"use client";

import { useEffect, useState } from "react";

/**
 * Persist calculator form state in localStorage so sellers can come back and
 * pick up where they left off. No personal data is stored — only the form
 * values themselves, in the browser.
 */
export function usePersistentState<T extends object>(
  key: string,
  initial: T,
): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [state, setState] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<T>;
        // Merge so newly added fields keep their defaults.
        setState((prev) => ({ ...prev, ...saved }));
      }
    } catch {
      /* corrupted or unavailable storage — keep defaults */
    }
    setHydrated(true);
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* storage full or blocked — non-critical */
    }
  }, [state, hydrated, key]);

  return [state, setState, hydrated];
}
