// Only the explicitly prepared field shell and immutable build assets are cached.
// API responses, authenticated media and third-party requests always use network.
const prefix = "cemetery-field-shell-";
const control = "cemetery-field-control";
const pointer = "/__field_shell_version";
const shell = "/field/";
const asset = /^\/assets\/[\w.-]+\.(js|css|woff2?)$/u;
const types = {
  js: /^(text|application)\/javascript$/u,
  css: /^text\/css$/u,
  woff: /^font\/woff$/u,
  woff2: /^font\/woff2$/u,
};

function acceptable(response, pattern) {
  return (
    response?.status === 200 &&
    !response.redirected &&
    pattern.test(response.headers.get("content-type")?.split(";")[0].trim().toLowerCase())
  );
}

async function digestHex(bytes) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function valid(response, path, hash) {
  if (!acceptable(response, path === shell ? /^text\/html$/u : types[path.split(".").pop()]))
    return false;
  return (await digestHex(await response.clone().arrayBuffer())) === hash;
}

// Retain the original text pointer format for upgrades from the previous worker.
// Never infer readiness from cache creation order, which includes interrupted installs.
async function published() {
  const response = await caches.match(pointer, { cacheName: control });
  if (!response) return [];
  return [
    { name: await response.text(), count: Number(response.headers.get("current-count")) },
    {
      name: response.headers.get("previous-cache"),
      count: Number(response.headers.get("previous-count")),
    },
  ].filter((entry) => entry.name?.startsWith(prefix));
}

async function clean(keep) {
  for (const name of await caches.keys())
    if (name.startsWith(prefix) && !keep.includes(name)) await caches.delete(name);
}

async function lastComplete(versions) {
  for (const version of versions) {
    if (!(await caches.has(version.name))) continue;
    const cache = await caches.open(version.name);
    if (version.count && (await cache.keys()).length !== version.count) continue;
    const page = await cache.match(shell, { ignoreVary: true });
    if (page) return { version, page };
  }
}

async function prepareVersion() {
  const signal = AbortSignal.timeout(45000);
  const options = { cache: "no-store", redirect: "error", signal };
  const response = await fetch("/field-assets.json", options);
  if (!acceptable(response, /^application\/json$/u))
    throw new Error("Offline files are unavailable.");
  const { revision, files, hashes } = await response.json();
  if (
    typeof revision !== "string" ||
    !/^[a-f0-9]{16}$/u.test(revision) ||
    !Array.isArray(files) ||
    !files.length ||
    files.length > 200 ||
    new Set(files).size !== files.length ||
    !files.every((path) => typeof path === "string" && asset.test(path)) ||
    ![shell, ...files].every(
      (path) => typeof hashes?.[path] === "string" && /^[a-f0-9]{64}$/u.test(hashes[path]),
    )
  )
    throw new Error("Invalid offline file list.");

  const queue = [shell, ...files];
  const entries = Object.fromEntries(queue.map((path) => [path, hashes[path]]));
  const fingerprint = await digestHex(new TextEncoder().encode(JSON.stringify(entries)));
  if (!fingerprint.startsWith(revision)) throw new Error("Inconsistent offline file list.");

  const versions = await published();
  await clean(versions.map((entry) => entry.name));
  const base = prefix + revision + "-";
  const repair = versions[0]?.name.startsWith(base);
  // A matching revision can repair missing or damaged entries in place. All
  // other revisions use a private cache until every write succeeds.
  const name = repair ? versions[0].name : base + crypto.randomUUID();
  const cache = await caches.open(name);
  let previous;
  async function copyFile(path) {
    for (const { name: source } of versions) {
      const cached = await caches.match(path, { cacheName: source, ignoreVary: true });
      if (await valid(cached, path, hashes[path])) {
        if (source !== name) await cache.put(path, cached);
        return;
      }
    }
    const file = await fetch(path, options);
    if (!(await valid(file, path, hashes[path]))) throw new Error("Invalid offline file.");
    await cache.put(path, file);
  }
  async function copyFiles() {
    while (queue.length) {
      signal.throwIfAborted();
      await copyFile(queue.shift());
    }
  }
  try {
    // Wait for all writers to settle before removing a failed staging cache.
    const results = await Promise.allSettled(Array.from({ length: 4 }, copyFiles));
    if (results.some((result) => result.status === "rejected"))
      throw new Error("Offline download failed.");
    signal.throwIfAborted();
    if (repair) return revision;
    previous = (await lastComplete(versions))?.version;
    const headers = new Headers({ "current-count": String(files.length + 1) });
    if (previous) {
      headers.set("previous-cache", previous.name);
      headers.set("previous-count", String(previous.count));
    }
    await (await caches.open(control)).put(pointer, new Response(name, { headers }));
  } catch (error) {
    if (!repair) await caches.delete(name);
    throw error;
  }
  // Cleanup failures after publication can be retried on the next preparation.
  await clean([name, previous?.name]).catch(() => {});
  return revision;
}

let preparing;
function prepare() {
  // Share concurrent callers and serialize the old and installing workers.
  preparing ??= navigator.locks.request(control, prepareVersion).finally(() => {
    preparing = undefined;
  });
  return preparing;
}
self.addEventListener("install", (event) =>
  event.waitUntil(prepare().then(() => self.skipWaiting())),
);
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("message", (event) => {
  if (event.data?.type !== "prepare-field-shell") return;
  event.waitUntil(
    prepare()
      .then((revision) => event.ports[0]?.postMessage({ ok: true, revision }))
      .catch(() => event.ports[0]?.postMessage({ ok: false })),
  );
});

async function offlinePage(fallback) {
  try {
    return (await lastComplete(await published()))?.page ?? fallback;
  } catch {
    // Storage may be unavailable. Keep the server's response when possible.
    return fallback;
  }
}

async function fieldNavigation(request) {
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(), 5000);
  try {
    const signal = AbortSignal.any([request.signal, deadline.signal]);
    const response = await fetch(request, { signal });
    // Leave redirects, authentication challenges and rate limits to the browser.
    if ([408, 500, 502, 503, 504].includes(response.status)) return offlinePage(response);
    // Headers can arrive before a stalled HTML body. Read a copy of the small
    // field document so the original response retains its URL and headers.
    if (acceptable(response, /^text\/html$/u)) await response.clone().arrayBuffer();
    return response;
  } catch {
    request.signal.throwIfAborted();
    return offlinePage(Response.error());
  } finally {
    clearTimeout(timer);
  }
}

async function cachedAsset(request) {
  for (const { name } of await published()) {
    const cached = await caches.match(request, { cacheName: name, ignoreVary: true });
    if (cached) return cached;
  }
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (event.request.mode === "navigate" && ["/field", shell].includes(url.pathname)) {
    event.respondWith(fieldNavigation(event.request));
  } else if (asset.test(url.pathname) && !url.search) {
    event.respondWith(
      cachedAsset(event.request)
        .catch(() => undefined)
        .then((cached) => cached ?? fetch(event.request)),
    );
  }
});
