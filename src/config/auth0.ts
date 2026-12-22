import { isAuth0Hostname } from "../../shared/browserSecurityHeaders.mjs";
import type { AppEnvironment } from "../../shared/appEnvironment.mjs";

type Settings = {
  mode?: string;
  domain?: string;
  clientId?: string;
  audience?: string;
  scope?: string;
};

export function resolveAuth0Config(settings: Settings, environment: AppEnvironment) {
  const { domain, clientId, audience } = settings;
  const mode = settings.mode?.toLowerCase();
  // Local development and browser fixtures can run without tenant credentials.
  if (
    mode === "disabled" ||
    (mode === undefined &&
      !domain &&
      !clientId &&
      !audience &&
      (environment === "DEV" || environment === "TEST"))
  ) {
    return { mode: "disabled" } as const;
  }
  if (
    (mode !== undefined && mode !== "auth0") ||
    !isAuth0Hostname(domain) ||
    !clientId ||
    /\s/u.test(clientId) ||
    !audience ||
    /\s/u.test(audience)
  ) {
    return { mode: "invalid" } as const;
  }
  return {
    mode: "auth0",
    domain,
    clientId,
    audience,
    scope: settings.scope ?? "read:cemetery write:cemetery read:deeds write:deeds",
  } as const;
}
