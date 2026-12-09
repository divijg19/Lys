"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";

export type DebouncedCallback<A extends unknown[]> = ((...args: A) => void) & {
  cancel: () => void;
};

/**
 * A trailing-edge debounce for a callback, with a `cancel()`.
 *
 * The callback is kept in a ref so a new closure on every render does not reset the timer; the
 * delay and the cancel function are stable. Replaces `use-debounce`, which had exactly one
 * consumer.
 */
export function useDebouncedCallback<A extends unknown[]>(
  callback: (...args: A) => void,
  delay: number
): DebouncedCallback<A> {
  const callbackRef = useRef(callback);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  });

  const cancel = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // Do not leave a pending timer behind on unmount.
  useEffect(() => cancel, [cancel]);

  const debounced = useCallback(
    (...args: A) => {
      cancel();
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        callbackRef.current(...args);
      }, delay);
    },
    [cancel, delay]
  );

  return useMemo(() => Object.assign(debounced, { cancel }), [debounced, cancel]);
}
