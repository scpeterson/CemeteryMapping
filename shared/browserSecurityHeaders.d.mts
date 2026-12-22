export function isAuth0Hostname(domain: unknown): domain is string;
export function browserSecurityHeaders(options?: {
  auth0Domain?: string;
  development?: boolean;
  httpsOnly?: boolean;
}): Record<string, string>;
