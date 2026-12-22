import { ApiError, SignInError } from "./apiClient";

const transientStatuses = new Set([0, 408, 429, 500, 502, 503, 504]);

export function abortableDelay(milliseconds: number, signal?: AbortSignal): Promise<void> {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, milliseconds);
    signal?.addEventListener("abort", abort, { once: true });
  });
}

export async function retryTransient<T>(
  operation: (timeoutMs: number) => Promise<T>,
  {
    attempts = 5,
    signal,
    delay = abortableDelay,
  }: {
    attempts?: number;
    signal?: AbortSignal;
    delay?: typeof abortableDelay;
  } = {},
): Promise<T> {
  if (!Number.isInteger(attempts) || attempts < 1)
    throw new RangeError("Attempts must be a positive integer.");
  const deadline = Date.now() + 45_000;
  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted();
    try {
      const remaining = deadline - Date.now();
      if (remaining <= 0)
        throw new ApiError("Map loading timed out. Check your connection and try again.", 0);
      const result = await operation(Math.min(20_000, remaining));
      signal?.throwIfAborted();
      return result;
    } catch (error) {
      signal?.throwIfAborted();
      if (
        attempt >= attempts ||
        !(error instanceof ApiError) ||
        error instanceof SignInError ||
        !transientStatuses.has(error.status)
      )
        throw error;
      const wait = Math.max(200 * 2 ** (attempt - 1), error.retryAfterMs ?? 0);
      // A long server cooldown belongs to a later manual retry. Never shorten it.
      if (wait > 10_000 || Date.now() + wait >= deadline) throw error;
      await delay(wait, signal);
    }
  }
}
