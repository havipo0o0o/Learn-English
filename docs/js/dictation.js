// Ô chép chính tả: dò từ trái sang, chỉ gợi ý từ sai hoặc thiếu đầu tiên rồi phát lại câu. Đáp án chỉ hiện khi người học đúng hết hoặc bấm xem.
import { K, ic, h, set, $, on, diffView, toast } from "./ui.js";
import { diff } from "./diff.js";

const core = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu, "");
const size = w => (core(w).match(/[\p{L}\p{N}]/gu) || []).length;
// Mức 1: chữ cái đầu và số chữ. Mức 2: nửa từ. Mức 3: cả từ. Từ 1-2 chữ: mức 1 chỉ có số chữ, mức 2 là cả từ
const shown = (w, lv) => { const n = size(w); return n <= 2 ? (lv >= 2 ? n : 0) : lv >= 3 ? n : lv === 2 ? Math.ceil(n / 2) : 1; };
const isFull = (w, lv) => shown(w, lv) >= size(w);
export const maskWord = (w, lv) => { let k = shown(w, lv); return [...core(w)].map(c => /[\p{L}\p{N}]/u.test(c) ? (k-- > 0 ? c : "_") : c).join(""); };

export function dictBox(box, { en, vi, play, onDone }) {
  const lvl = new Map();   // vị trí từ -> mức gợi ý đã dùng
  const draw = () => {
    lvl.clear();
    set(box, h`<form class="dc"><textarea rows="2" lang="en" placeholder="Gõ câu bạn nghe được..." spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Câu bạn nghe được"></textarea>
      <div class="now2" aria-live="polite"></div>
      <div class="btns"><button class="pri"${K("enter")}>Kiểm tra</button><button class="btn" type="button" data-more${K("g")}>${ic("bulb")}Gợi ý thêm</button><button class="btn" type="button" data-show${K("x")}>Xem đáp án</button></div></form><div class="res"></div>`);
    const f = $("form", box), ta = $("textarea", f), now = $(".now2", f);
    // Lỗi đầu tiên tính từ trái: {i: vị trí từ trong câu mẫu, x: từ đó} hoặc {extra: từ gõ thừa}
    const scan = d => {
      let i = 0, prev = "", ex = "";   // ex: từ gõ thừa ngay trước vị trí đang xét
      for (const x of d.items) {
        if (x.st === "extra") { ex ||= x.w; continue; }
        if (x.st !== "ok") return { i, prev, x: ex && x.st === "miss" ? { ...x, st: "bad", got: ex } : x };   // gõ thừa ở đúng chỗ thiếu từ: là gõ sai từ đó
        if (ex) return { extra: ex, prev, i };
        prev = core(x.w); i++;
      }
      return ex ? { extra: ex, prev, i } : null;
    };
    const view = (d, p) => {
      let i = 0; const total = d.items.filter(x => x.st !== "extra").length, good = d.items.filter(x => x.st === "ok").length; let extra = false;
      const slots = d.items.map(x => {
        if (x.st === "extra") { if (p.extra && !extra) { extra = true; return h`<ins>${x.w}</ins> `; } return ""; }
        const me = i++; if (x.st === "ok") return h`<span class="d-ok">${x.w}</span> `;
        return !p.extra && me === p.i ? h`<span class="slot cur">${maskWord(x.w, lvl.get(me) || 1)}</span> ` : h`<span class="slot" aria-label="chưa đúng"></span> `;
      });
      const after = p.prev ? h` sau <b lang="en">${p.prev}</b>` : " ở đầu câu", lv = lvl.get(p.i) || 1;
      const msg = p.extra ? h`Thừa từ <b lang="en">${p.extra}</b>${after}. Thử bỏ đi nhé.`
        : isFull(p.x.w, lv) ? h`Từ thứ ${p.i + 1} là <b lang="en">${core(p.x.w)}</b>. Nghe lại, gõ vào rồi kiểm tra tiếp.`
        : p.x.st === "miss" ? h`Thiếu một từ${after}: ${size(p.x.w)} chữ cái.`
        : p.x.st === "near" ? h`Từ thứ ${p.i + 1}: <b lang="en">${p.x.got}</b> gần đúng. Xem lại chính tả hoặc đuôi từ (-s, -ed).`
        : h`Từ thứ ${p.i + 1}: <b lang="en">${p.x.got}</b> chưa đúng.`;
      set(now, h`<p class="slots" lang="en">${slots}</p><p class="tipx">${msg}</p><p class="fine">Đúng ${good}/${total} từ.</p>`);
    };
    const end = (d, typed) => {
      const W = d.items.filter(x => x.st !== "extra"), used = [...lvl].filter(([, l]) => l >= 2), pen = used.reduce((a, [i, l]) => a + (isFull(W[i].w, l) ? 1 : .5), 0);
      const score = Math.max(0, Math.round(d.score - 100 * pen / W.length));
      ta.disabled = true; ta.blur(); set(now, ""); $(".btns", f).hidden = true;
      set($(".res", box), h`<p><b class="lead">${score}/100</b>${used.length ? h` <span class="use">Đã trừ điểm vì cần gợi ý thêm ở ${used.length} từ.</span>` : ""}</p>${diffView(d)}${vi ? h`<p class="use">${vi}</p>` : ""}<div class="btns"><button class="btn" type="button" data-redo${K("l")}>Làm lại câu này</button></div>`);
      on(box, "[data-redo]", () => { draw(); play(); });
      onDone({ score, expected: en, typed, hints: used.length });
    };
    const test = more => {
      const typed = ta.value.trim(); if (!typed && !more) { toast("Nghe rồi gõ câu bạn nghe được trước nhé."); ta.focus(); return; }
      const d = diff(en, typed), p = scan(d); if (!p) { end(d, typed); return; }
      if (!p.extra) { const l = lvl.get(p.i) || 0; lvl.set(p.i, more ? (isFull(p.x.w, l) ? l : l + 1) : l || 1); }
      view(d, p); ta.focus({ preventScroll: true }); play();
    };
    f.onsubmit = e => { e.preventDefault(); test(false); };
    ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!e.repeat) test(false); } };
    on(f, "[data-more]", () => test(true)); on(f, "[data-show]", () => { const typed = ta.value.trim(); end(diff(en, typed), typed); });
    ta.focus({ preventScroll: true });
  };
  draw();
}
