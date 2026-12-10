import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chmodSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { browserSecurityHeaders } from "../shared/browserSecurityHeaders.mjs";

const directory = mkdtempSync(join(tmpdir(), "cemetery-header-check-"));
const name = `cemetery-header-${randomUUID()}`;
const image = /image: (nginx:[^\s]+)/u.exec(readFileSync("deploy/test/compose.yaml", "utf8"))?.[1];
assert.ok(image, "A pinned nginx image is required");
function docker(args, allowFailure = false, input) {
  const result = spawnSync("docker", args, { encoding: "utf8", input, timeout: 120000 });
  if (result.error || (!allowFailure && result.status !== 0)) throw new Error(`nginx header check: docker ${args[0]} failed`);
  return `${result.stdout ?? ""}${result.stderr ?? ""}`;
}
try {
  // Only public fixture files are mounted. Linux workers need explicit traversal
  // and read permissions; Docker Desktop can hide a mkdtemp mode-0700 failure.
  chmodSync(directory, 0o755);
  mkdirSync(join(directory, "assets"), { mode: 0o755 });
  writeFileSync(join(directory, "index.html"), "<!doctype html><title>Header fixture</title>");
  writeFileSync(join(directory, "assets/probe.js"), "/* fixture */");
  const config = readFileSync("deploy/test/nginx.conf", "utf8") + '\nserver { listen 127.0.0.1:3001; location / { return 401; } }\n';
  writeFileSync(join(directory, "nginx.conf"), config);
  for (const path of ["index.html", "assets/probe.js", "nginx.conf"]) chmodSync(join(directory, path), 0o644);
  docker(["run", "--detach", "--name", name, "--read-only", "--tmpfs", "/var/cache/nginx", "--tmpfs", "/var/run", "--tmpfs", "/tmp", "--mount", `type=bind,src=${directory},dst=/usr/share/nginx/html,readonly`, "--mount", `type=bind,src=${join(directory, "nginx.conf")},dst=/etc/nginx/conf.d/default.conf,readonly`, "--entrypoint", "nginx", image, "-g", "daemon off;"]);
  docker(["exec", name, "nginx", "-t"]);
  const expected = browserSecurityHeaders({ auth0Domain: "nhcemeteries-test.us.auth0.com", httpsOnly: true });
  for (const [path, status] of [["/", 200], ["/request-access", 200], ["/assets/probe.js", 200], ["/assets/missing.js", 404], ["/api/me", 401], ["/media/private.pdf", 401], ["/api/access-requests/unused", 404]]) {
    let output = "";
    for (let attempt = 0; attempt < 20; attempt++) {
      output = docker(["exec", "-i", name, "nc", "-w", "2", "127.0.0.1", "8080"], true, `GET ${path} HTTP/1.0\r\nHost: test.nhcemeteries.org\r\n\r\n`);
      if (/HTTP\/1\.[01] \d+/u.test(output)) break;
      await setTimeout(100);
    }
    assert.match(output, new RegExp(`HTTP/1\\.[01] ${status}`), path);
    for (const [header, value] of Object.entries({ ...expected, "Cache-Control": "no-store" })) {
      const line = output.split(/\r?\n/u).find(candidate => candidate.trim().toLowerCase().startsWith(`${header.toLowerCase()}:`));
      assert.equal(line?.trim().slice(header.length + 1).trim(), value, `${path}: ${header}; response=${output}`);
    }
    assert.ok(!/^Server: nginx\/\d/imu.test(output), "Do not expose the nginx version");
  }
  console.log("Pinned nginx: security and no-store headers passed on HTML, assets, protected API/media and error responses.");
} finally {
  spawnSync("docker", ["rm", "--force", name], { stdio: "ignore" });
  rmSync(directory, { recursive: true, force: true });
}
