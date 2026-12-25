// Từ vựng: học mới, ôn theo 5 bậc, luyện thêm, danh sách.
import { ic, disc, head, back, h, set, $, on, shuffle, sayBtn, diffView, toast, words as count } from "../ui.js";
import { PACKS, all, find, audio, locate } from "../words.js";
import { D, S, saveSet, learn, review, dueWords, newQuota, isDue, mastered, hit, save } from "../store.js";
import { speak } from "../speech.js";
import { diff, norm, lev } from "../diff.js";
import { gradeInto } from "../grade.js";
import { sayBox, answerBox } from "../boxes.js";
import { wordCard, openWord, status, levelName } from "../lookup.js";
import { ask, hasKey } from "../ai.js";

const SITU = ["Kể cho sếp về công việc hôm nay.", "Nhắn cho một đồng nghiệp trong đội.", "Viết một câu trong email gửi khách hàng.", "Nói trong buổi họp sáng.", "Kể một chuyện đã xảy ra tuần trước.", "Đưa ra một đề xuất cho đội."];
const pick = a => a[Math.floor(Math.random() * a.length)];
const say = (x, k, slow) => speak(k ? x.ex[k - 1][0] : x.w, { src: audio(x, k), slow });
const others = x => { const a = shuffle(all().filter(o => o.w !== x.w && o.vi !== x.vi)), s = a.filter(o => o.c === x.c), r = s.concat(a.filter(o => o.c !== x.c)); return r.slice(0, 3); };

// ---- từng dạng bài: ex(box, từ, done(ok, chi tiết)) ----
const EX = {
  1(box, x, done) {
    const o = shuffle([x, ...others(x)]), k = pick([0, x.ex.length > 1 ? 1 : 0]), s = x.ex[k][0], m = locate(x, s);
    set(box, h`<p class="ask">Từ này nghĩa là gì?</p><div class="qw"><h2 lang="en">${x.w}</h2>${sayBtn(x.w, { src: audio(x, 0), key: "w" })}</div>
      <p class="ctx" lang="en">${m ? h`${m.a}<b>${m.m}</b>${m.b}` : s} ${sayBtn(s, { src: audio(x, k + 1), key: "e" })}</p>
      <div class="opts">${o.map((y, i) => h`<button class="opt" data-k="${i}" data-key="${i + 1} ${"asdf"[i]}"><kbd>${i + 1}</kbd> ${y.vi}</button>`)}</div><div class="after"></div>`);
    say(x, 0);
    on(box, "[data-k]", b => {
      const ok = o[+b.dataset.k] === x; box.querySelectorAll("[data-k]").forEach((c, i) => { c.disabled = true; if (o[i] === x) c.classList.add("right"); }); if (!ok) b.classList.add("wrong");
      done(ok, { type: "meaning", word: x.w, answered: o[+b.dataset.k].vi, correct: x.vi });
    });
  },
  2(box, x, done) {
    const at = x.ex.map(e => locate(x, e[0])), k = Math.max(0, at.findIndex(Boolean)), m = at[k]; let tries = 0;
    set(box, h`<p class="ask">Gõ từ tiếng Anh</p><h2 class="vi">${x.vi}</h2>
      ${m ? h`<p class="ctx" lang="en">${m.a}<b class="gap">${m.m[0]}${"_".repeat(Math.min(12, Math.max(3, m.m.length - 1)))}</b>${m.b}</p>` : h`<p class="ctx">Bắt đầu bằng "${x.w[0]}", ${count(x.w)} từ</p>`}<p class="use">${x.ex[k][1]}</p>
      <form class="line"><input name="a" lang="en" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Từ tiếng Anh"><button class="pri">Kiểm tra</button><button class="btn" type="button" data-idk>Không nhớ</button></form><p class="msg" role="status"></p><div class="after"></div>`);
    const f = $("form", box), inp = f.a, msg = $(".msg", box); inp.focus({ preventScroll: true });
    const fin = (ok, a) => { inp.disabled = true; f.querySelectorAll("button").forEach(b => b.disabled = true); msg.className = "msg " + (ok ? "ok" : "no"); set(msg, h`${ok ? "Đúng rồi! " : "Đáp án: "}<b lang="en">${x.w}</b>`); say(x, 0); done(ok, { type: "recall", word: x.w, meaning: x.vi, answered: a || "(không nhớ)" }); };
    f.onsubmit = e => {
      e.preventDefault(); const a = inp.value.trim(); if (!a || inp.disabled) return;
      const n = norm(a).join(" "), t = [x.w, m?.m].filter(Boolean).map(s => norm(s).join(" "));
      if (t.includes(n)) return fin(true, a);
      if (!tries++ && t.some(s => lev(s, n) <= (s.length > 5 ? 2 : 1))) { msg.className = "msg"; msg.textContent = "Gần đúng! Xem lại chính tả rồi thử một lần nữa."; inp.select(); return; }
      fin(false, a);
    };
    on(box, "[data-idk]", () => fin(false, ""));
  },
  3(box, x, done) {
    const k = pick(x.ex.map((_, i) => i)), [en, vi] = x.ex[k];
    set(box, h`<p class="ask">Nghe và chép lại cả câu</p><div class="btns ctr"><button class="pri" data-p data-key="w">${ic("sound")}Nghe</button><button class="btn" data-ps data-key="q">${ic("slow")}Chậm</button></div>
      <form><textarea rows="2" lang="en" spellcheck="false" autocomplete="off" aria-label="Câu bạn nghe được" placeholder="Gõ câu bạn nghe được..."></textarea><div class="btns"><button class="pri">Kiểm tra</button></div></form><div class="res"></div><div class="after"></div>`);
    on(box, "[data-p]", () => say(x, k + 1)); on(box, "[data-ps]", () => say(x, k + 1, true)); say(x, k + 1);
    const ta = $("textarea", box); ta.focus({ preventScroll: true });
    const chk = e => { e.preventDefault(); const typed = ta.value.trim(); if (!typed || ta.disabled) return; ta.disabled = true; $("form .pri", box).disabled = true; const d = diff(en, typed); set($(".res", box), h`<p><b class="lead">${d.score}/100</b></p>${diffView(d)}<p class="use">${vi}</p>`); done(d.score >= 75, { type: "dictation", word: x.w, expected: en, typed, score: d.score }, d.score); };
    $("form", box).onsubmit = chk; ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) chk(e); };
  },
  4(box, x, done) {
    const s = pick(SITU);
    set(box, h`<p class="ask">Đặt câu của bạn với</p><div class="qw"><h2 lang="en">${x.w}</h2>${sayBtn(x.w, { src: audio(x, 0), key: "w" })}</div><p class="use">${x.vi} · <span lang="en">${x.col}</span></p><p class="situ">${s}</p><div class="ab"></div><div class="gr"></div><div class="after"></div>`);
    made(box, x, "sentence", { target: x.w, meaning: x.vi, situation: s }, 4, done);
  },
  5(box, x, done) {
    set(box, h`<p class="ask">Trả lời đồng nghiệp, dùng <b lang="en">${x.w}</b></p><p class="use">${x.vi}</p><div class="bub ai" lang="en">...</div><div class="ab"></div><div class="gr"></div><div class="after"></div>`);
    const bub = $(".bub", box), data = { target: x.w, meaning: x.vi, question: "" };
    const put = q => { if (!bub.isConnected) return; data.question = q; set(bub, h`${q} ${sayBtn(q, { key: "w" })}`); speak(q); };
    const plain = () => put(pick(["Hey, how is your work going this week?", "Can you tell me what happened yesterday?", "What do you think we should do next?"]));
    if (hasKey()) ask([{ role: "system", content: `Write one short, natural question (max 18 words, B1 level) that a colleague in a software company could ask, so that a good answer would naturally use the target word. Do not use the target word yourself. Reply with json: {"q":"..."}` }, { role: "user", content: JSON.stringify({ target: x.w, meaning: x.vi }) }], o => typeof o.q === "string" && o.q.trim() ? o.q.trim().slice(0, 200) : null, { max: 100, temperature: .9 }).then(put, plain); else plain();
    made(box, x, "use", data, 5, done);
  },
};
// Bài tự đặt câu: AI chấm; chưa có AI thì tạm cho qua khi có dùng từ, và chấm sau
function made(box, x, kind, data, lv, done) {
  const ab = answerBox($(".ab", box), { rows: 2, ph: "Nói hoặc viết một câu tiếng Anh...", onSend: async (t, m) => {
    if (count(t) < 4) { toast("Viết một câu đầy đủ, ít nhất 4 từ nhé."); return; }
    ab.busy(true); $(".ab textarea", box).disabled = true;
    const r = await gradeInto($(".gr", box), kind, { ...data, learner: t, ...m }, { meta: { w: x.w, lv } });
    const ok = r ? r.score >= 70 && r.used : !!locate(x, t);
    if (!r && !ok) toast(`Câu của bạn chưa có "${x.w}".`);
    done(ok, { type: kind, word: x.w, learner: t, score: r?.score }, r?.score, true);
  } });
}

// ---- một phiên học: danh sách bước [{x, lv | show}] ----
function session(el, { steps, title, onStep, after }) {
  let i = 0, good = 0, n = 0; const log = [], again = new Set(), total = steps.length;
  const next = () => {
    if (i >= steps.length) return end();
    const { x, lv, show, re } = steps[i++];
    set(el, h`<div class="top"><span>${title}: ${Math.min(i, steps.length)}/${steps.length}</span><span>${show ? "Từ mới" : `Bậc ${lv}: ${levelName(lv)}${re ? " (làm lại)" : ""}`}</span></div><div class="prog"><i style="width:${(i - 1) * 100 / steps.length}%"></i></div><div class="card big-c"></div>`);
    const box = $(".card", el);
    if (show) { set(box, h`${wordCard(x)}<p class="hint">Nghe, đọc to từ và câu ví dụ, rồi bấm tiếp.</p><div class="btns foot"><button class="pri wide" data-key="enter" data-n>Tiếp</button></div>`); say(x, 0); on(box, "[data-n]", next); return; }
    EX[lv](box, x, (ok, info, sc, graded) => {
      if (!re) { n++; if (ok) good++; log.push({ ...info, right: ok, graded }); }
      onStep(x, ok, lv, !!re);
      if (!ok && !again.has(x.w + lv) && lv <= 3) { again.add(x.w + lv); steps.push({ x, lv, re: true }); }
      const a = $(".after", box);
      set(a, h`${lv <= 3 && !ok ? h`<details open class="mini"><summary>Xem lại từ</summary>${wordCard(x)}</details>` : ""}<div class="btns foot"><button class="pri wide" data-key="enter" data-n>Tiếp</button></div>`);
      on(a, "[data-n]", next); if (!graded) $("[data-n]", a).focus({ preventScroll: true });
    });
  };
  const end = () => {
    const core = log.filter(l => !l.graded);
    set(el, h`<div class="card mid"><h2>Xong ${n} bài, đúng ${good}</h2>${after()}</div><div class="gr"></div>`);
    if (core.length) gradeInto($(".gr", el), "quiz", { results: core.slice(0, 40) }, { local: Math.round(core.filter(l => l.right).length * 100 / core.length) });
  };
  if (!total) return; next();
}

function startNew(el) {
  const q = newQuota(), pool = all().filter(x => !D.p[x.w] && x.pack !== "mine" && (!S.pack || x.pack === S.pack)), pickd = pool.slice(0, Math.min(5, q || 5));
  if (!pickd.length) { set(el, h`<div class="card mid"><h2>Hết từ mới ở bộ này</h2><p>Hãy chọn bộ khác trong trang Từ vựng.</p><a class="pri" href="#/vocab">Chọn bộ từ</a></div>`); return; }
  const miss = new Set();
  session(el, {
    title: "Học mới", steps: [...pickd.map(x => ({ x, show: true })), ...shuffle(pickd).map(x => ({ x, lv: 1 })), ...shuffle(pickd).map(x => ({ x, lv: 2 }))],
    onStep(x, ok, lv) { if (lv === 2 && !D.p[x.w]) { if (ok) learn(x.w); else if (miss.has(x.w)) { learn(x.w); review(x.w, false, 3); } else miss.add(x.w); } },
    after: () => { const left = newQuota(); return h`<p>${pickd.length} từ mới sẽ quay lại vào ngày mai ở bậc 3: nghe và chép.</p><div class="btns ctr">${left ? h`<a class="pri" href="#/vocab/new?${Date.now()}">Học tiếp ${Math.min(5, left)} từ</a>` : h`<p class="use">Bạn đã đủ số từ mới hôm nay.</p>`}<a class="btn" href="#/today">Về Hôm nay</a></div>`; },
  });
}
function startReview(el) {
  const due = dueWords().map(find).filter(Boolean).sort((a, b) => D.p[a.w].d < D.p[b.w].d ? -1 : 1), part = shuffle(due.slice(0, 12));
  if (!part.length) { set(el, h`<div class="card mid"><h2>Hôm nay không còn từ cần ôn</h2><p>Bạn có thể học từ mới hoặc luyện thêm những từ còn yếu.</p><div class="btns ctr"><a class="pri" href="#/vocab/new">Học từ mới</a><a class="btn" href="#/vocab/practice">Luyện thêm</a></div></div>`); return; }
  session(el, { title: "Ôn tập", steps: part.map(x => ({ x, lv: D.p[x.w].l })), onStep(x, ok, lv, re) { if (!re) review(x.w, ok, lv); }, after: () => { const n = dueWords().length; return h`<p>${n ? `Còn ${n} từ cần ôn hôm nay.` : "Bạn đã ôn hết từ của hôm nay!"}</p><div class="btns ctr">${n ? h`<a class="pri" href="#/vocab/review?${Date.now()}">Ôn tiếp</a>` : ""}<a class="btn" href="#/today">Về Hôm nay</a></div>`; } });
}
function startPractice(el) {
  const weak = all().filter(x => D.p[x.w] && !mastered(x.w)).sort((a, b) => D.p[a.w].b - D.p[b.w].b).slice(0, 25), part = shuffle(weak).slice(0, 10);
  if (!part.length) { set(el, h`<div class="card mid"><h2>Chưa có từ để luyện</h2><p>Hãy học vài từ mới trước.</p><a class="pri" href="#/vocab/new">Học từ mới</a></div>`); return; }
  session(el, { title: "Luyện thêm", steps: part.map(x => ({ x, lv: pick([2, 2, 3, 4]) })), onStep() { hit("extra"); save(); }, after: () => h`<p>Luyện thêm không làm thay đổi lịch ôn.</p><div class="btns ctr"><a class="pri" href="#/vocab/practice?${Date.now()}">Luyện tiếp</a><a class="btn" href="#/vocab">Về Từ vựng</a></div>` });
}

let F = { q: "", c: "", s: "" };
function list(el) {
  set(el, h`${back("vocab", "Từ vựng")}<h1>Danh sách từ</h1><div class="tools"><input type="search" placeholder="Tìm từ hoặc nghĩa" aria-label="Tìm từ" value="${F.q}"><select aria-label="Bộ từ"><option value="">Mọi bộ từ</option>${PACKS.map(p => h`<optgroup label="${p.name}">${Object.entries(p.cats).map(([k, v]) => h`<option value="${p.id}/${k}">${v}</option>`)}</optgroup>`)}<option value="mine/mine">Từ tôi lưu</option></select>
    <select aria-label="Trạng thái"><option value="">Mọi trạng thái</option><option value="new">Chưa học</option><option value="l">Đang học</option><option value="due">Cần ôn</option><option value="m">Đã thuộc</option></select></div><p class="fine cnt"></p><div class="list"></div><i class="end"></i>`);
  const [sc, ss] = el.querySelectorAll("select"); sc.value = F.c; ss.value = F.s;
  // Vẽ từng 16 dòng khi cuộn tới, để điện thoại yếu không phải vẽ cả kho từ một lúc
  const box = $(".list", el), end = $(".end", el); let r = [], n = 0;
  const row = x => { const s = status(x.w); return h`<button class="item" data-w="${x.w}"><span class="pic" aria-hidden="true">${x.p}</span><span><b lang="en">${x.w}</b><br>${x.vi}</span><span class="dot ${s[1]}">${s[0]}</span></button>`; };
  const more = () => { if (n < r.length) { box.insertAdjacentHTML("beforeend", String(h`${r.slice(n, n += 16).map(row)}`)); io.unobserve(end); if (n < r.length) io.observe(end); } };
  const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) more(); }, { rootMargin: "600px" });
  box.onclick = e => { const b = e.target.closest("[data-w]"); if (b) openWord(find(b.dataset.w)); };
  const fill = () => {
    const q = F.q.toLowerCase(); r = all().filter(x => (!F.c || `${x.pack}/${x.c}` === F.c) && (!q || (x.w + " " + x.vi).toLowerCase().includes(q)) && (!F.s || (F.s === "new" ? !D.p[x.w] : F.s === "due" ? isDue(x.w) : F.s === "m" ? mastered(x.w) : D.p[x.w] && !mastered(x.w))));
    $(".cnt", el).textContent = `${r.length} từ`;
    n = 0; set(box, r.length ? "" : h`<p class="use">Không có từ nào khớp.</p>`); more();
  };
  $("input", el).oninput = e => { F.q = e.target.value; fill(); }; sc.onchange = () => { F.c = sc.value; fill(); }; ss.onchange = () => { F.s = ss.value; fill(); }; fill();
  return () => io.disconnect();
}

function home(el) {
  const A = all(), learned = A.filter(x => D.p[x.w]), m = learned.filter(x => mastered(x.w)).length, due = dueWords().length, q = newQuota(), cnt = [1, 2, 3, 4, 5].map(l => learned.filter(x => !mastered(x.w) && D.p[x.w].l === l).length), max = Math.max(1, ...cnt);
  const lead = due ? `${due} từ đang chờ bạn ôn lại hôm nay.` : q ? `Không có từ đến hạn. Bạn còn ${q} từ mới cho hôm nay.` : "Bạn đã ôn và học đủ từ của hôm nay.";
  const pack = (id, n, W) => { const a = W.filter(x => D.p[x.w]).length; return h`<button class="pack" type="button" data-pk="${id}" aria-pressed="${S.pack === id}"><b>${n}</b>${a}/${W.length} từ<span class="prog"><i style="width:${a * 100 / W.length}%"></i></span></button>`; };
  set(el, h`${head("Từ vựng", lead, h`<div class="btns">${due ? h`<a class="pri" href="#/vocab/review">Ôn ${due} từ</a><a class="btn" href="#/vocab/new">Học từ mới</a>` : h`<a class="pri" href="#/vocab/new">Học từ mới</a>`}</div>`)}
    <div class="stats"><div><b>${learned.length - m}</b>đang học</div><div><b>${m}</b>đã thuộc</div><div><b>${due}</b>cần ôn</div><div><b>${A.length}</b>tổng số từ</div></div>
    <div class="split"><section><h2>Các từ đang ở bậc nào</h2><p class="use">Mỗi lần ôn là một bài ở bậc kế tiếp.</p><div class="meters" style="margin-top:20px">${cnt.map((n, i) => h`<div class="meter" title="${n} từ ở bậc ${i + 1}"><span>${i + 1}. ${levelName(i + 1)}</span><i><b style="width:${n * 100 / max}%"></b></i><em>${n}</em></div>`)}</div><p class="fine">Từ được tính "đã thuộc" khi bạn đặt câu được và vẫn nhớ sau ít nhất 15 ngày.</p></section>
    <section><a class="go" href="#/vocab/practice">${disc("bolt")}<span><b>Luyện thêm</b>10 từ còn yếu, không đổi lịch ôn</span>${ic("right")}</a><a class="go" href="#/vocab/list">${disc("list")}<span><b>Danh sách từ</b>Tìm và xem mọi từ</span>${ic("right")}</a></section></div>
    <h2>Học từ mới từ bộ nào?</h2><div class="packs">${pack("", "Lần lượt tất cả", A.filter(x => x.pack !== "mine"))}${PACKS.map(p => pack(p.id, p.name, p.words))}</div>`);
  on(el, "[data-pk]", b => { S.pack = b.dataset.pk; saveSet(); el.querySelectorAll("[data-pk]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
}
export default function (el, sub) { ({ new: startNew, review: startReview, practice: startPractice, list })[sub] ? ({ new: startNew, review: startReview, practice: startPractice, list })[sub](el) : home(el); }
