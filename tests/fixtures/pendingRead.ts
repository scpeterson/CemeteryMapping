import { expect, type Page } from "@playwright/test";

// Hold one GET at the fetch boundary so a UI that only ignores stale results fails.
export async function holdRead(page: Page, path: string, query?: string) {
  await page.evaluate(
    ({ path, query }) => {
      const original = window.fetch;
      window.fetch = (input, init) => {
        const url = new URL(input instanceof Request ? input.url : input, location.href);
        if (
          (init?.method ?? (input instanceof Request ? input.method : "GET")) !== "GET" ||
          !url.pathname.endsWith(path) ||
          (query !== undefined && url.searchParams.get("q") !== query)
        )
          return original(input, init);
        const request = new Request(input, init);
        window.fetch = original;
        document.body.dataset.pendingRead = "started";
        return new Promise<Response>((_, reject) => {
          request.signal.addEventListener(
            "abort",
            () => {
              document.body.dataset.pendingRead = "aborted";
              reject(request.signal.reason);
            },
            { once: true },
          );
        });
      };
      delete document.body.dataset.pendingRead;
    },
    { path, query },
  );
  const body = page.locator("body");
  return {
    started: () => expect(body).toHaveAttribute("data-pending-read", "started"),
    aborted: () => expect(body).toHaveAttribute("data-pending-read", "aborted"),
  };
}
