export function browserSecurityHeaders(options?: {
  auth0Domain?: string;
  development?: boolean;
  httpsOnly?: boolean;
}): Record<string, string>;
