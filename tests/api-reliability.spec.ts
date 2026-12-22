import { expect, test } from "@playwright/test";
import { ApiError, SignInError, jsonResponse } from "../src/api/apiClient";
import { retryTransient } from "../src/api/retry";
import { fixture } from "./fixtures/cemetery";

test("map retries respect server guidance and fall back to exponential delays", async () => {
  const waits: number[] = [];
  const statuses = [429, 503, 502, 500];
  const hints = ["2", "invalid", "0", "-1"];
  const result = await retryTransient(
    async (timeoutMs) => {
      expect(timeoutMs).toBe(20000);
      const status = statuses.shift();
      if (!status) return "ready";
      return jsonResponse(
        new Response("{}", { status, headers: { "Retry-After": hints.shift()! } }),
        "Map",
      );
    },
    {
      delay: async (ms) => {
        waits.push(ms);
      },
    },
  );
  expect(result).toBe("ready");
  expect(waits).toEqual([2000, 400, 800, 1600]);
});

test("HTTP date cooldowns, excessive waits and sign-in errors do not trigger early retries", async () => {
  const date = new Date(Date.now() + 60000).toUTCString();
  for (const value of [date, "60"]) {
    let calls = 0;
    await expect(
      retryTransient(
        async () => {
          calls++;
          return jsonResponse(
            new Response("{}", { status: 503, headers: { "Retry-After": value } }),
            "Map",
          );
        },
        {
          delay: async () => {
            throw new Error("Unexpected retry");
          },
        },
      ),
    ).rejects.toMatchObject({ status: 503 });
    expect(calls).toBe(1);
  }
  const failure = new SignInError("Sign-in unavailable", 0);
  await expect(
    retryTransient(
      async () => {
        throw failure;
      },
      {
        delay: async () => {
          throw new Error("Unexpected retry");
        },
      },
    ),
  ).rejects.toBe(failure);
});

test("the remaining startup budget limits later attempts", async () => {
  const original = Date.now;
  let now = 0;
  const limits: number[] = [];
  try {
    Date.now = () => now;
    await expect(
      retryTransient(
        async (limit) => {
          limits.push(limit);
          now += limit;
          throw new ApiError("Timed out", 0);
        },
        {
          delay: async (ms) => {
            now += ms;
          },
        },
      ),
    ).rejects.toThrow("Timed out");
  } finally {
    Date.now = original;
  }
  expect(limits).toEqual([20000, 20000, 4400]);
});

test("startup recovers after a temporary outage", async ({ page }) => {
  await fixture(page);
  let calls = 0;
  await page.route("**/api/cemetery-map", (route) => {
    calls++;
    return calls === 1 ? route.fulfill({ status: 503, json: {} }) : route.fallback();
  });
  await page.goto("/");
  // The search field mounts before the map response populates the cemetery list.
  await expect(page.getByRole("combobox", { name: "Cemetery", exact: true })).toContainText(
    "Test Cemetery",
  );
  expect(calls).toBe(2);
});
