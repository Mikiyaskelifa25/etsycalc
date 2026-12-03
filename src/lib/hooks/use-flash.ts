"use client";

import { useCallback, useRef, useState } from "react";

/** Small transient confirmation message for calculator actions. */
export function useFlash(timeoutMs = 2600): [string | null, (message: string) => void] {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = useCallback(
    (next: string) => {
      setMessage(next);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(null), timeoutMs);
    },
    [timeoutMs],
  );

  return [message, flash];
}
