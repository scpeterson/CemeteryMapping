import { expect, type Page } from "@playwright/test";

// Cold WebKit workers and the lazy map entry can outlive the ordinary 5s UI
// assertion budget. Keep this allowance local to real map startup, and report
// which sources are absent or still loading instead of sleeping or retrying a test.
export async function waitForMapSources(page: Page, sources: string[]) {
  await expect.poll(() => page.evaluate(ids => {
    const map = window.mapHighlightTest?.map;
    if (!map || !map.getContainer().isConnected) return { missing: ids, loading: [] };
    return {
      missing: ids.filter(id => !map.getSource(id)),
      loading: ids.filter(id => map.getSource(id) && !map.isSourceLoaded(id)),
    };
  }, sources), { timeout: 15_000, message: `Map startup: sources ready (${sources.join(", ")})` })
    .toEqual({ missing: [], loading: [] });
}
