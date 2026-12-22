import { randomBytes } from "node:crypto";

function normalizeDomain(domain) {
  return String(domain ?? "")
    .replace(/^https?:\/\//u, "")
    .replace(/\/$/u, "");
}

function auth0ApiBaseUrl(domain) {
  return `https://${normalizeDomain(domain)}`;
}

function isConfigured(config) {
  return Boolean(config?.domain && config?.clientId && config?.clientSecret && config?.connection);
}

function temporaryPassword() {
  return `${randomBytes(18).toString("base64url")}aA1!`;
}

// Use only local operation names and numeric status codes in diagnostics.
// Provider responses and fetch errors can contain sensitive account details.
export class Auth0ProvisioningError extends Error {
  constructor(operation, status, reason) {
    super(`Auth0 ${operation} failed: ${reason}`);
    this.status = status;
    if (operation === "invitation") this.code = "auth0_invitation_unconfirmed";
    else if (operation === "creation") this.code = "auth0_creation_unconfirmed";
    else if (status === 504) this.code = "auth0_timeout";
    else if (status === 503) this.code = "auth0_unavailable";
    else this.code = "auth0_invalid_response";
  }
}

function validUser(user, email) {
  return (
    typeof user?.user_id === "string" &&
    user.user_id.trim().length > 0 &&
    (user.name == null || typeof user.name === "string") &&
    typeof user.email === "string" &&
    user.email.toLowerCase() === email.toLowerCase()
  );
}

export class Auth0ProvisioningNotConfiguredError extends Error {
  constructor() {
    super("Auth0 user provisioning is not configured.");
  }
}

export function createAuth0ManagementClient(config, fetchImpl = globalThis.fetch) {
  let cachedToken;
  let tokenExpiresAt = 0;
  let pendingToken;

  async function request(operation, path, init, token) {
    const signal = AbortSignal.timeout(10_000);
    let response;
    let text;
    try {
      response = await fetchImpl(auth0ApiBaseUrl(config.domain) + path, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        redirect: "error",
        signal,
      });
      text = await response.text();
    } catch {
      if (signal.aborted) throw new Auth0ProvisioningError(operation, 504, "request timed out");
      throw new Auth0ProvisioningError(operation, 503, "service unavailable");
    }
    if (!response.ok) {
      // A late 401 must not evict a newer token. Never replay a write.
      if (response.status === 401 && token && token === cachedToken) cachedToken = undefined;
      const transient = response.status === 429 || response.status >= 500;
      throw new Auth0ProvisioningError(operation, transient ? 503 : 502, `HTTP ${response.status}`);
    }
    // Auth0 returns plain text when accepting a password reset request.
    if (operation === "invitation") return;
    try {
      return JSON.parse(text);
    } catch {
      throw new Auth0ProvisioningError(operation, 502, "invalid JSON");
    }
  }

  async function requestManagementToken() {
    if (!isConfigured(config)) throw new Auth0ProvisioningNotConfiguredError();
    if (!fetchImpl) throw new Error("Fetch is not available for Auth0 Management API calls.");
    if (cachedToken && Date.now() < tokenExpiresAt - 60_000) return cachedToken;

    // Share only token acquisition, never user lookups or writes.
    pendingToken ??= fetchToken().finally(() => {
      pendingToken = undefined;
    });
    return pendingToken;
  }

  async function fetchToken() {
    const domain = normalizeDomain(config.domain);
    const body = await request("token", "/oauth/token", {
      method: "POST",
      body: JSON.stringify({
        grant_type: "client_credentials",
        client_id: config.clientId,
        client_secret: config.clientSecret,
        audience: `https://${domain}/api/v2/`,
      }),
    });
    if (typeof body?.access_token !== "string" || !body.access_token.trim())
      throw new Auth0ProvisioningError("token", 502, "missing access token");
    cachedToken = body.access_token;
    tokenExpiresAt = Number.isFinite(body.expires_in) ? Date.now() + body.expires_in * 1000 : 0;
    return cachedToken;
  }

  async function findUserByEmail(email) {
    const token = await requestManagementToken();
    const users = await request(
      "lookup",
      `/api/v2/users-by-email?email=${encodeURIComponent(email)}`,
      { method: "GET" },
      token,
    );
    // Only a confirmed empty result permits account creation.
    if (!Array.isArray(users)) throw new Auth0ProvisioningError("lookup", 502, "invalid user list");
    if (!users.length) return undefined;
    const user = users.find((candidate) => validUser(candidate, email));
    if (!user) throw new Auth0ProvisioningError("lookup", 502, "missing matching user");
    return user;
  }

  async function createUser({ email, displayName }) {
    const token = await requestManagementToken();
    const user = await request(
      "creation",
      "/api/v2/users",
      {
        method: "POST",
        body: JSON.stringify({
          connection: config.connection,
          email,
          name: displayName || email,
          password: temporaryPassword(),
          verify_email: true,
          email_verified: false,
        }),
      },
      token,
    );
    if (!validUser(user, email))
      throw new Auth0ProvisioningError("creation", 502, "invalid created user");
    return user;
  }

  async function sendPasswordResetEmail(email) {
    if (!config.passwordResetClientId) return false;

    await request("invitation", "/dbconnections/change_password", {
      method: "POST",
      body: JSON.stringify({
        client_id: config.passwordResetClientId,
        email,
        connection: config.connection,
      }),
    });
    return true;
  }

  return {
    isConfigured: isConfigured(config),
    async resolveOrCreateUser({ email, displayName }) {
      const existingUser = await findUserByEmail(email);
      if (existingUser) {
        return {
          externalSubject: existingUser.user_id,
          email: existingUser.email ?? email,
          displayName: existingUser.name ?? displayName ?? "",
          created: false,
          invitationSent: false,
        };
      }

      const createdUser = await createUser({ email, displayName });
      const invitationSent = await sendPasswordResetEmail(createdUser.email ?? email);
      return {
        externalSubject: createdUser.user_id,
        email: createdUser.email ?? email,
        displayName: createdUser.name ?? displayName ?? "",
        created: true,
        invitationSent,
      };
    },
  };
}
