// Câu hỏi trắc nghiệm đọc/nghe hiểu, cuối bài AI chấm và giải thích.
import { K, h, set, $, on } from "./ui.js";
import { gradeInto } from "./grade.js";
export function quiz(el, { title, qs, kind, data, mk, onDone }) {
  const ans = [];
  set(el, h`<h3>${title}</h3>${qs.map((q, i) => h`<fieldset class="qz ${i ? "" : "cur"}" data-grp data-q="${i}"><legend>${i + 1}. <span lang="en">${q[0]}</span></legend>${q[1].map((o, k) => h`<button class="opt" type="button" data-o="${k}" data-key="${k + 1}" lang="en"><kbd>${k + 1}</kbd> ${o}</button>`)}<p class="why" hidden></p></fieldset>`)}<div class="gr"></div>`);
  on(el, "[data-o]", (b, e) => {
    const f = b.closest("[data-q]"), i = +f.dataset.q, q = qs[i], k = +b.dataset.o; if (ans[i] != null) return; ans[i] = k;
    f.querySelectorAll("[data-o]").forEach((x, j) => { x.disabled = true; if (j === q[2]) x.classList.add("right"); else if (j === k) x.classList.add("wrong"); });
    const w = $(".why", f); w.hidden = false; w.textContent = (k === q[2] ? "Đúng. " : "Chưa đúng. ") + (q[3] || "");
    const nx = [...el.querySelectorAll("[data-q]")].find((x, j) => ans[j] == null); f.classList.remove("cur"); if (nx) { el.querySelectorAll(".qz.cur").forEach(x => x.classList.remove("cur")); nx.classList.add("cur"); if (!e.detail) nx.scrollIntoView({ block: "nearest" }); }   // trả lời bằng phím thì cuộn tới câu sau
    if (ans.filter(x => x != null).length === qs.length) {
      const ok = qs.filter((q, i) => ans[i] === q[2]).length, r = gradeInto($(".gr", el), kind, { ...data, questions: qs.map((q, i) => ({ question: q[0], correct: q[1][q[2]], learner: q[1][ans[i]], right: ans[i] === q[2] })) }, { local: Math.round(ok * 100 / qs.length), mk });
      onDone?.(ok, r);
    }
  });
}
