/* SaylientAI extension — pure timing helpers (no chrome APIs, no DOM).
 * Shared by the side panel (debounce + 3-second round throttle) and the
 * content script (mutation coalescing). Unit-tested in Node.
 */

export interface Debounced<A extends unknown[]> {
  (...args: A): void;
  cancel(): void;
}

/** Call `fn` only after `waitMs` with no further call. Each call
 * resets the timer. Returns a function with a `.cancel()` method. */
export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  waitMs: number,
): Debounced<A> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const debounced = ((...args: A) => {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, waitMs);
  }) as Debounced<A>;
  debounced.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };
  return debounced;
}

export interface Throttle {
  allows(nowMs: number): boolean;
  mark(nowMs: number): void;
  reset(): void;
}

/** Minimum-gap gate: `allows(nowMs)` is true only when at least
 * `minGapMs` has passed since the last allowed call (or never).
 * The caller records the allowed call with `mark(nowMs)`. */
export function createThrottle(minGapMs: number): Throttle {
  let lastAllowed: number | null = null;
  return {
    allows(nowMs: number): boolean {
      if (lastAllowed === null) return true;
      return nowMs - lastAllowed >= minGapMs;
    },
    mark(nowMs: number): void {
      lastAllowed = nowMs;
    },
    reset(): void {
      lastAllowed = null;
    },
  };
}
