import type { AdminTab } from "./adminWorkflowConfig";
import { useCallback, useLayoutEffect, useRef, useState, useMemo } from "react";

// Some workflows stay mounted across tab changes. Others unmount with the tab.
// Keep each search independent of other reads and of the writes it may follow.
export function useAdminSearch(
  filters: object,
  onError: (message: string | undefined) => void,
  activeTab?: AdminTab,
  owner?: AdminTab,
) {
  const [loading, setLoading] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const context = useMemo(() => ({ filters, activeTab }), [filters, activeTab]);
  const current = useRef<typeof context | null>(null);

  const cancel = useCallback(() => {
    if (!pending.current) return;
    pending.current.abort();
    pending.current = null;
    setLoading(false);
  }, []);

  useLayoutEffect(() => {
    current.current = context;
    return () => {
      current.current = null;
    };
  }, [context]);

  // Opening a tab can start its first request before React commits the tab change.
  // Cancel on departure, including background refreshes started by Bulk.
  useLayoutEffect(() => {
    if (activeTab !== owner) cancel();
  }, [activeTab, owner, cancel]);
  useLayoutEffect(() => cancel, [cancel]);

  async function run<T>(
    read: (signal: AbortSignal) => Promise<T>,
    apply: (data: T) => void,
    fallback: string,
  ) {
    // A completed write can call an old refresh callback after navigation or a filter change.
    if (current.current !== context) return;
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    onError(undefined);
    try {
      const data = await read(controller.signal);
      if (!controller.signal.aborted) apply(data);
    } catch (error) {
      if (!controller.signal.aborted) onError(error instanceof Error ? error.message : fallback);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  }
  return { loading, cancel, run };
}
