// Nhúng YouTube và điều khiển qua postMessage: không nạp script của YouTube vào trang đang giữ API key.
const HOST = "https://www.youtube-nocookie.com";
export const parseId = s => (String(s).trim().match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/) || String(s).trim().match(/^([\w-]{11})$/) || [])[1] || "";
export class YT {
  constructor(box, id) {
    this.time = 0; this.state = -1; this.dur = 0; this.title = ""; this.author = ""; this.error = 0; this.run = 0;
    const f = this.f = document.createElement("iframe");
    f.src = `${HOST}/embed/${id}?enablejsapi=1&playsinline=1&rel=0&cc_load_policy=0&origin=${encodeURIComponent(location.origin)}`;
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.title = "Video YouTube"; f.referrerPolicy = "strict-origin-when-cross-origin";
    box.replaceChildren(f);
    this.ready = new Promise((res, rej) => { this.ok = res; this.no = rej; });
    this.ready.catch(() => {});
    this.on = e => {
      if (e.source !== f.contentWindow || e.origin !== HOST) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.event === "onError" || m.info?.videoData?.errorCode) { this.error = 1; this.no(new Error("embed")); }
      if (m.event === "onReady" || m.event === "initialDelivery") { clearInterval(this.hi); this.ok(); }
      const i = m.info; if (i && typeof i === "object") {
        if (typeof i.currentTime === "number") { this.time = i.currentTime; this.at = performance.now(); }
        if (typeof i.playerState === "number") this.state = i.playerState;
        if (i.duration) this.dur = i.duration;
        if (i.videoData?.title) { this.title = i.videoData.title; this.author = i.videoData.author || ""; }
        if (i.playbackRate) this.rate = i.playbackRate;
      }
    };
    addEventListener("message", this.on);
    this.hi = setInterval(() => this.post({ event: "listening" }), 300);
    this.tm = setTimeout(() => { clearInterval(this.hi); this.no(new Error("timeout")); }, 12000);
    this.ready.then(() => clearTimeout(this.tm), () => {});
  }
  post(o) { try { this.f.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: "widget", ...o }), HOST); } catch {} }
  cmd(func, ...args) { this.post({ event: "command", func, args }); }
  pause() { this.run++; this.cmd("pauseVideo"); }
  // Thời gian hiện tại, nội suy giữa hai lần YouTube báo
  now() { return this.state === 1 ? this.time + Math.min(1, (performance.now() - (this.at || 0)) / 1000) * (this.rate || 1) : this.time; }
  // Phát đoạn [a, b]; Promise xong khi hết đoạn hoặc bị dừng
  async seg(a, b, rate = 1) {
    const me = ++this.run; await this.ready; if (me !== this.run) return;
    this.cmd("setPlaybackRate", rate); this.cmd("seekTo", a, true); this.cmd("playVideo");
    const t0 = performance.now(); let started = false;
    return new Promise(res => {
      const k = setInterval(() => {
        if (me !== this.run) { clearInterval(k); return res(); }
        const t = this.now(); if (!started && this.state === 1 && t >= a - .5 && t < b) started = true;
        const late = performance.now() - t0 > (b - a) * 1000 / rate + 15000;
        if ((started && (t >= b || this.state === 0 || this.state === 2)) || late) { clearInterval(k); if (this.state === 1 || this.state === 3) this.cmd("pauseVideo"); res(); }
      }, 60);
    });
  }
  destroy() { this.run++; clearInterval(this.hi); clearTimeout(this.tm); removeEventListener("message", this.on); this.f.remove(); }
}

const T = /^\s*\[?\(?((?:\d{1,2}:)?\d{1,3}:\d{2})(?:[.,](\d{1,3}))?\)?\]?/;
const sec = (s, ms) => s.split(":").reduce((a, x) => a * 60 + +x, 0) + (ms ? +("0." + ms) : 0);
const LABEL = /^(?:\d+\s*(?:hours?|minutes?|seconds?|giờ|phút|giây)[,\s]*)+/i;
// Đọc lời thoại dán từ YouTube ("0:03 xin chào", thời gian và chữ ở hai dòng), SRT hoặc VTT -> [{t, s}]
export function parseScript(text) {
  const out = [];
  for (const raw of String(text).replace(/\r/g, "").split("\n")) {
    let l = raw.trim(); if (!l || /^WEBVTT/.test(l)) continue;
    const m = l.match(T);
    if (m) { l = l.slice(m[0].length).replace(/^\s*-->\s*[\d:.,]+.*$/, "").replace(/^[\s\-–:]+/, "").replace(LABEL, "").trim(); out.push({ t: sec(m[1], m[2]), s: "" }); }
    else if (/^\d+$/.test(l)) continue;                                   // số thứ tự của SRT
    if (!l || !out.length) continue;
    const s = l.replace(/<[^>]+>/g, "").replace(/\[(music|applause|laughter|âm nhạc|nhạc)\]/gi, "").replace(/^>>\s*/, "").trim();
    if (s) out.at(-1).s = (out.at(-1).s + " " + s).trim();
  }
  return out.filter(x => x.s).sort((a, b) => a.t - b.t);
}
const flat = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
// Mốc thời gian ước lượng cho từng từ, rồi gán cho các câu (cùng các từ, theo thứ tự)
export function align(lines, sents, dur) {
  const W = [];
  lines.forEach((l, i) => {
    const w = l.s.split(/\s+/), end = Math.min(lines[i + 1]?.t ?? (dur || l.t + w.length * .45), l.t + Math.max(1.5, w.length * .6)), len = w.reduce((a, x) => a + x.length + 1, 0); let c = 0;
    w.forEach(x => { const a = l.t + (end - l.t) * c / len; c += x.length + 1; W.push({ x: flat(x), a, b: l.t + (end - l.t) * c / len }); });
  });
  const V = W.filter(w => w.x), segs = []; let i = 0;
  for (const en of sents) {
    const w = en.split(/\s+/).map(flat).filter(Boolean); if (!w.length) continue;
    // tìm lại vị trí nếu AI thêm hoặc bớt vài từ
    let s = i, best = -1; for (let k = 0; k < 8 && i + k < V.length; k++) { const sc = w.slice(0, 4).filter((x, j) => V[i + k + j]?.x === x).length - k * .1; if (sc > best) { best = sc; s = i + k; } }
    let e = Math.min(V.length - 1, s + w.length - 1);
    for (const k of [0, 1, -1, 2, -2, 3, -3]) if (V[e + k]?.x === w.at(-1) && e + k >= s) { e += k; break; }
    if (s >= V.length) break;
    segs.push({ a: V[s].a, b: V[e].b, en }); i = e + 1;
  }
  segs.forEach((x, k) => { x.a = Math.max(0, +(x.a - .15).toFixed(2)); x.b = +(Math.max(x.b + .25, x.a + .8)).toFixed(2); });
  return segs;
}
// Tách câu không cần AI: theo dấu câu nếu có, nếu không thì gộp dòng khoảng 12 từ
export function split(lines, dur) {
  const all = lines.map(l => l.s).join(" "), n = all.split(/\s+/).length, marks = (all.match(/[.!?](\s|$)/g) || []).length;
  if (marks && n / marks < 22) return align(lines, (all.match(/[^.!?]+(?:[.!?]+(?=\s|$)["”]?|[.!?]+(?=\S)[^\s]*|$)/g) || [all]).map(x => x.trim()).filter(Boolean).reduce((a, x) => { if (a.length && (!/[.!?]["”]?$/.test(a.at(-1)) || a.at(-1).split(/\s+/).length < 3)) a[a.length - 1] += " " + x; else a.push(x); return a; }, []), dur);
  const out = []; let cur = "";
  for (const l of lines) { cur = (cur + " " + l.s).trim(); if (cur.split(/\s+/).length >= 9) { out.push(cur); cur = ""; } }
  if (cur) out.push(cur);
  return align(lines, out, dur);
}
