// Hôm nay, Sổ lỗi, Chấm sau, Cài đặt.
import { K, ic, disc, head, h, set, $, on, meter, spin, toast, sayBtn, needKey } from "../ui.js";
import { D, S, saveSet, getKey, setKey, dueWords, dueErrs, errResult, newQuota, streak, skill, day, save, toCode, fromCode, reset } from "../store.js";
import { gradePending, card, kindName, gradeInto } from "../grade.js";
import { hasKey, testKey } from "../ai.js";
import { voices, speak } from "../speech.js";
import { answerBox } from "../boxes.js";
import { same } from "../diff.js";
import { all, find, locate, audio } from "../words.js";
import { openWord } from "../lookup.js";

const SK = [["vocab", "Từ vựng"], ["listen", "Nghe"], ["speak", "Nói"], ["read", "Đọc"], ["translate", "Dịch, viết"]];
// Câu ví dụ trên đầu trang: lấy từ đang ôn, chưa có thì lấy từ sắp học; mỗi ngày một câu
function sample() {
  const due = dueWords().map(find).filter(Boolean), pool = due.length ? due : all().filter(x => !D.p[x.w]).slice(0, 40), n = new Date().getDate();
  for (let i = 0; i < pool.length; i++) { const x = pool[(n + i) % pool.length], k = (x.ex || []).findIndex(e => e[0].length < 90 && locate(x, e[0])); if (k >= 0) return { x, k, m: locate(x, x.ex[k][0]) }; }
  return null;
}
const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
export function today(el) {
  const t = D.days[day()] || {}, due = dueWords().length, q = newQuota(), odd = new Date().getDate() % 2, rv = Math.max(2, Math.round(due * .6));
  const tasks = [
    (due || t.review) && { ok: !due, i: "cards", n: "Ôn từ đến hạn", go: `Ôn ${due} từ`, m: rv, d: due ? `${due} từ, khoảng ${rv} phút` : `Đã ôn ${t.review} từ`, to: "#/vocab/review" },
    { ok: !q && !!t.new, i: "bolt", n: "Học từ mới", go: "Học từ mới", m: Math.max(3, q), d: q ? `${t.new ? `Đã học ${t.new}, còn ${q}` : `${q} từ`}, khoảng ${Math.max(3, q)} phút` : due > 60 ? "Tạm dừng để ôn bớt từ cũ" : `Đã học ${t.new || 0} từ`, to: "#/vocab/new" },
    { ok: !!t.listen, i: "ear", n: "Nghe và nói theo", go: "Nghe một bài", m: 8, d: "1 hội thoại hoặc video, khoảng 8 phút", to: "#/video" },
    odd ? { ok: !!t.translate, i: "swap", n: "Dịch Việt sang Anh", go: "Dịch 5 câu", m: 5, d: "5 câu ngắn, khoảng 5 phút", to: "#/translate/s" } : { ok: !!t.read, i: "book", n: "Đọc một bài", go: "Đọc một bài", m: 6, d: "Đọc, trả lời, đọc to, khoảng 6 phút", to: "#/read" },
    { ok: !!t.speak, i: "mic", n: "Nói", go: "Luyện nói", m: 5, d: "Nhập vai hoặc nói 90/60/45 giây, khoảng 5 phút", to: "#/speak" }].filter(Boolean);
  const left = tasks.filter(x => !x.ok), nx = left[0], sk = SK.map(([k, n]) => [n, skill(k)]), e = dueErrs().length, s = streak(), w = sample();
  const week = [6, 5, 4, 3, 2, 1, 0].map(i => { const d = new Date(); d.setDate(d.getDate() - i); return h`<li class="${D.days[day(-i)] ? "on" : ""} ${i ? "" : "now"}"><i>${D.days[day(-i)] ? ic("check") : ""}</i>${WD[d.getDay()]}</li>`; });
  set(el, h`<header class="hd hero"><div><h1>${nx ? `Hôm nay còn ${left.length} phần, khoảng ${left.reduce((a, x) => a + x.m, 0)} phút` : "Hôm nay bạn đã học đủ!"}</h1>
      <p class="lead2">${s > 1 ? `Bạn đã học ${s} ngày liên tiếp.` : "Học mỗi ngày một ít để nhớ lâu hơn."}</p>
      <div class="btns">${nx ? h`<a class="pri"${K("enter")} href="${nx.to}">${nx.go}</a>` : h`<a class="pri"${K("enter")} href="#/vocab/practice">Luyện thêm</a>`}</div><ol class="week" aria-label="7 ngày qua">${week}</ol></div>
    ${w ? h`<figure class="talk"><div class="b1"><blockquote lang="en">${w.m.a}<mark>${w.m.m}</mark>${w.m.b}</blockquote><p>${w.x.ex[w.k][1]}</p></div><figcaption class="b2"><button type="button" data-w><b lang="en">${w.x.w}</b><span>${w.x.vi}</span></button>${sayBtn(w.x.ex[w.k][0], { src: audio(w.x, w.k + 1) })}</figcaption></figure>` : ""}</header>
    ${hasKey() ? "" : h`<div class="note key">${ic("key")}<span>Nhập API key DeepSeek để AI chấm điểm và nói chuyện với bạn. <a href="#/settings">Mở Cài đặt</a></span></div>`}
    <div class="split"><section><h2>Lộ trình hôm nay</h2><ol class="plan">${tasks.map(x => h`<li class="${x.ok ? "done" : x === nx ? "cur" : ""}"><a href="${x.to}">${disc(x.ok ? "check" : x.i)}<span><b>${x.n}</b><br>${x.d}</span><em>${x.ok ? "Xong" : x === nx ? "Tiếp theo" : ic("right")}</em></a></li>`)}</ol></section>
    <aside class="side"><h2>Điểm 14 ngày qua</h2><div class="card">${sk.some(x => x[1]) ? h`<div class="meters">${sk.map(([n, v]) => v ? meter(n, v.avg) : h`<div class="meter off"><span>${n}</span><i></i><em>–</em></div>`)}</div>` : h`<p class="use" style="margin:0">Chưa có điểm. Làm một bài bất kỳ để bắt đầu.</p>`}</div>
      ${e ? h`<a class="go" href="#/errors">${disc("fix")}<span><b>Sổ lỗi</b>${e} lỗi cần ôn lại</span>${ic("right")}</a>` : ""}${D.pending.length ? h`<a class="go" href="#/pending">${disc("clock")}<span><b>Chờ AI chấm</b>${D.pending.length} bài</span>${ic("right")}</a>` : ""}</aside></div>`);
  on(el, "[data-w]", () => openWord(w.x));
}
export function errors(el) {
  const due = dueErrs(); let i = 0;
  const list = () => D.errs.length ? h`<h2>Tất cả lỗi (${D.errs.length})</h2><ul class="errs card">${D.errs.slice(0, 100).map(e => h`<li><del lang="en">${e.wrong}</del> → <b lang="en">${e.fix}</b><small>${e.why} <i>${e.kind || ""}</i></small></li>`)}</ul>` : "";
  const next = () => {
    if (i >= due.length) { set(el, h`<h1>Sổ lỗi</h1><div class="card mid"><p>${due.length ? "Bạn đã ôn hết lỗi của hôm nay." : D.errs.length ? "Hôm nay chưa có lỗi nào đến hạn ôn." : "Chưa có lỗi nào. Lỗi AI tìm thấy trong bài của bạn sẽ được gom vào đây."}</p></div>${list()}`); return; }
    const e = due[i++];
    set(el, h`<h1>Sổ lỗi</h1><div class="top"><span>Lỗi ${i}/${due.length}</span><span>${e.kind || ""}</span></div><div class="card"><p class="ask">Sửa lại cho đúng</p><p class="src" lang="en"><del>${e.wrong}</del></p><div class="ab"></div><div class="gr"></div><div class="af"></div></div>${list()}`);
    const fin = ok => { errResult(e.id, ok); set($(".af", el), h`<p class="msg ${ok ? "ok" : "no"}">${ok ? "Tốt lắm! " : "Đáp án: "}<b lang="en">${e.fix}</b> ${sayBtn(e.fix, { key: "w" })}</p><p class="use">${e.why}</p><div class="btns foot"><button class="pri" data-n${K("enter")}>Tiếp</button></div>`); on(el, "[data-n]", next); };
    const ab = answerBox($(".ab", el), { rows: 2, send: "Kiểm tra", onSend: async (t, m) => { ab.busy(true); if (same(t, e.fix)) return fin(true); if (!hasKey()) return fin(false); const r = await gradeInto($(".gr", el), "fix", { wrong: e.wrong, knownCorrection: e.fix, reason: e.why, learner: t, ...m }); fin(!!r && r.score >= 80); } }); ab.focus();
  };
  next();
}
export function pending(el) {
  const draw = () => {
    set(el, h`<h1>Chờ AI chấm</h1>${hasKey() ? "" : needKey("Chấm bài")}${D.pending.length ? h`<div class="btns"><button class="pri" data-all${K("enter")} ${hasKey() ? "" : h`disabled`}>Chấm tất cả ${D.pending.length} bài</button><button class="btn" data-clr>Xóa hết</button></div><ul class="card plain">${D.pending.map(p => h`<li><b>${kindName(p.kind)}</b> · ${p.d}<br><span class="use" lang="en">${typeof p.data.learner === "string" ? p.data.learner.slice(0, 120) : p.data.title || ""}</span></li>`)}</ul>` : h`<div class="card mid"><p>Không có bài nào đang chờ.</p></div>`}<div class="out"></div>`);
    on(el, "[data-clr]", () => { D.pending = []; save(); draw(); });
    on(el, "[data-all]", async b => {
      b.disabled = true; const items = D.pending.slice(), res = []; const out = $(".out", el);
      for (const [i, p] of items.entries()) { set(out, h`${spin(`Đang chấm bài ${i + 1}/${items.length}...`)}${res}`); try { const r = await gradePending(p); res.unshift(card(p.kind, r)); } catch (e) { toast(e.message); break; } if (!el.isConnected) return; }
      draw(); set($(".out", el), res);
    });
  }; draw();
}
export function settings(el) {
  const k = getKey();
  set(el, h`<h1>Cài đặt</h1>
    <section class="card" style="margin-top:20px"><h2>AI DeepSeek</h2><p class="line"><span class="dot ${k ? "m" : ""}">${k ? "Đã có key" : "Chưa có key"}</span>${k ? h`<span class="use">sk-…${k.slice(-4)}</span>` : ""}</p>
      <form class="kf"><label>API key<input name="k" type="password" autocomplete="off" spellcheck="false" placeholder="${k ? "Dán key mới để thay" : "sk-..."}"></label><div class="btns"><button class="pri">Lưu và kiểm tra</button>${k ? h`<button class="btn" type="button" data-rm>Xóa key</button>` : ""}<a class="btn" href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">Lấy key ở DeepSeek</a></div><div class="st" role="status"></div></form>
      <p class="fine">Key chỉ lưu trong trình duyệt này và chỉ gửi tới api.deepseek.com. Đừng nhập key trên máy dùng chung. Nên nạp ít tiền để giới hạn rủi ro.</p>
      <label>Model<select name="model"><option value="deepseek-flash">deepseek-flash: nhanh, rẻ (nên dùng)</option><option value="deepseek-v4-pro">deepseek-v4-pro: kỹ hơn, đắt hơn</option></select></label></section>
    <section class="card"><h2>Học tập</h2><label>Số từ mới mỗi ngày<select name="perDay">${[5, 10, 15, 20].map(n => h`<option>${n}</option>`)}</select></label></section>
    <section class="card"><h2>Âm thanh</h2><label>Giọng đọc<select name="voice"></select></label><label>Tốc độ<select name="rate"><option value="0.7">Chậm (0,7)</option><option value="0.85">Vừa (0,85)</option><option value="1">Bình thường (1,0)</option><option value="1.15">Nhanh (1,15)</option></select></label><div class="btns"><button class="btn" data-try>${ic("sound")}Nghe thử</button></div><p class="fine">Edge có các giọng "Natural" nghe tự nhiên nhất.</p></section>
    <section class="card"><h2>Giao diện</h2><label>Màu nền<select name="theme"><option value="">Theo máy</option><option value="light">Sáng</option><option value="dark">Tối</option></select></label></section>
    <section class="card"><h2>Chuyển tiến độ sang máy khác</h2><p class="use">Mã gồm từ đã học, điểm, sổ lỗi, lời thoại video. Không có API key. Nhập mã sẽ gộp với dữ liệu trên máy này. Mã IT1 của app từ vựng cũ cũng dùng được.</p><div class="btns"><button class="btn" data-dl>Tải file tiến độ</button><button class="btn" data-cp>Sao chép mã</button><label class="btn">Chọn file<input type="file" accept=".txt" hidden></label></div><textarea rows="3" placeholder="Dán mã tiến độ (LE1. hoặc IT1.)" aria-label="Mã tiến độ"></textarea><div class="btns"><button class="pri" data-im>Nhập mã</button></div></section>
    <section class="card"><h2>Xóa dữ liệu</h2><div class="btns"><button class="btn" data-reset>Xóa toàn bộ tiến độ</button></div></section>`);
  const st = $(".st", el), vs = $("[name=voice]", el);
  const fill = () => { set(vs, h`<option value="">Tự chọn</option>${voices().map(v => h`<option value="${v.name}">${v.name} (${v.lang})</option>`)}`); vs.value = S.voice; }; fill(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => vs.isConnected && fill();
  ["model", "perDay", "rate", "theme", "voice"].forEach(n => { const x = $(`[name=${n}]`, el); if (n !== "voice") x.value = String(S[n]); x.onchange = () => { S[n] = n === "perDay" || n === "rate" ? +x.value : x.value; saveSet(); if (n === "theme") theme(); }; });
  $(".kf", el).onsubmit = async e => {
    e.preventDefault(); const v = e.target.k.value.trim() || k; if (!v) { toast("Dán API key trước nhé."); return; }
    if (!/^[\x21-\x7e]{10,200}$/.test(v)) { set(st, h`<div class="note bad">Key có ký tự lạ. Hãy sao chép lại từ trang DeepSeek.</div>`); return; }
    set(st, spin("Đang kiểm tra key...")); const btn = $(".kf .pri", el); btn.disabled = true;
    try { await testKey(v); setKey(v); settings(el); set($(".st", el), h`<div class="note good">Key hoạt động tốt. AI đã sẵn sàng.</div>`); }
    catch (x) { btn.disabled = false; if (x.code === 401) set(st, h`<div class="note bad">${x.message} Key chưa được lưu.</div>`); else { setKey(v); set(st, h`<div class="note bad">Đã lưu key nhưng chưa kiểm tra được: ${x.message}</div>`); } }
  };
  on(el, "[data-rm]", () => { setKey(""); settings(el); toast("Đã xóa key khỏi trình duyệt này."); });
  on(el, "[data-try]", () => speak("Good morning, everyone. Let's get started with today's meeting."));
  const ta = $("textarea", el);
  on(el, "[data-dl]", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([toCode()], { type: "text/plain" })); a.download = `tieng-anh-${day()}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
  on(el, "[data-cp]", async () => { const c = toCode(); try { await navigator.clipboard.writeText(c); toast("Đã sao chép mã."); } catch { ta.value = c; ta.select(); toast("Mã đã nằm trong ô, hãy tự sao chép."); } });
  const imp = c => { try { const n = fromCode(c); ta.value = ""; toast(`Đã nhập và gộp tiến độ của ${n} từ.`); } catch (x) { toast(x.message); } };
  on(el, "[data-im]", () => ta.value.trim() ? imp(ta.value) : toast("Dán mã vào ô trước nhé."));
  $("input[type=file]", el).onchange = async e => { const f = e.target.files[0]; if (f) imp(await f.text()); e.target.value = ""; };
  let sure = false; on(el, "[data-reset]", b => { if (!sure) { sure = true; b.textContent = "Bấm lần nữa để xóa, không khôi phục được"; return; } reset(); toast("Đã xóa tiến độ. API key vẫn còn."); settings(el); });
}
export function theme() { S.theme ? document.documentElement.dataset.theme = S.theme : delete document.documentElement.dataset.theme; }
