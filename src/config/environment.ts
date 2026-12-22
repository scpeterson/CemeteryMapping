import { resolveAuth0Config } from "./auth0";
import { resolveAppEnvironment, type AppEnvironment } from "../../shared/appEnvironment.mjs";
export type { AppEnvironment } from "../../shared/appEnvironment.mjs";
export type AppVersionMetadata = {
  version: string;
  gitSha: string;
  buildTime: string;
  environment: AppEnvironment;
};

export const appEnvironment = resolveAppEnvironment(
  import.meta.env.VITE_APP_ENV,
  import.meta.env.MODE,
);
export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "/api";
export const appVersionMetadata: AppVersionMetadata = {
  version: __APP_VERSION__,
  gitSha: __GIT_SHA__,
  buildTime: __BUILD_TIME__,
  environment: appEnvironment,
};

export const authConfig = resolveAuth0Config(
  {
    mode: import.meta.env.VITE_AUTH_MODE,
    domain: import.meta.env.VITE_AUTH0_DOMAIN,
    clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
    audience: import.meta.env.VITE_AUTH0_AUDIENCE,
    scope: import.meta.env.VITE_AUTH0_SCOPE,
  },
  appEnvironment,
);
