import { ResponseContractError } from "../../shared/recordResponseContracts.mjs";
type AccessTokenProvider = () => Promise<string | undefined>;

let accessTokenProvider: AccessTokenProvider | undefined;
let authSessionVersion = 0;
const sessionListeners = new Set<() => void>();

export const getAuthSessionVersion = () => authSessionVersion;
export function subscribeAuthSession(listener: () => void) {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

export const normalizeBaseUrl = (baseUrl: string) => baseUrl.replace(/\/$/u, "");

export function setAccessTokenProvider(provider: AccessTokenProvider | undefined) {
  if (accessTokenProvider === provider) return;
  accessTokenProvider = provider;
  authSessionVersion++;
  for (const listener of sessionListeners) listener();
}

export async function authorizedFetch(url: string, init?: RequestInit) {
  let token: string | undefined;
  try {
    token = await accessTokenProvider?.();
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    // Auth0's stable error codes survive SDK subclasses and browser realms.
    // Keep this module independent of the lazily loaded authentication SDK.
    const code = error && typeof error === "object" && "error" in error ? error.error : undefined;
    if (code === "network_error") {
      throw new ApiError(
        "Couldn't reach the sign-in service. Check your connection and try again.",
        0,
      );
    }
    if (code === "timeout") {
      throw new ApiError(
        "The sign-in service took too long to respond. Check your connection and try again.",
        0,
      );
    }
    if (
      typeof code === "string" &&
      [
        "login_required",
        "interaction_required",
        "consent_required",
        "invalid_grant",
        "missing_refresh_token",
        "mfa_required",
      ].includes(code)
    ) {
      throw new ApiError("Your session could not be verified. Sign in again and try again.", 401);
    }
    throw new ApiError(
      "Your session could not be verified. Try again or contact an administrator.",
      0,
    );
  }
  const headers = new Headers(init?.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  try {
    return await fetch(url, { ...init, headers });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
  }
}

async function responseErrorDetail(
  response: Response,
): Promise<{ error?: string; referenceId?: string; code?: string }> {
  try {
    const body = (await response.clone().json()) as {
      error?: unknown;
      code?: unknown;
      referenceId?: unknown;
    } | null;
    return {
      error: typeof body?.error === "string" ? body.error.trim() : undefined,
      code: typeof body?.code === "string" ? body.code : undefined,
      referenceId:
        typeof body?.referenceId === "string" && /^[a-zA-Z0-9-]{1,80}$/u.test(body.referenceId)
          ? body.referenceId
          : undefined,
    };
  } catch {
    return {};
  }
}

// Never display upstream response text for server errors.
function serverErrorMessage(code?: string) {
  switch (code) {
    case "auth0_timeout":
      return "Auth0 timed out before account creation. Try again in a moment.";
    case "auth0_unavailable":
      return "Auth0 is temporarily unavailable. Try again later.";
    case "auth0_invalid_response":
      return "Auth0 could not verify the account. Contact a system administrator.";
    case "auth0_creation_unconfirmed":
      return "Auth0 account creation could not be confirmed. Check the account by email in Auth0 before trying again.";
    case "auth0_invitation_unconfirmed":
      return "The Auth0 account was created, but the invitation could not be confirmed. Check password setup with a system administrator, then save again using the same email.";
    default:
      return "Something went wrong on the server. Please try again. If this continues, contact an administrator.";
  }
}

export async function jsonResponse<T>(
  response: Response,
  label: string,
  decode?: (value: unknown) => T,
): Promise<T> {
  if (!response.ok) {
    const detail = await responseErrorDetail(response);
    const messages: Record<number, string> = {
      400: detail.error || "Some information is invalid. Check your entries and try again.",
      401: "Your session has expired or you are signed out. Sign in again to continue.",
      403: "You don't have permission to perform this action. Contact an administrator if you need access.",
      404: "This record is no longer available. Reload the page to see the latest records.",
      409:
        detail.error ||
        "This record changed while you were editing it. Reload the latest version before saving again.",
      413:
        detail.error && detail.error !== "Request body is too large"
          ? detail.error
          : "This upload is too large. Choose a smaller file and try again.",
      415: "This file or request format is not supported. Choose a supported format and try again.",
      422: detail.error || "Some information is invalid. Check your entries and try again.",
      429: "Too many requests were made. Wait a moment and try again.",
    };
    let message =
      response.status >= 500
        ? serverErrorMessage(detail.code)
        : messages[response.status] ||
          "The request could not be completed. Reload the page and try again.";
    if (detail.referenceId) message += ` Reference: ${detail.referenceId}.`;
    throw new ApiError(message, response.status, label, detail.referenceId);
  }
  let value: unknown;
  try {
    value = await response.json();
  } catch (error) {
    if (decode && error instanceof SyntaxError) throw new ResponseContractError("response.json");
    throw error;
  }
  return decode ? decode(value) : (value as T);
}

export function jsonRequest(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export class ApiError extends Error {
  readonly status: number;
  readonly operation?: string;
  readonly referenceId?: string;
  constructor(message: string, status: number, operation?: string, referenceId?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.operation = operation;
    this.referenceId = referenceId;
  }
}

export const isRecordConflict = (error: unknown) =>
  error instanceof ApiError && error.status === 409;
