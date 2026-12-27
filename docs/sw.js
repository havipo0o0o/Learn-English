// Trang được lưu sẵn trên máy nên mở nhanh và chạy khi mất mạng. Audio lưu lại sau lần nghe đầu.
// QUAN TRỌNG: mỗi lần sửa bất kỳ file nào trong docs/ thì tăng số ở dòng dưới, nếu không máy đã mở web sẽ vẫn dùng bản cũ.
const C = "le-8";
const CORE = ["./", "nap.html", "js/nap.js", "css/style.css", "fonts/be-vietnam-400.woff2", "fonts/be-vietnam-600.woff2", "fonts/be-vietnam-700.woff2", "fonts/noto-sans.woff2", "manifest.webmanifest", "icons/icon.svg", ...["app", "ui", "diff", "words", "store", "ai", "speech", "grade", "boxes", "lookup", "youtube", "level", "done", "keys", "dictation", "practice", "quiz", "assistant", "views/vocab", "views/video", "views/speak", "views/read", "views/translate", "views/misc"].map(x => `js/${x}.js`), ...["dialogues", "reading", "translate", "roleplay", "videos", "vocab/phase1", "vocab/phase2", "vocab/phase3", "vocab/it", "vocab/office", "vocab/noaudio"].map(x => `data/${x}.js`)];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(x => new Request(x, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(x => x.startsWith("le-") && x !== C);
  await Promise.all(old.map(x => caches.delete(x))); await self.clients.claim();
  // Bản 6 trở về trước không tự tải lại được, nên mở lại trang giúp. Thêm ?v để trình duyệt tải thật chứ không chỉ nhảy tới dấu #. Không chờ ở đây, vì trang mới phải đợi bước này xong
  if (old.some(x => +x.slice(3) < 7)) for (const c of await self.clients.matchAll({ type: "window" })) { const u = new URL(c.url); if (u.pathname.endsWith("nap.html")) continue; u.searchParams.set("v", "7"); c.navigate(u.href).catch(() => {}); }
})()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;   // không đụng tới DeepSeek và YouTube
  const keep = r => { if (r.status === 200) { const c = r.clone(); caches.open(C).then(x => x.put(u.pathname, c)); } return r; };
  if (u.pathname.endsWith(".mp3")) {
    // Lưu cả file; khi trình duyệt xin một đoạn (Range) thì trả đúng 206, Safari bắt buộc như vậy
    e.respondWith(caches.match(u.pathname).then(m => m || fetch(u.href).then(keep)).then(r => part(r, e.request.headers.get("range")))); return;
  }
  e.respondWith(caches.match(u.pathname).then(m => m || fetch(e.request).then(keep).catch(() => e.request.mode === "navigate" ? caches.match(new URL("./", self.registration.scope).pathname) : Response.error())));
});
async function part(r, range) {
  const m = r.status === 200 && range && range.match(/^bytes=(\d+)-(\d*)$/); if (!m) return r;
  const b = await r.arrayBuffer(), a = +m[1], z = Math.min(b.byteLength - 1, m[2] ? +m[2] : Infinity);
  if (a > z) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${b.byteLength}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Length": String(z - a + 1), "Content-Range": `bytes ${a}-${z}/${b.byteLength}`, "Accept-Ranges": "bytes" } });
}
