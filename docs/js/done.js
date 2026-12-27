// Đánh dấu bài đã làm. D.done[bài][bước] = {s: điểm cao nhất, d: ngày, c?: {số câu: điểm}, of?: tổng số câu}
import { ic, h, set } from "./ui.js";
import { D, save, day } from "./store.js";

export const PARTS = { d: ["listen", "dict", "shadow", "sum"], v: ["dict", "shadow", "sum"], r: ["qs", "loud", "sum"], one: ["main"] };
// s = null: đã nộp nhưng AI chưa chấm. Truyền {i, of} cho bước làm từng câu
export function mark(key, part, s, { i, of } = {}) {
  const e = (D.done[key] ??= {})[part] ??= { s: null, d: "" };
  if (i != null) { e.c ??= {}; e.c[i] = Math.max(e.c[i] ?? 0, s); e.of = of; const v = Object.values(e.c); e.s = Math.round(v.reduce((a, b) => a + b, 0) / v.length); }
  else if (s != null) e.s = Math.max(e.s ?? 0, s);
  e.d = day(); save();
}
export const lines = (key, part) => D.done[key]?.[part]?.c || {};
export const forget = (key, ...parts) => { if (!D.done[key]) return; if (parts.length) parts.forEach(p => delete D.done[key][p]); else delete D.done[key]; };
const full = e => !!e && (!e.c || Object.keys(e.c).length >= e.of);
export const started = key => Object.keys(D.done[key] || {}).length > 0;
export function badge(key, parts) {
  const o = D.done[key]; if (!started(key)) return "";
  const n = parts.filter(p => full(o[p])).length, v = parts.map(p => o[p]?.s).filter(s => typeof s === "number"), all = n === parts.length;
  const t = parts.length === 1 ? "Đã làm" : all ? "Đã xong" : n ? `${n}/${parts.length} bước` : "Đang làm", last = Object.values(o).map(e => e.d).sort().at(-1);
  return h`<span class="bd ${all ? "all" : ""}" title="Làm gần nhất: ${last.split("-").reverse().join("/")}">${ic(all ? "check" : "clock")}<span>${t}${v.length ? h` · <b>${Math.round(v.reduce((a, b) => a + b, 0) / v.length)} điểm</b>` : " · chờ chấm"}</span></span>`;
}
export const count = keys => { const n = keys.filter(started).length; return n ? h`<span class="cntd">Đã làm ${n}/${keys.length}</span>` : ""; };
// Hiện điểm trên từng thẻ bước, tự cập nhật khi có điểm mới
export function tabMarks(el, key) {
  const draw = () => {
    if (!el.isConnected) { removeEventListener("le-change", draw); return; }
    el.querySelectorAll("[data-tab]").forEach(b => { const e = D.done[key]?.[b.dataset.tab]; let i = b.querySelector(".ts"); if (!e) { i?.remove(); return; } if (!i) { i = document.createElement("span"); i.className = "ts"; b.append(i); } set(i, e.s == null ? "…" : h`${full(e) ? ic("check") : ""}${e.s}`); i.title = e.c ? `${Object.keys(e.c).length}/${e.of} câu, trung bình ${e.s} điểm` : e.s == null ? "Chờ chấm" : `Cao nhất ${e.s} điểm`; });
  };
  addEventListener("le-change", draw); draw();
}
