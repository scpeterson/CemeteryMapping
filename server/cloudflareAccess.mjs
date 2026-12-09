// This client owns exactly one dedicated Access group, never a whole policy.
export const managedGroupName = (environment) => `CemeteryMapping ${environment.toUpperCase()} approved users`;

export function loadCloudflareAccessConfig(env, environment) {
  const enabled = env.CLOUDFLARE_ACCESS_SYNC_ENABLED === "true";
  if (env.CLOUDFLARE_ACCESS_SYNC_ENABLED && !["true", "false"].includes(env.CLOUDFLARE_ACCESS_SYNC_ENABLED)) {
    throw new Error("CLOUDFLARE_ACCESS_SYNC_ENABLED must be true or false.");
  }
  const config = { enabled, accountId: env.CLOUDFLARE_ACCESS_ACCOUNT_ID?.trim(),
    groupId: env.CLOUDFLARE_ACCESS_GROUP_ID?.trim(), token: env.CLOUDFLARE_ACCESS_API_TOKEN?.trim(),
    groupName: managedGroupName(environment) };
  if (enabled && (!/^[a-f0-9]{32}$/iu.test(config.accountId ?? "") ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/iu.test(config.groupId ?? "") || !config.token)) {
    throw new Error("Cloudflare Access sync requires a valid account ID, dedicated group ID and server-side API token.");
  }
  return config;
}

const isEveryone = (rules) => Array.isArray(rules) && rules.length === 1 &&
  Object.keys(rules[0]).length === 1 && rules[0].everyone && Object.keys(rules[0].everyone).length === 0;
const isEmail = (rule) => Object.keys(rule).length === 1 && typeof rule.email?.email === "string";

export function createCloudflareAccessClient(config, { fetchImpl = fetch } = {}) {
  async function request(method, body) {
    let response;
    let data;
    try {
      response = await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${config.accountId}/access/groups/${config.groupId}`, {
        method, redirect: "error", signal: AbortSignal.timeout(8000),
        headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      data = await response.json();
    } catch {
      // Never propagate a response body, token, email list or fetch error to logs/UI.
      throw new Error("Cloudflare Access request failed or timed out.");
    }
    if (!response.ok || data.success !== true || !data.result) {
      throw new Error(`Cloudflare Access request rejected (HTTP ${response.status}).`);
    }
    return data.result;
  }
  function validateGroup(group) {
    const empty = isEveryone(group.include) && isEveryone(group.exclude);
    if (group.id !== config.groupId || group.name !== config.groupName || group.is_default === true ||
      !Array.isArray(group.include) || (!empty && (!group.include.every(isEmail) || group.exclude?.length)) || group.require?.length) {
      throw new Error("Cloudflare Access group is not the dedicated email-only managed group. Review its configuration.");
    }
  }
  return {
    async synchronize(emails) {
      const group = await request("GET");
      validateGroup(group);
      const normalized = [...new Set(emails.map(email => email.trim().toLowerCase()))].sort();
      // An explicitly excluded Everyone rule keeps an empty group fail-closed.
      const desired = { name: config.groupName, include: normalized.length ? normalized.map(email => ({ email: { email } })) : [{ everyone: {} }],
        exclude: normalized.length ? [] : [{ everyone: {} }], require: [], is_default: false };
      const matches = (current) => JSON.stringify([...new Set(current.include.filter(isEmail).map(rule => rule.email.email.toLowerCase()))].sort()) === JSON.stringify(normalized) &&
        (normalized.length > 0 || isEveryone(current.exclude));
      if (!matches(group)) await request("PUT", desired);
      const verified = await request("GET");
      validateGroup(verified);
      if (!matches(verified)) throw new Error("Cloudflare Access group readback did not match approved users.");
      return normalized.length;
    },
  };
}
