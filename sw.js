/* global clients */
const ROOT = new URL(self.registration.scope);
const PREFIX = "crux-ui-" + encodeURIComponent(ROOT.pathname) + "-";
const CACHE = PREFIX + "f9e126b1abc590ac";
const ASSETS = new Set(["/","/demo.mp4","/pose.task","/icon.svg","/touch.png","/manifest.webmanifest","/icon-192.png","/icon-512.png","/wasm/vision_wasm_internal.js","/wasm/vision_wasm_internal.wasm","/wasm/vision_wasm_module_internal.js","/wasm/vision_wasm_module_internal.wasm","/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2","/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2","/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2","/assets/inter-greek-wght-normal-Cya7PFu9.woff2","/assets/inter-cyrillic-wght-normal-2agz58b6.woff2","/assets/inter-latin-wght-normal-B-_oQOMI.woff2","/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","/assets/index-l03Muv-K.css","/assets/PhoneAccess-DiQ_yfXx.css","/assets/StrengthPlan-BjUR1DQQ.css","/assets/index-CAUbwE0Y.js","/assets/Compare-DKPNC0w-.js","/assets/Climbs-DvysPAJw.js","/assets/TrainingPage-94__Xrck.js","/assets/arrow-up-right-BMEGN8CQ.js","/assets/Review-BwrLF8hl.js","/assets/PhoneAccess-uuDmSSNK.js","/assets/circle-check-DIQh52_p.js","/assets/SyncModal-BboYE6UK.js","/assets/index-BpyoeoV0.js","/assets/Upload-D8RXH6Rf.js","/assets/media-BM8EvpX7.js","/assets/lock-keyhole-DmPNpt7l.js","/assets/arrow-right-uiq2dM6x.js","/assets/onDeviceVideo-Dd_8uNYj.js","/assets/fallReplay-kh5AVO2X.js","/assets/vision_bundle-BJYbF9kA.js","/assets/PairExport-DedNNgr6.js","/assets/StrengthPlan-GKT1Ay_w.js","/assets/search-07O-7G15.js","/assets/circle-exclamation-point-CpSbzC3a.js","/assets/mountain-D_umq2Z8.js","/assets/shield-check-BXYL3WEs.js","/assets/arrow-left-CpCw9P-H.js","/assets/strengthExport-DWbtDg5j.js","/assets/jsQR-DPj0enbQ.js"]);
const here = (path) => new URL(path.slice(1), ROOT).href;
async function installFiles() {
  const cache = await caches.open(CACHE);
  await cache.addAll(
    [...ASSETS].map((path) => new Request(here(path), { cache: "reload" })),
  );
}
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      await installFiles();
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("message", (event) => {
  if (event.data !== "crux:installed" || !event.ports[0]) return;
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE);
        const saved = new Set((await cache.keys()).map((r) => r.url));
        const ready = [...ASSETS].every((path) => saved.has(here(path)));
        if (!ready) await installFiles();
        event.ports[0].postMessage({ ready: true });
      } catch {
        event.ports[0].postMessage({ ready: false });
      }
    })(),
  );
});
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
      }
      await clients.claim();
    })(),
  ),
);
async function serve(request, path) {
  const cache = await caches.open(CACHE);
  if (path === "/") {
    try {
      const response = await fetch(request, { cache: "no-store" });
      if (response.ok || response.status < 500) return response;
    } catch {
      /* Use the last complete build below. */
    }
  }
  const saved = await cache.match(here(path));
  if (!saved) return fetch(request);
  const range = request.headers.get("Range");
  if (path === "/demo.mp4" && range) {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!parts) return new Response(null, { status: 416 });
    const video = await saved.blob(),
      length = video.size;
    const start = parts[1]
      ? Number(parts[1])
      : Math.max(0, length - Number(parts[2]));
    const end =
      parts[1] && parts[2]
        ? Math.min(Number(parts[2]), length - 1)
        : length - 1;
    if (start > end || start >= length)
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": "bytes */" + length },
      });
    return new Response(video.slice(start, end + 1), {
      status: 206,
      headers: {
        "Content-Type": "video/mp4",
        "Accept-Ranges": "bytes",
        "Content-Length": String(end - start + 1),
        "Content-Range": "bytes " + start + "-" + end + "/" + length,
      },
    });
  }
  return saved;
}
self.addEventListener("fetch", (event) => {
  const r = event.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== ROOT.origin || !u.pathname.startsWith(ROOT.pathname)) return;
  const file = u.pathname.slice(ROOT.pathname.length);
  const path = file === "index.html" ? "/" : "/" + file;
  if (ASSETS.has(path)) event.respondWith(serve(r, path));
});
