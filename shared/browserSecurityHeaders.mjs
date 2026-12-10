// A staged policy: enforce framing/base protections, observe resource restrictions.
export function browserSecurityHeaders({ auth0Domain = "", development = false, httpsOnly = false } = {}) {
  if (auth0Domain && !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/iu.test(auth0Domain)) {
    throw new Error("Browser security headers require a bare Auth0 hostname.");
  }
  const identity = auth0Domain ? [`https://${auth0Domain}`] : [];
  const maps = ["https://imagery.pasda.psu.edu", "https://gisdata.alleghenycounty.us"];
  const challenge = "https://challenges.cloudflare.com";
  const report = [
    "default-src 'self'",
    `script-src 'self' ${challenge} https://static.cloudflareinsights.com${development ? " 'unsafe-inline'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${maps.join(" ")}`,
    "font-src 'self' data:",
    `connect-src 'self' ${[...identity, ...maps, challenge, "https://cloudflareinsights.com", ...(development ? ["ws:"] : [])].join(" ")}`,
    `frame-src 'self' blob: ${[...identity, challenge].join(" ")}`,
    "worker-src 'self' blob:",
    "object-src 'self' blob:",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
  return {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN",
    "Content-Security-Policy": "frame-ancestors 'self'; base-uri 'self'",
    "Content-Security-Policy-Report-Only": report,
    "Permissions-Policy": "camera=(self), geolocation=(self), microphone=(), payment=(), usb=()",
    ...(httpsOnly ? { "Strict-Transport-Security": "max-age=300" } : {}),
  };
}
