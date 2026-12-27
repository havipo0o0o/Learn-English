// Dịch Việt -> Anh: câu, tin nhắn & email, đoạn văn do AI soạn.
import { K, ic, disc, back, head, h, set, $, on, shuffle, sayBtn, spin, toast, needKey } from "../ui.js";
import tasks, { topics } from "../../data/translate.js";
import { all } from "../words.js";
import { D, hit, save } from "../store.js";
import { answerBox } from "../boxes.js";
import { gradeInto } from "../grade.js";
import { ask, hasKey } from "../ai.js";
import { badge, count, PARTS } from "../done.js";

function home(el) {
  set(el, h`${head("Dịch Việt sang Anh", "Tự dịch trước, rồi xem AI chấm và câu tự nhiên hơn. Có nhiều cách dịch đúng, không cần giống câu mẫu.")}
    <div class="grid2"><a class="tile row" href="#/translate/s">${disc("bolt")}<span><b>5 câu ngắn</b><span>Ưu tiên câu có từ bạn đang ôn</span></span></a><a class="tile row" href="#/translate/p">${disc("doc")}<span><b>Đoạn văn</b><span>AI soạn đoạn mới theo chủ đề</span></span></a></div>
    <h2>Tin nhắn & email ${count(tasks.map(t => "t:" + t.id))}</h2><div class="list two">${tasks.map(t => h`<a class="item" href="#/translate/${t.id}"><span><b>${t.t}</b><span class="clamp">${t.vi}</span>${badge("t:" + t.id, PARTS.one)}</span>${ic("right")}</a>`)}</div>`);
}
function one(el, { vi, tip, ref, rows = 2, mk }, after) {
  set(el, h`<div class="card"><p class="src">${vi}</p>${tip ? h`<details class="mini"><summary${K("g")}>Gợi ý từ</summary><p lang="en">${tip}</p></details>` : ""}<div class="ab"></div><div class="gr"></div><div class="rf"></div></div>`);
  let n = 0;
  answerBox($(".ab", el), { rows, ph: "Dịch sang tiếng Anh...", onSend: async (t, m) => {
    if (!n++) { hit("translate"); save(); }
    set($(".rf", el), h`${ref ? h`<h4>Một cách dịch tham khảo</h4><div class="better">${sayBtn(ref, { key: "w" })}<p lang="en">${ref}</p></div>` : ""}<div class="btns foot">${after ? h`<button class="pri"${K("enter")} data-n>Câu tiếp</button>` : ""}</div>`);
    on(el, "[data-n]", () => after()); $("[data-send]", el).textContent = "Chấm lại bản mới";
    await gradeInto($(".gr", el), "translate", { vietnamese: vi, sample: ref || null, learner: t, ...m }, { mk });
  } }).focus();
}
function short(el) {
  const A = all().filter(x => x.pack !== "mine"), now = new Set(Object.keys(D.p)), mine = shuffle(A.filter(x => now.has(x.w))).slice(0, 5), pick = mine.concat(shuffle(A.filter(x => !now.has(x.w))).slice(0, 5 - mine.length)); let i = 0;
  const next = () => {
    if (i >= pick.length) { set(el, h`<div class="card mid"><h2>Xong 5 câu</h2><p>Các lỗi đã được đưa vào Sổ lỗi để ôn lại.</p><div class="btns ctr"><button class="pri"${K("enter")} data-re>5 câu nữa</button><a class="btn" href="#/errors">Mở Sổ lỗi</a><a class="btn" href="#/today">Về Hôm nay</a></div></div>`); on(el, "[data-re]", () => short(el)); return; }
    const x = pick[i++], [en, vi] = x.ex[Math.floor(Math.random() * x.ex.length)];
    set(el, h`${back("translate", "Dịch")}<div class="top"><span>Câu ${i}/${pick.length}</span></div><div class="prog"><i style="width:${(i - 1) * 100 / pick.length}%"></i></div><div class="w"></div>`); one($(".w", el), { vi, ref: en, tip: x.w }, next); scrollTo(0, 0);
  };
  next();
}
function para(el) {
  set(el, h`${back("translate", "Dịch")}<h1>Dịch đoạn văn</h1>${hasKey() ? h`<div class="chips">${topics.map((t, i) => h`<button class="chip" data-t="${t}"${i < 9 ? K(String(i + 1)) : ""}>${t}</button>`)}</div><form class="line"><input name="t" placeholder="Hoặc nhập chủ đề khác" aria-label="Chủ đề"><button class="btn">Soạn đoạn</button></form><div class="w"></div>` : needKey("Soạn đoạn văn mới")}`);
  const make = async t => {
    const w = $(".w", el); set(w, spin("AI đang soạn đoạn văn..."));
    try {
      const r = await ask([{ role: "system", content: `Write a natural Vietnamese paragraph (60-80 words, with full diacritics) for a B1 learner in a software company to translate into English. Everyday office situations, no rare terms. Reply with json: {"vi":"the paragraph","tip":"4 useful English words or phrases separated by ' · '","ref":"a natural B1-B2 English translation"}` }, { role: "user", content: "Topic: " + t.slice(0, 200) }], o => typeof o.vi === "string" && typeof o.ref === "string" && o.vi && o.ref ? { vi: o.vi, ref: o.ref, tip: String(o.tip || "") } : null, { max: 700, temperature: .9 });
      if (w.isConnected) one(w, { ...r, rows: 6 });
    } catch (e) { if (w.isConnected) set(w, h`<div class="note bad">${e.message}</div>`); }
  };
  on(el, "[data-t]", b => make(b.dataset.t)); const f = $("form", el); if (f) f.onsubmit = e => { e.preventDefault(); const t = f.t.value.trim(); t ? make(t) : toast("Nhập chủ đề trước nhé."); };
}
export default function (el, sub) {
  if (sub === "s") return short(el); if (sub === "p") return para(el);
  const t = tasks.find(x => x.id === sub); if (!t) return home(el);
  set(el, h`${back("translate", "Dịch")}<h1>${t.t}</h1>${badge("t:" + t.id, PARTS.one)}<div class="w"></div>`); one($(".w", el), { ...t, rows: 5, mk: ["t:" + t.id, "main"] });
}
