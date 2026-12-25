// Kho từ: gộp 5 bộ có sẵn và các từ người học tự lưu.
import p1 from "../data/vocab/phase1.js";
import p2 from "../data/vocab/phase2.js";
import p3 from "../data/vocab/phase3.js";
import it from "../data/vocab/it.js";
import office from "../data/vocab/office.js";
import noaudio from "../data/vocab/noaudio.js";
import { D } from "./store.js";

export const slug = w => w.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const PACKS = [
  { ...p1, id: "p1", name: "Công việc 1", audio: true }, { ...p2, id: "p2", name: "Công việc 2", audio: true }, { ...p3, id: "p3", name: "Công việc 3", audio: true },
  { ...it, id: "it", name: "Phần mềm" }, { ...office, id: "office", name: "Office" }];
const base = [];
PACKS.forEach(p => p.words.forEach(x => { x.pack = p.id; x.cat = p.cats[x.c]; x.audio = !!p.audio; base.push(x); }));
const silent = new Set(noaudio);
export const all = () => base.concat(D.custom.map(x => ({ ...x, pack: "mine", cat: "Từ tôi lưu" })));
export const find = w => base.find(x => x.w === w) || all().find(x => x.w === w);
export const audio = (x, k) => x.audio && !silent.has(`${slug(x.w)}-${k}`) ? `audio/${slug(x.w)}-${k}.mp3` : "";

// Tra ngược: dạng chia của từ -> mục từ
let forms = null, stamp = -1;
export function byForm(t) {
  if (!forms || stamp !== D.custom.length) {
    forms = new Map(); stamp = D.custom.length;
    for (const x of all()) {
      const w = x.w.toLowerCase(); if (/\s/.test(w)) continue;
      const e = w.replace(/e$/, ""), y = w.replace(/y$/, "");
      for (const f of [w, w + "s", w + "es", w + "ed", w + "d", w + "ing", e + "ing", e + "ed", ...(y !== w ? [y + "ies", y + "ied"] : []), w + w.at(-1) + "ed", w + w.at(-1) + "ing"]) if (!forms.has(f) || f === w) forms.set(f, x);
    }
  }
  return forms.get(t.toLowerCase().replace(/[’']s$/, "").replace(/’/g, "'"));
}

const IRR = { take: "took|taken", run: "ran|running", go: "went|gone", get: "got|getting", make: "made", keep: "kept", catch: "caught", hold: "held", set: "setting", log: "logged|logging", wrap: "wrapped|wrapping", drop: "dropped|dropping", give: "gave|given", break: "broke|broken", speak: "spoke|spoken", freeze: "froze|frozen", let: "letting" };
const q = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Cho phép từ đầu của cụm được chia (pushed back, ran out of time), các từ sau giữ nguyên hoặc thêm đuôi
const rx = (w, gap = "") => { const [f, ...r] = w.split(/[ -]/), one = `(?:${q(f.replace(/(e|y)$/, ""))}[\\w']*${IRR[f.toLowerCase()] ? "|" + IRR[f.toLowerCase()] : ""})`; return new RegExp("\\b" + one + r.map((x, i) => (i ? "" : gap) + "[ -]" + q(i === r.length - 1 ? x.replace(/(e|y)$/, "") : x) + (i === r.length - 1 ? "[\\w']*" : "")).join(""), "i"); };
// Vị trí của từ trong câu ví dụ: {a: trước, m: từ, b: sau}
export function locate(x, s) { const m = s.match(rx(x.w)) || (/[ -]/.test(x.w) ? s.match(rx(x.w, "(?: [\\w']+){1,2}?")) : null); return m ? { a: s.slice(0, m.index), m: m[0], b: s.slice(m.index + m[0].length) } : null; }
