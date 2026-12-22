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

type ApiRequest = RequestInit & { timeoutMs?: number };
const transferTimeoutMs = 120_000;

// Fetch resolves at headers. Keep the same deadline through JSON and file reads.
const checkResponse = new WeakMap<Response, () => void>();

export function authorizedFetch(url: string, init?: ApiRequest) {
  return request(url, init, accessTokenProvider);
}

export function publicFetch(url: string, init?: ApiRequest) {
  return request(url, init);
}

async function request(url: string, init: ApiRequest = {}, provider?: AccessTokenProvider) {
  const { timeoutMs, signal: caller, ...options } = init;
  const read = ["GET", "HEAD"].includes((options.method ?? "GET").toUpperCase());
  caller?.throwIfAborted();
  const timeout = AbortSignal.timeout(timeoutMs ?? (read ? 30_000 : transferTimeoutMs));
  const signal = caller ? AbortSignal.any([caller, timeout]) : timeout;
  function check() {
    caller?.throwIfAborted();
    if (timeout.aborted)
      throw new ApiError(
        read
          ? "The server took too long to respond. Check your connection and try again."
          : "The request timed out. Check whether the change was saved before trying again.",
        0,
      );
  }

  const headers = new Headers(options.headers);
  // Even without a token, let effect cleanup cancel an abandoned load before dispatch.
  const token = await (provider ? getToken(provider, signal, caller) : undefined);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  check();
  try {
    const response = await fetch(url, { ...options, headers, signal });
    // A stalled error body must not turn a known 403 into a retryable timeout
    // or erase a 429/503 Retry-After header.
    checkResponse.set(response, response.ok ? check : () => caller?.throwIfAborted());
    return response;
  } catch (error) {
    check();
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
  }
}

// The SDK may share its token request. Stop waiting without cancelling other consumers.
async function getToken(
  provider: AccessTokenProvider,
  signal: AbortSignal,
  caller?: AbortSignal | null,
) {
  let abort!: () => void;
  const cancelled = new Promise<never>((_, reject) => {
    abort = () => reject(signal.reason);
    signal.addEventListener("abort", abort, { once: true });
  });
  try {
    return await Promise.race([provider(), cancelled]);
  } catch (error) {
    caller?.throwIfAborted();
    // Auth0's stable error codes survive SDK subclasses and browser realms.
    // Keep this module independent of the lazily loaded authentication SDK.
    const code = error && typeof error === "object" && "error" in error ? error.error : undefined;
    if (signal.aborted || code === "timeout") {
      throw new SignInError(
        "The sign-in service took too long to respond. Check your connection and try again.",
        0,
      );
    }
    if (error instanceof Error && error.name === "AbortError") throw error;
    if (code === "network_error") {
      throw new SignInError(
        "Couldn't reach the sign-in service. Check your connection and try again.",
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
      throw new SignInError(
        "Your session could not be verified. Sign in again and try again.",
        401,
      );
    }
    throw new SignInError(
      "Your session could not be verified. Try again or contact an administrator.",
      0,
    );
  } finally {
    signal.removeEventListener("abort", abort);
  }
}

export async function downloadFile(
  url: string,
  label: string,
  init: Pick<RequestInit, "signal" | "cache"> = {},
) {
  const response = await authorizedFetch(url, { ...init, timeoutMs: transferTimeoutMs });
  if (!response.ok) await jsonResponse(response, label);
  try {
    const blob = await response.blob();
    return { blob, headers: response.headers };
  } catch (error) {
    checkResponse.get(response)?.();
    throw error;
  }
}

function retryAfterMs(value: string | null) {
  if (!value) return undefined;
  if (/^\d+$/u.test(value)) return Number(value) * 1000;
  if (!/^[a-z]{3}, /iu.test(value)) return undefined;
  const time = Date.parse(value);
  return Number.isFinite(time) ? Math.max(0, time - Date.now()) : undefined;
}

async function responseErrorDetail(
  response: Response,
): Promise<{ error?: string; referenceId?: string; code?: string }> {
  try {
    const body = (await response.json()) as {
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
    checkResponse.get(response)?.();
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
    throw new ApiError(
      message,
      response.status,
      label,
      detail.referenceId,
      retryAfterMs(response.headers.get("Retry-After")),
    );
  }
  let value: unknown;
  try {
    value = await response.json();
  } catch (error) {
    checkResponse.get(response)?.();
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
  readonly retryAfterMs?: number;
  readonly status: number;
  readonly operation?: string;
  readonly referenceId?: string;
  constructor(
    message: string,
    status: number,
    operation?: string,
    referenceId?: string,
    retryAfterMs?: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryAfterMs = retryAfterMs;
    this.operation = operation;
    this.referenceId = referenceId;
  }
}

export class SignInError extends ApiError {}

export const isRecordConflict = (error: unknown) =>
  error instanceof ApiError && error.status === 409;
