// Dữ liệu học lưu trong trình duyệt. API key lưu riêng và KHÔNG BAO GIỜ nằm trong mã xuất tiến độ.
const KEY = "le-data-v1", SET = "le-settings-v1", AK = "le-deepseek-key";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
export const day = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

const bare = o => Object.assign(Object.create(null), o);
const obj = o => o && typeof o === "object" && !Array.isArray(o) ? o : {};
const arr = a => Array.isArray(a) ? a.filter(x => x && typeof x === "object") : [];
const str = s => typeof s === "string";
// p: từ -> {b: hộp 0..7, d: ngày ôn, l: bậc của bài kế tiếp 1..5, p: bậc cao nhất đã qua, t: lúc đổi}
function clean(o) {
  o = obj(o);
  const p = bare();
  for (const [w, e] of Object.entries(obj(o.p))) if (e && typeof e.b === "number" && str(e.d)) p[w] = { b: Math.min(7, Math.max(0, e.b | 0)), d: e.d, l: Math.min(5, Math.max(1, e.l | 0 || (e.b >= 1 ? 2 : 1))), p: Math.min(5, Math.max(0, e.p | 0)), t: +e.t || 0 };
  const scripts = bare();
  for (const [k, v] of Object.entries(obj(o.scripts))) { const s = arr(v).filter(x => str(x.en)).map(x => ({ a: +x.a || 0, b: +x.b || 0, en: x.en })); if (s.length) scripts[k] = s; }
  const days = bare();
  for (const [k, v] of Object.entries(obj(o.days))) if (/^\d{4}-\d\d-\d\d$/.test(k)) days[k] = Object.fromEntries(Object.entries(obj(v)).filter(([, n]) => typeof n === "number"));
  const done = bare(), num = v => typeof v === "number" ? Math.min(100, Math.max(0, Math.round(v))) : null;
  for (const [k, v] of Object.entries(obj(o.done))) for (const [q, e] of Object.entries(obj(v))) {
    if (!e || typeof e !== "object" || !str(e.d)) continue;
    const r = { s: num(e.s), d: e.d }; if (e.c && +e.of > 0) { r.of = +e.of; r.c = Object.fromEntries(Object.entries(obj(e.c)).filter(([i, n]) => /^\d+$/.test(i) && num(n) != null)); }
    (done[k] ??= {})[q] = r;
  }
  const dict = bare();
  for (const [k, v] of Object.entries(obj(o.dict))) if (v && str(v.vi)) dict[k] = v;
  return {
    p, scripts, days, dict, done,
    custom: arr(o.custom).filter(x => str(x.w) && str(x.vi) && Array.isArray(x.ex) && x.ex.length && x.ex.every(e => Array.isArray(e) && str(e[0]))),
    errs: arr(o.errs).filter(x => str(x.wrong) && str(x.fix) && str(x.d)),
    scores: arr(o.scores).filter(x => typeof x.s === "number" && str(x.k) && str(x.d)),
    pending: arr(o.pending).filter(x => str(x.kind) && x.data),
    videos: arr(o.videos).filter(x => /^[\w-]{11}$/.test(x.id) && str(x.t)),
    hidden: Array.isArray(o.hidden) ? o.hidden.filter(str) : [],
    reads: arr(o.reads).filter(x => str(x.id) && str(x.t) && Array.isArray(x.p)),
  };
}
export const D = clean(read(KEY, {}));
let warned = false;
export function save() {
  if (!write(KEY, JSON.stringify(D)) && !warned) { warned = true; dispatchEvent(new CustomEvent("le-full")); }
  dispatchEvent(new CustomEvent("le-change"));
}

export const S = Object.assign({ model: "deepseek-flash", voice: "", rate: 1, theme: "", perDay: 10, pack: "", lv: "" }, read(SET, {}));
export const saveSet = () => write(SET, JSON.stringify(S));
export const getKey = () => { try { return localStorage.getItem(AK) || ""; } catch { return ""; } };
export const setKey = k => { try { k ? localStorage.setItem(AK, k) : localStorage.removeItem(AK); } catch {} };

// ---- lịch ôn ----
export const GAP = [0, 1, 2, 4, 7, 15, 30, 60];
const put = (w, b, l, p, d) => { D.p[w] = { b, d, l, p, t: Date.now() }; };
export const learn = w => { put(w, 1, 3, 2, day(1)); hit("new"); save(); };           // vừa học xong, đã qua bậc 1 và 2
export const addWord = w => { if (!D.p[w]) { put(w, 0, 1, 0, day(0)); save(); } };      // từ tự lưu: ôn từ bậc 1
export function review(w, ok, lv) {
  const e = D.p[w]; if (!e) return;
  if (ok) { const b = Math.min(e.b + 1, 7); put(w, b, lv >= 5 ? 2 : lv + 1, Math.max(e.p, lv), day(GAP[b])); }
  else put(w, Math.max(1, e.b - 2), Math.max(1, lv - 1), e.p, day(1));
  hit("review"); save();
}
export const demote = (w, lv) => { const e = D.p[w]; if (e) { put(w, Math.max(1, e.b - 2), Math.max(1, lv - 1), Math.min(e.p, lv - 1), day(1)); save(); } };
export function usedWord(w) { const e = D.p[w]; if (!e) return; if (e.d <= day()) review(w, true, 5); else { e.p = 5; e.t = Date.now(); save(); } }
export const isDue = w => !!D.p[w] && D.p[w].d <= day();
export const mastered = w => { const e = D.p[w]; return !!e && e.p >= 4 && e.b >= 6; };   // qua bậc 4 và nhớ được sau khoảng cách 15 ngày
export const dueWords = () => Object.keys(D.p).filter(isDue);
export function newQuota() {
  const due = dueWords().length, left = Math.max(0, S.perDay - (D.days[day()]?.new || 0));
  return due > 60 ? 0 : due > 30 ? Math.min(left, Math.ceil(S.perDay / 2)) : left;
}

// ---- hoạt động, điểm, sổ lỗi ----
export const hit = (k, n = 1) => { const d = D.days[day()] ??= {}; d[k] = (d[k] || 0) + n; };
export function streak() { let n = 0, i = D.days[day()] ? 0 : -1; while (D.days[day(i)]) { n++; i--; } return n; }
export function addScore(k, s, kind) { D.scores.push({ k, s, kind, d: day() }); if (D.scores.length > 1500) D.scores.splice(0, D.scores.length - 1500); save(); }
export function skill(k, days = 14) { const from = day(-days + 1), a = D.scores.filter(x => x.k === k && x.d >= from); return a.length ? { avg: Math.round(a.reduce((t, x) => t + x.s, 0) / a.length), n: a.length } : null; }
export function addErr(e) {
  if (!e.wrong?.trim() || !e.fix?.trim() || e.wrong.trim() === e.fix.trim() || D.errs.some(x => x.wrong === e.wrong && x.fix === e.fix)) return;
  D.errs.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), wrong: e.wrong, fix: e.fix, why: e.why || "", kind: e.kind, b: 0, d: day(1) });
  D.errs.length = Math.min(D.errs.length, 300);
}
export const dueErrs = () => D.errs.filter(e => e.d <= day());
export function errResult(id, ok) { const e = D.errs.find(x => x.id === id); if (!e) return; e.b = ok ? e.b + 1 : 0; if (e.b > 4) D.errs.splice(D.errs.indexOf(e), 1); else e.d = day(ok ? GAP[e.b + 1] : 1); hit("errs"); save(); }

// ---- chuyển máy ----
const b64 = s => { const u = new TextEncoder().encode(s); let r = ""; for (let i = 0; i < u.length; i += 8192) r += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(r); };
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
export const toCode = () => "LE1." + b64(JSON.stringify(D));
const newer = (a, b) => !a ? b : !b ? a : a.t !== b.t ? (a.t > b.t ? a : b) : a.b >= b.b ? a : b;
const union = (a, b, k) => { const m = new Map(a.map(x => [k(x), x])); b.forEach(x => m.has(k(x)) || m.set(k(x), x)); return [...m.values()]; };
export function fromCode(code) {
  code = code.trim().replace(/\s+/g, "");
  if (!/^(LE1|IT1)\./.test(code)) throw new Error("Mã phải bắt đầu bằng LE1. hoặc IT1.");
  let o; try { o = JSON.parse(unb64(code.slice(4))); } catch { throw new Error("Mã không hợp lệ hoặc bị thiếu. Hãy sao chép lại toàn bộ."); }
  const n = clean(code.startsWith("IT1.") ? { p: o } : o);   // IT1: mã của app từ vựng cũ
  for (const w in n.p) D.p[w] = newer(D.p[w], n.p[w]);
  for (const k in n.days) { const a = D.days[k] ??= {}; for (const j in n.days[k]) a[j] = Math.max(a[j] || 0, n.days[k][j]); }
  D.scripts = bare({ ...n.scripts, ...D.scripts }); D.dict = bare({ ...n.dict, ...D.dict });
  D.custom = union(D.custom, n.custom, x => x.w); D.errs = union(D.errs, n.errs, x => x.wrong + "|" + x.fix); D.videos = union(D.videos, n.videos, x => x.id); D.reads = union(D.reads, n.reads, x => x.id);
  D.pending = union(D.pending, n.pending, x => x.id);
  // điểm không có mã riêng: chỉ thêm những ngày mà máy này chưa có điểm
  const have = new Set(D.scores.map(x => x.d + x.k)); D.scores = D.scores.concat(n.scores.filter(x => !have.has(x.d + x.k))).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  // bài đã làm: giữ điểm cao hơn ở từng bước, từng câu
  for (const k in n.done) for (const [q, b] of Object.entries(n.done[k])) {
    const o = D.done[k] ??= {}, a = o[q]; if (!a) { o[q] = b; continue; }
    if (a.c && b.c) { for (const i in b.c) a.c[i] = Math.max(a.c[i] ?? 0, b.c[i]); const v = Object.values(a.c); a.s = Math.round(v.reduce((x, y) => x + y, 0) / v.length); } else if (b.s != null) a.s = Math.max(a.s ?? 0, b.s);
    if (b.d > a.d) a.d = b.d;
  }
  save(); return Object.keys(n.p).length;
}
export function reset() { Object.assign(D, clean({})); save(); }
