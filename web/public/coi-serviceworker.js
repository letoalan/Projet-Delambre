/*!
 * coi-serviceworker (version minimale credentialless pour Delambre sur GitLab Pages)
 * Active Cross-Origin-Opener-Policy: same-origin et Cross-Origin-Embedder-Policy: credentialless
 * afin de permettre SharedArrayBuffer / WASM multi-thread sans casser les tuiles raster externes.
 */
if (typeof window === "undefined") {
  self.addEventListener("install", () => self.skipWaiting());
  self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

  self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.cache === "only-if-cached" && req.mode !== "same-origin") {
      return;
    }

    event.respondWith(
      fetch(req)
        .then((response) => {
          if (response.status === 0) {
            return response;
          }
          const headers = new Headers(response.headers);
          headers.set("Cross-Origin-Embedder-Policy", "credentialless");
          headers.set("Cross-Origin-Opener-Policy", "same-origin");
          return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers,
          });
        })
        .catch(() => fetch(req))
    );
  });
} else {
  (() => {
    if (window.crossOriginIsolated || !("serviceWorker" in navigator)) {
      return;
    }
    const reloadedKey = "delambre_coi_reloaded";
    navigator.serviceWorker
      .register("./coi-serviceworker.js")
      .then((reg) => {
        if (reg.active && !navigator.serviceWorker.controller) {
          if (!sessionStorage.getItem(reloadedKey)) {
            sessionStorage.setItem(reloadedKey, "1");
            window.location.reload();
          }
        }
        reg.addEventListener("updatefound", () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "activated" && !window.crossOriginIsolated) {
              if (!sessionStorage.getItem(reloadedKey)) {
                sessionStorage.setItem(reloadedKey, "1");
                window.location.reload();
              }
            }
          });
        });
      })
      .catch(() => {
        // Repli silencieux si le Service Worker est bloqué par la politique du poste
      });
  })();
}
