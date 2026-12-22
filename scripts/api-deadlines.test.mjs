import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "node:http";
import { once } from "node:events";
import {
  authorizedFetch,
  downloadFile,
  jsonResponse,
  publicFetch,
  setAccessTokenProvider,
  SignInError,
} from "../src/api/apiClient.ts";

function deadline(t) {
  const timer = new AbortController();
  const timeout = t.mock.method(AbortSignal, "timeout", () => timer.signal);
  return {
    expire: () => timer.abort(new DOMException("Timed out", "TimeoutError")),
    durations: () => timeout.mock.calls.map((call) => call.arguments[0]),
  };
}

test("a stalled sign-in expires without dispatching a late write", async (t) => {
  const timer = deadline(t);
  const token = Promise.withResolvers();
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response());
  setAccessTokenProvider(() => token.promise);
  t.after(() => setAccessTokenProvider(undefined));
  const result = authorizedFetch("/api/save", { method: "POST", timeoutMs: 123 });
  timer.expire();
  await assert.rejects(
    result,
    (error) => error instanceof SignInError && /sign-in service took too long/.test(error.message),
  );
  token.resolve("late");
  await token.promise;
  assert.deepEqual(timer.durations(), [123]);
  assert.equal(fetch.mock.callCount(), 0);
});

test("caller cancellation before or during sign-in preserves its reason", async (t) => {
  const caller = new AbortController();
  const reason = new Error("Changed selection");
  const token = t.mock.fn(() => new Promise(() => {}));
  setAccessTokenProvider(token);
  t.after(() => setAccessTokenProvider(undefined));
  const start = () => authorizedFetch("/api/test", { signal: caller.signal });
  const pending = start();
  caller.abort(reason);
  await assert.rejects(pending, (error) => error === reason);
  await assert.rejects(start(), (error) => error === reason);
  assert.equal(token.mock.callCount(), 1);
});

test("public submissions never attach the signed-in user's token", async (t) => {
  const token = t.mock.fn(async () => "private");
  setAccessTokenProvider(token);
  t.after(() => setAccessTokenProvider(undefined));
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response());
  await publicFetch("/api/access-requests", { method: "POST" });
  assert.equal(token.mock.callCount(), 0);
  assert.equal(fetch.mock.calls[0].arguments[1].headers.has("Authorization"), false);
});

for (const method of ["GET", "POST", "PUT", "PATCH", "DELETE"]) {
  test(method + " deadline aborts a stalled fetch once without replay", async (t) => {
    const timer = deadline(t);
    const fetch = t.mock.method(
      globalThis,
      "fetch",
      (_url, { signal }) =>
        new Promise((_, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason), { once: true });
        }),
    );
    const pending = authorizedFetch("/api/test", {
      method,
      ...(method === "POST" ? { body: new Blob(["photo"]) } : {}),
    });
    await Promise.resolve();
    timer.expire();
    await assert.rejects(
      pending,
      method === "GET" ? /server took too long/ : /Check whether the change was saved/,
    );
    assert.equal(fetch.mock.callCount(), 1);
    assert.deepEqual(timer.durations(), [method === "GET" ? 30000 : 120000]);
  });
}

test(
  "deadlines still abort real JSON, error and file streams after headers",
  { timeout: 10000 },
  async (t) => {
    const server = createServer((req, res) => {
      res.writeHead(req.url === "/error" ? 503 : 200);
      res.write("partial");
    });
    server.listen(0, "127.0.0.1");
    t.after(() => {
      server.close();
      server.closeAllConnections();
    });
    await once(server, "listening");
    const url = "http://127.0.0.1:" + server.address().port;
    await t.test("native deadline with a caller signal", async () => {
      const caller = new AbortController();
      const read = authorizedFetch(url + "/json", { timeoutMs: 50, signal: caller.signal }).then(
        (response) => jsonResponse(response, "Test"),
      );
      await assert.rejects(read, /server took too long/);
      assert.equal(caller.signal.aborted, false);
    });
    for (const path of ["/json", "/error", "/file"]) {
      await t.test(path, async (sub) => {
        const timer = deadline(sub);
        if (path === "/file") {
          const reading = Promise.withResolvers();
          const blob = Response.prototype.blob;
          sub.mock.method(Response.prototype, "blob", function () {
            reading.resolve();
            return blob.call(this);
          });
          const result = downloadFile(url + path, "File");
          await reading.promise;
          timer.expire();
          await assert.rejects(result, /server took too long/);
          assert.deepEqual(timer.durations(), [120000]);
        } else {
          const response = await authorizedFetch(url + path);
          const result = jsonResponse(response, "Test");
          timer.expire();
          await assert.rejects(
            result,
            path === "/error" ? { status: 503 } : /server took too long/,
          );
        }
      });
    }
  },
);
