// Có mạng thì luôn lấy bản mới, mất mạng thì dùng bản đã lưu. Audio lưu lại sau lần nghe đầu.
const C = "le-1";
const CORE = ["./", "css/style.css", "manifest.webmanifest", "icons/icon.svg", ...["app", "ui", "diff", "words", "store", "ai", "speech", "grade", "boxes", "lookup", "youtube", "practice", "quiz", "assistant", "views/vocab", "views/video", "views/speak", "views/read", "views/translate", "views/misc"].map(x => `js/${x}.js`), ...["dialogues", "reading", "translate", "roleplay", "videos", "vocab/phase1", "vocab/phase2", "vocab/phase3", "vocab/it", "vocab/office", "vocab/noaudio"].map(x => `data/${x}.js`)];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("le-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;   // không đụng tới DeepSeek và YouTube
  const keep = r => { if (r.status === 200) { const c = r.clone(); caches.open(C).then(x => x.put(u.pathname, c)); } return r; };
  if (u.pathname.endsWith(".mp3")) {
    // Lưu cả file; khi trình duyệt xin một đoạn (Range) thì trả đúng 206, Safari bắt buộc như vậy
    e.respondWith(caches.match(u.pathname).then(m => m || fetch(u.href).then(keep)).then(r => part(r, e.request.headers.get("range")))); return;
  }
  e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(u.pathname).then(m => m || (e.request.mode === "navigate" ? caches.match(new URL("./", self.registration.scope).pathname) : Response.error()))));
});
async function part(r, range) {
  const m = r.status === 200 && range && range.match(/^bytes=(\d+)-(\d*)$/); if (!m) return r;
  const b = await r.arrayBuffer(), a = +m[1], z = Math.min(b.byteLength - 1, m[2] ? +m[2] : Infinity);
  if (a > z) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${b.byteLength}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Length": String(z - a + 1), "Content-Range": `bytes ${a}-${z}/${b.byteLength}`, "Accept-Ranges": "bytes" } });
}
