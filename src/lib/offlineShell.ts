const timeoutMessage = "Offline files are still loading. Try again while connected.";

function waitForActivation(worker: ServiceWorker) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => finish(timeoutMessage), 60000);
    function finish(error?: string) {
      clearTimeout(timer);
      worker.removeEventListener("statechange", check);
      if (error) reject(new Error(error));
      else resolve();
    }
    function check() {
      if (worker.state === "activated") finish();
      if (worker.state === "redundant")
        finish("Offline preparation failed. Reconnect and try again.");
    }
    worker.addEventListener("statechange", check);
    check();
  });
}

async function prepare() {
  if (!("serviceWorker" in navigator))
    throw new Error(
      "This browser cannot prepare offline page loading. Device drafts can still be saved.",
    );
  if (import.meta.env.DEV)
    throw new Error(
      "This deployment cannot prepare offline page loading. Keep this page open while disconnected.",
    );
  const registration = await navigator.serviceWorker.register("/field-sw.js", { scope: "/field" });
  const worker = registration.installing ?? registration.waiting ?? registration.active;
  if (!worker) throw new Error("Offline preparation could not start.");
  // A successful install already prepared the shell. Only refresh an existing worker.
  if (worker.state !== "activated") await waitForActivation(worker);
  else
    await new Promise<void>((resolve, reject) => {
      const channel = new MessageChannel();
      const timer = setTimeout(() => {
        channel.port1.close();
        reject(new Error(timeoutMessage));
      }, 60000);
      channel.port1.onmessage = (event) => {
        clearTimeout(timer);
        channel.port1.close();
        if (event.data?.ok) resolve();
        else reject(new Error("Offline download was interrupted. Reconnect and try again."));
      };
      worker.postMessage({ type: "prepare-field-shell" }, [channel.port2]);
    });
  if (navigator.storage?.persist) await navigator.storage.persist().catch(() => false);
}

let preparing: Promise<void> | undefined;
export function prepareOfflineShell() {
  preparing ??= prepare().finally(() => {
    preparing = undefined;
  });
  return preparing;
}
