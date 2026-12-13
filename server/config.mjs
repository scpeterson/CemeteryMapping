import {loadMaintenanceEmailConfig} from './maintenanceEmail.mjs';
import { loadCloudflareAccessConfig } from "./cloudflareAccess.mjs";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const environments = new Set(["dev", "test", "stage", "prod"]);
const authModes = new Set(["disabled", "trusted-header", "auth0"]);

function parseEnvFile(contents) {
  return Object.fromEntries(
    contents
      .split(/\r?\n/u)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => {
        const separator = line.indexOf("=");
        if (separator === -1) return [line, ""];
        return [line.slice(0, separator), line.slice(separator + 1)];
      }),
  );
}

export function loadApiConfig() {
  const appEnv = (process.env.APP_ENV ?? "dev").toLowerCase();
  if (!environments.has(appEnv)) {
    throw new Error(`APP_ENV must be one of ${[...environments].join(", ")}. Received "${appEnv}".`);
  }

  const envPath = resolve(process.cwd(), "db", "env", `${appEnv}.env`);
  const localEnvPath = resolve(process.cwd(), "db", "env", `${appEnv}.local.env`);
  const fileEnv = {
    ...parseEnvFile(readFileSync(envPath, "utf8")),
    ...(existsSync(localEnvPath) ? parseEnvFile(readFileSync(localEnvPath, "utf8")) : {}),
  };

  const postgresPort = Number(process.env.PGPORT ?? fileEnv.POSTGRES_PORT ?? 5432);
  const apiPort = Number(process.env.API_PORT ?? 3001);
  const configuredAuthMode = process.env.AUTH_MODE?.trim();
  if ((appEnv === "stage" || appEnv === "prod") && !configuredAuthMode) {
    throw new Error(`AUTH_MODE=auth0 is required when APP_ENV=${appEnv}; authentication cannot default to disabled.`);
  }
  const authMode = (configuredAuthMode || "disabled").toLowerCase();
  if (!authModes.has(authMode)) {
    throw new Error(`AUTH_MODE must be one of ${[...authModes].join(", ")}. Received "${authMode}".`);
  }
  if ((appEnv === "stage" || appEnv === "prod") && authMode !== "auth0") {
    throw new Error(`AUTH_MODE must be auth0 when APP_ENV=${appEnv}.`);
  }
  const auth0Domain = process.env.AUTH0_DOMAIN;
  const auth0Audience = process.env.AUTH0_AUDIENCE;
  if (authMode === "auth0" && (!auth0Domain || !auth0Audience)) {
    throw new Error("AUTH0_DOMAIN and AUTH0_AUDIENCE are required when AUTH_MODE=auth0.");
  }
  const apiPassword = process.env.CEMETERY_API_PASSWORD ?? fileEnv.CEMETERY_API_PASSWORD;
  const databasePassword = process.env.PGPASSWORD ?? apiPassword ?? fileEnv.POSTGRES_PASSWORD;
  if (!String(databasePassword ?? "").trim()) {
    throw new Error(`A database password is required for APP_ENV=${appEnv}. Set PGPASSWORD or use the ignored ${appEnv}.local.env file.`);
  }

  const turnstileHostnames = (process.env.TURNSTILE_HOSTNAMES ?? "").split(",").map((value) => value.trim()).filter(Boolean);
  const turnstileRequired = appEnv === "stage" || appEnv === "prod" || (appEnv !== "dev" && authMode === "auth0") || Boolean(process.env.TURNSTILE_SECRET);
  if ((appEnv === "stage" || appEnv === "prod" || authMode === "auth0") && turnstileHostnames.some((hostname) => !/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/u.test(hostname) || hostname === "localhost" || hostname.endsWith(".localhost") || /^\d+\.\d+\.\d+\.\d+$/u.test(hostname))) {
    throw new Error("Hosted TURNSTILE_HOSTNAMES must contain exact public DNS hostnames, without URLs, ports, local domains or IP addresses.");
  }
  if ((appEnv === "stage" || appEnv === "prod" || authMode === "auth0") && /^[123]x0000000000000000000000000000000AA$/u.test(process.env.TURNSTILE_SECRET ?? "")) {
    throw new Error("Hosted access requests cannot use a Turnstile test secret.");
  }

  return {
    appEnv,
    apiPort,
    auth: {
      mode: authMode,
      subjectHeader: process.env.AUTH_TRUSTED_SUBJECT_HEADER ?? "x-cemetery-user-subject",
      emailHeader: process.env.AUTH_TRUSTED_EMAIL_HEADER ?? "x-cemetery-user-email",
      roleHeader: process.env.AUTH_TRUSTED_ROLE_HEADER ?? "x-cemetery-user-role",
      auth0: {
        domain: auth0Domain,
        audience: auth0Audience,
        issuerBaseUrl: auth0Domain ? `https://${auth0Domain.replace(/^https?:\/\//u, "").replace(/\/$/u, "")}` : undefined,
        management: {
          clientId: process.env.AUTH0_MANAGEMENT_CLIENT_ID,
          clientSecret: process.env.AUTH0_MANAGEMENT_CLIENT_SECRET,
          connection: process.env.AUTH0_MANAGEMENT_CONNECTION,
          passwordResetClientId: process.env.AUTH0_PASSWORD_RESET_CLIENT_ID,
        },
      },
    },
    cloudflareAccess: loadCloudflareAccessConfig(process.env, appEnv),
    maintenanceEmail: loadMaintenanceEmailConfig(process.env, appEnv),
    accessRequests: {
      // Hosted environments fail closed unless a real widget is configured.
      required: turnstileRequired,
      secret: process.env.TURNSTILE_SECRET,
      hostnames: turnstileHostnames,
      trustProxy: process.env.ACCESS_REQUEST_TRUST_PROXY === "loopback",
    },
    database: {
      host: process.env.PGHOST ?? "127.0.0.1",
      port: postgresPort,
      database: process.env.PGDATABASE ?? fileEnv.POSTGRES_DB,
      user: process.env.PGUSER ?? (apiPassword !== undefined ? "cemetery_api" : fileEnv.POSTGRES_USER),
      password: databasePassword,
    },
    placeSearch: {
      username: process.env.GEONAMES_USERNAME ?? fileEnv.GEONAMES_USERNAME,
      baseUrl: process.env.GEONAMES_BASE_URL ?? fileEnv.GEONAMES_BASE_URL ?? "https://secure.geonames.org",
      timeoutMs: Number(process.env.GEONAMES_TIMEOUT_MS ?? fileEnv.GEONAMES_TIMEOUT_MS ?? 5000),
    },
  };
}
