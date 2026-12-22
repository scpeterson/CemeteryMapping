import { createApiErrorHandler } from "./apiErrorHandler.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import {
  Auth0ProvisioningNotConfiguredError,
  createAuth0ManagementClient,
} from "./auth0Management.mjs";

const config = {
  domain: "cemetery-test.auth0.com",
  clientId: "management-client",
  clientSecret: "management-secret",
  connection: "Username-Password-Authentication",
};

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async text() {
      return JSON.stringify(body);
    },
  };
}

test("resolveOrCreateUser returns an existing Auth0 user id by email", async () => {
  const requests = [];
  const client = createAuth0ManagementClient(config, async (url, init) => {
    requests.push({ url, init });
    if (url.endsWith("/oauth/token"))
      return jsonResponse({ access_token: "token", expires_in: 3600 });
    if (url.includes("/api/v2/users-by-email")) {
      return jsonResponse([
        { user_id: "auth0|existing", email: "admin@example.test", name: "Existing Admin" },
      ]);
    }
    throw new Error(`Unexpected request: ${url}`);
  });

  const result = await client.resolveOrCreateUser({
    email: "admin@example.test",
    displayName: "Admin",
  });

  assert.deepEqual(result, {
    externalSubject: "auth0|existing",
    email: "admin@example.test",
    displayName: "Existing Admin",
    created: false,
    invitationSent: false,
  });
  assert.equal(requests.length, 2);
  assert.equal(requests[1].init.headers.Authorization, "Bearer token");
});

test("resolveOrCreateUser creates an Auth0 user when email is not found", async () => {
  const requests = [];
  const client = createAuth0ManagementClient(config, async (url, init) => {
    requests.push({ url, init });
    if (url.endsWith("/oauth/token"))
      return jsonResponse({ access_token: "token", expires_in: 3600 });
    if (url.includes("/api/v2/users-by-email")) return jsonResponse([]);
    if (url.endsWith("/api/v2/users")) {
      const body = JSON.parse(init.body);
      assert.equal(body.connection, "Username-Password-Authentication");
      assert.equal(body.email, "new@example.test");
      assert.equal(body.name, "New User");
      assert.equal(body.verify_email, true);
      assert.equal(body.email_verified, false);
      assert.match(body.password, /[a-z]/u);
      assert.match(body.password, /[A-Z]/u);
      assert.match(body.password, /\d/u);
      return jsonResponse(
        { user_id: "auth0|created", email: "new@example.test", name: "New User" },
        201,
      );
    }
    throw new Error(`Unexpected request: ${url}`);
  });

  const result = await client.resolveOrCreateUser({
    email: "new@example.test",
    displayName: "New User",
  });

  assert.equal(result.externalSubject, "auth0|created");
  assert.equal(result.created, true);
  assert.equal(requests.length, 3);
});

test("resolveOrCreateUser sends a password reset invitation email when configured", async () => {
  const requests = [];
  const client = createAuth0ManagementClient(
    { ...config, passwordResetClientId: "spa-client" },
    async (url, init) => {
      requests.push({ url, init });
      if (url.endsWith("/oauth/token"))
        return jsonResponse({ access_token: "token", expires_in: 3600 });
      if (url.includes("/api/v2/users-by-email")) return jsonResponse([]);
      if (url.endsWith("/api/v2/users"))
        return jsonResponse(
          { user_id: "auth0|created", email: "new@example.test", name: "New User" },
          201,
        );
      if (url.endsWith("/dbconnections/change_password")) {
        assert.deepEqual(JSON.parse(init.body), {
          client_id: "spa-client",
          email: "new@example.test",
          connection: "Username-Password-Authentication",
        });
        return jsonResponse("We've just sent you an email to reset your password.");
      }
      throw new Error(`Unexpected request: ${url}`);
    },
  );

  const result = await client.resolveOrCreateUser({
    email: "new@example.test",
    displayName: "New User",
  });

  assert.equal(result.externalSubject, "auth0|created");
  assert.equal(result.created, true);
  assert.equal(result.invitationSent, true);
  assert.equal(requests.length, 4);
});

test("resolveOrCreateUser requires Auth0 Management API configuration", async () => {
  const client = createAuth0ManagementClient({ domain: "cemetery-test.auth0.com" }, async () => {
    throw new Error("Fetch should not be called.");
  });

  await assert.rejects(
    () => client.resolveOrCreateUser({ email: "missing@example.test", displayName: "" }),
    Auth0ProvisioningNotConfiguredError,
  );
});

const account = { email: "new@example.test", displayName: "New User" };
const identity = { user_id: "auth0|new", email: account.email };
const tokenResponse = () => jsonResponse({ access_token: "token", expires_in: 3600 });

test("concurrent lookups share token acquisition, including early renewal, but keep separate results", async (t) => {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  let tokens = 0;
  const headers = [];
  const client = createAuth0ManagementClient(config, async (url, init) => {
    if (url.endsWith("/oauth/token"))
      return jsonResponse({ access_token: "token-" + ++tokens, expires_in: 3600 });
    headers.push(init.headers.Authorization);
    const email = new URL(url).searchParams.get("email");
    return jsonResponse([{ user_id: "auth0|" + email, email }]);
  });
  const emails = ["one@example.test", "two@example.test"];
  const pair = () => Promise.all(emails.map((email) => client.resolveOrCreateUser({ email })));
  assert.deepEqual(
    (await pair()).map((user) => user.email),
    emails,
  );
  now += 3_539_000; // 61 seconds left before expiry
  await pair();
  assert.equal(tokens, 1);
  now += 1000;
  await pair();
  assert.equal(tokens, 2);
  assert.deepEqual(headers, [
    ...Array(4).fill("Bearer token-1"),
    "Bearer token-2",
    "Bearer token-2",
  ]);
});

test("a failed shared token request releases all callers and permits a later attempt", async () => {
  let attempts = 0;
  const client = createAuth0ManagementClient(config, async (url) => {
    if (!url.endsWith("/oauth/token")) return jsonResponse([identity]);
    if (++attempts === 1) throw new Error("private network detail");
    return tokenResponse();
  });
  const results = await Promise.allSettled([
    client.resolveOrCreateUser(account),
    client.resolveOrCreateUser(account),
  ]);
  assert.equal(attempts, 1);
  for (const result of results) {
    assert.equal(result.status, "rejected");
    assert.equal(result.reason.code, "auth0_unavailable");
    assert.doesNotMatch(result.reason.stack, /private network detail/);
  }
  assert.equal((await client.resolveOrCreateUser(account)).created, false);
  assert.equal(attempts, 2);
});

test("a rejected token is replaced on the next lookup without replaying the failed request", async () => {
  let tokens = 0;
  const client = createAuth0ManagementClient(config, async (url) => {
    if (url.endsWith("/oauth/token")) {
      tokens++;
      return tokenResponse();
    }
    return tokens === 1 ? jsonResponse({ message: "private" }, 401) : jsonResponse([identity]);
  });
  await assert.rejects(client.resolveOrCreateUser(account), { status: 502 });
  assert.equal(tokens, 1);
  assert.equal((await client.resolveOrCreateUser(account)).created, false);
  assert.equal(tokens, 2);
});

for (const [label, response, expected] of [
  ["rate limit", jsonResponse({ message: "private" }, 429), 503],
  ["provider outage", jsonResponse({ message: "private" }, 503), 503],
  ["invalid JSON", new Response("<html>private</html>"), 502],
  ["invalid list", jsonResponse({}), 502],
  ["missing subject", jsonResponse([{ email: account.email }]), 502],
  ["invalid display name", jsonResponse([{ ...identity, name: {} }]), 502],
  ["wrong email", jsonResponse([{ ...identity, email: "other@example.test" }]), 502],
]) {
  test(`lookup rejects ${label} without attempting account creation`, async () => {
    const paths = [];
    const client = createAuth0ManagementClient(config, async (url) => {
      paths.push(new URL(url).pathname);
      return url.endsWith("/oauth/token") ? tokenResponse() : response;
    });
    await assert.rejects(client.resolveOrCreateUser(account), (error) => {
      assert.equal(error.status, expected);
      assert.doesNotMatch(error.stack, /private/);
      return true;
    });
    assert.deepEqual(paths, ["/oauth/token", "/api/v2/users-by-email"]);
  });
}

const paths = [
  "/oauth/token",
  "/api/v2/users-by-email",
  "/api/v2/users",
  "/dbconnections/change_password",
];
for (const [step, code] of [
  "auth0_timeout",
  "auth0_timeout",
  "auth0_creation_unconfirmed",
  "auth0_invitation_unconfirmed",
].entries()) {
  test(`deadline covers ${paths[step]} without replaying writes`, async (t) => {
    const calls = [];
    const controllers = [];
    t.mock.method(AbortSignal, "timeout", (ms) => {
      assert.equal(ms, 10_000);
      const controller = new AbortController();
      controllers.push(controller);
      return controller.signal;
    });
    const client = createAuth0ManagementClient(
      { ...config, passwordResetClientId: "spa" },
      async (url, init) => {
        const index = calls.length;
        calls.push(new URL(url).pathname);
        assert.equal(init.redirect, "error");
        assert.equal(init.signal, controllers[index].signal);
        if (index === step) {
          const interrupt = () => {
            controllers[index].abort();
            init.signal.throwIfAborted();
          };
          if (step === 0) return interrupt();
          return { ok: true, text: interrupt };
        }
        if (index === 0) return tokenResponse();
        if (index === 1) return jsonResponse([]);
        return jsonResponse(identity, 201);
      },
    );
    await assert.rejects(client.resolveOrCreateUser(account), { status: 504, code });
    assert.deepEqual(calls, paths.slice(0, step + 1));
  });
}

for (const stage of ["creation", "invitation"]) {
  test(`a lost ${stage} response is reconciled by email without replaying writes`, async () => {
    const calls = [];
    let created = false;
    const client = createAuth0ManagementClient(
      { ...config, passwordResetClientId: "spa" },
      async (url) => {
        const path = new URL(url).pathname;
        calls.push(path);
        if (path === "/oauth/token") return tokenResponse();
        if (path === "/api/v2/users-by-email") return jsonResponse(created ? [identity] : []);
        if (path === "/api/v2/users") {
          created = true;
          if (stage === "invitation") return jsonResponse(identity, 201);
        }
        throw new Error("lost response");
      },
    );
    await assert.rejects(client.resolveOrCreateUser(account), {
      code: `auth0_${stage}_unconfirmed`,
      status: 503,
    });
    const expected = stage === "creation" ? paths.slice(0, 3) : paths;
    assert.deepEqual(calls, expected);
    const result = await client.resolveOrCreateUser(account);
    assert.equal(result.created, false);
    assert.equal(result.externalSubject, identity.user_id);
    assert.equal(result.invitationSent, false);
    assert.deepEqual(calls, [...expected, "/api/v2/users-by-email"]);
  });
}

test("invalid tokens are never used and malformed creation responses cannot trigger an invitation", async () => {
  const calls = [];
  let malformed = true;
  const client = createAuth0ManagementClient(
    { ...config, passwordResetClientId: "spa" },
    async (url) => {
      const path = new URL(url).pathname;
      calls.push(path);
      if (path === paths[0]) return malformed ? jsonResponse({}) : tokenResponse();
      if (path === paths[1]) return jsonResponse([]);
      return jsonResponse({ email: account.email }, 201);
    },
  );
  await assert.rejects(client.resolveOrCreateUser(account), { code: "auth0_invalid_response" });
  assert.deepEqual(calls, [paths[0]]);
  malformed = false;
  await assert.rejects(client.resolveOrCreateUser(account), { code: "auth0_creation_unconfirmed" });
  assert.deepEqual(calls, [paths[0], ...paths.slice(0, 3)]);
});

test("API errors preserve a support reference and redact Auth0 response details from logs and clients", async (t) => {
  const client = createAuth0ManagementClient(config, async () =>
    jsonResponse({ error_description: "private upstream details" }, 503),
  );
  const recorded = [];
  const pool = {
    query: async (_sql, values) => {
      recorded.push(values);
      return { rows: [{}] };
    },
  };
  const log = t.mock.method(console, "error", () => {});
  const handler = createApiErrorHandler(pool, { appEnv: "test" }, {});
  let status, body;
  const response = {
    status(value) {
      status = value;
      return this;
    },
    json(value) {
      body = value;
    },
  };
  await client
    .resolveOrCreateUser(account)
    .catch((error) =>
      handler(error, { method: "POST", url: "/api/admin/auth0-users/resolve" }, response),
    );
  assert.equal(status, 503);
  assert.equal(body.code, "auth0_unavailable");
  assert.match(body.referenceId, /^[a-f0-9-]{36}$/u);
  assert.equal(recorded[0][8], status);
  assert.equal(JSON.parse(recorded[0][14]).referenceId, body.referenceId);
  assert.doesNotMatch(
    JSON.stringify([recorded, body, log.mock.calls[0].arguments[1].stack]),
    /private upstream details|management-secret|new@example/,
  );
});
