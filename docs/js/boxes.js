// Hai ô nhập dùng chung: nói theo câu mẫu (sayBox) và trả lời bằng nói hoặc viết (answerBox).
import { K, h, ic, set, $, on, diffView, toast } from "./ui.js";
import { listen, canListen, canRecord, wpm } from "./speech.js";
import { diff } from "./diff.js";

// Người học nói theo text; onResult({score, heard, wpm, pauses, self})
export function sayBox(el, text, onResult, { long = false } = {}) {
  let L = null, url = "";
  if (!canListen && !canRecord) { set(el, h`<div class="note">Trình duyệt này không dùng được micro. Hãy mở bằng Chrome hoặc Edge.</div>`); return; }
  set(el, h`<div class="say"><button class="mic" type="button"${K("r")}>${ic("mic")} <b>Bấm rồi nói</b></button><p class="heard" lang="en" aria-live="polite"></p><div class="res"></div></div>`);
  const btn = $(".mic", el), lab = $("b", btn), heard = $(".heard", el), res = $(".res", el);
  btn.onclick = async () => {
    if (L) { L.stop(); lab.textContent = "Đang xử lý..."; return; }
    if (url) { URL.revokeObjectURL(url); url = ""; }
    set(res, ""); heard.textContent = ""; btn.classList.add("rec"); lab.textContent = "Đang nghe, bấm để dừng";
    L = listen({ long, onText: t => heard.textContent = t });
    const r = await L.done; L = null; btn.classList.remove("rec"); lab.textContent = "Nói lại"; url = r.url;
    if (!el.isConnected) return;
    if (r.error) { toast(r.error); return; }
    const mine = r.url ? h`<button class="btn" type="button" data-mine${K("v")}>${ic("play")}Nghe giọng tôi</button>` : "";
    if (canListen) {
      if (!r.text) { set(res, h`<div class="note">Chưa nghe rõ. Bấm nút và nói lại nhé. ${mine}</div>`); wire(); return; }
      heard.textContent = ""; const d = diff(text, r.text);
      set(res, h`<div class="line"><b class="lead">${d.score}/100</b> ${mine}</div>${diffView(d)}`); wire();
      onResult({ score: d.score, heard: r.text, wpm: wpm(r.text, r.ms), pauses: r.pauses, d });
    } else {
      set(res, h`<div class="note"><p>Trình duyệt này không nhận được giọng nói. Hãy nghe lại, so với giọng mẫu rồi tự đánh giá.</p><div class="btns">${mine}<button class="btn" data-self="90"${K("1")}>Giống mẫu</button><button class="btn" data-self="65"${K("2")}>Tạm được</button><button class="btn" data-self="35"${K("3")}>Chưa được</button></div></div>`); wire();
      on(res, "[data-self]", b => onResult({ score: +b.dataset.self, heard: "", self: true }));
    }
  };
  const wire = () => on(res, "[data-mine]", () => new Audio(url).play().catch(() => {}));
}

// Ô trả lời: gõ hoặc nói. onSend(text, {spoken, wpm, pauses})
export function answerBox(el, { ph = "Viết bằng tiếng Anh...", send = "Nộp để chấm", rows = 3, onSend, long = true }) {
  let L = null, meta = { spoken: false }, sent = "";
  set(el, h`<div class="ans"><textarea rows="${rows}" lang="en" placeholder="${ph}" spellcheck="false" autocapitalize="sentences"></textarea>
    <div class="btns">${canListen ? h`<button class="mic sm" type="button"${K("r")}>${ic("mic")} <b>Nói</b></button>` : ""}<button class="pri" type="button" data-send${K("enter", rows > 2 ? "Ctrl Enter" : "enter")}>${send}</button></div></div>`);
  const ta = $("textarea", el), mic = $(".mic", el), go = $("[data-send]", el);
  if (mic) mic.onclick = async () => {
    const lab = $("b", mic); if (L) { L.stop(); return; }
    const before = ta.value.trim(); mic.classList.add("rec"); lab.textContent = "Dừng";
    const put = t => { ta.value = (before + " " + t).trim(); };
    L = listen({ long, onText: put }); const r = await L.done; L = null; mic.classList.remove("rec"); lab.textContent = "Nói tiếp";
    if (r.url) URL.revokeObjectURL(r.url);
    if (r.error) toast(r.error); if (r.text) { put(r.text); meta = { spoken: true, wpm: wpm(r.text, r.ms), pauses: r.pauses }; }
  };
  const fire = async () => {
    if (L) { const l = L; l.stop(); await l.done; }
    const t = ta.value.trim(); if (!t) { toast("Bạn chưa trả lời."); ta.focus(); return; }
    sent = t; onSend(t, meta);
  };
  go.onclick = fire;
  // Ô ngắn: Enter để nộp, Shift Enter để xuống dòng. Ô dài: Ctrl Enter. Đã nộp mà không sửa gì thì Enter sang câu tiếp
  ta.onkeydown = e => {
    if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.altKey || !(rows <= 2 || e.ctrlKey || e.metaKey)) return;
    e.preventDefault(); if (e.repeat || go.disabled) return;
    if (sent && ta.value.trim() === sent) { if ($("#main .gr .spin")) return; const n = [...document.querySelectorAll('#main [data-key~="enter"]')].filter(x => x !== go && !x.disabled && x.offsetParent).at(-1); if (n) { n.click(); return; } }
    fire();
  };
  return { clear() { ta.value = ""; meta = { spoken: false }; }, focus() { ta.focus(); }, set(t) { ta.value = t; }, busy(b) { go.disabled = b; } };
}
