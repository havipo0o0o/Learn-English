// Hôm nay, Sổ lỗi, Chấm sau, Cài đặt.
import { h, set, $, on, meter, spin, toast, sayBtn, needKey } from "../ui.js";
import { D, S, saveSet, getKey, setKey, dueWords, dueErrs, errResult, newQuota, streak, skill, day, save, toCode, fromCode, reset } from "../store.js";
import { gradePending, card, kindName, gradeInto } from "../grade.js";
import { hasKey, testKey } from "../ai.js";
import { voices, speak } from "../speech.js";
import { answerBox } from "../boxes.js";
import { same } from "../diff.js";

const SK = [["vocab", "Từ vựng"], ["listen", "Nghe"], ["speak", "Nói"], ["read", "Đọc"], ["translate", "Dịch, viết"]];
export function today(el) {
  const t = D.days[day()] || {}, due = dueWords().length, q = newQuota(), odd = new Date().getDate() % 2;
  const tasks = [
    (due || t.review) && { ok: !due, n: "Ôn từ đến hạn", d: due ? `${due} từ, khoảng ${Math.max(2, Math.round(due * .6))} phút` : `Đã ôn ${t.review} từ`, to: "#/vocab/review" },
    { ok: !q && !!t.new, n: "Học từ mới", d: q ? `${t.new ? `Đã học ${t.new}, còn ${q}` : `${q} từ`}, khoảng ${Math.max(3, q)} phút` : due > 60 ? "Tạm dừng để ôn bớt từ cũ" : `Đã học ${t.new || 0} từ`, to: "#/vocab/new" },
    { ok: !!t.listen, n: "Nghe và nói theo", d: "1 hội thoại hoặc video, khoảng 8 phút", to: "#/video" },
    odd ? { ok: !!t.translate, n: "Dịch Việt → Anh", d: "5 câu ngắn, khoảng 5 phút", to: "#/translate/s" } : { ok: !!t.read, n: "Đọc một bài", d: "Đọc, trả lời, đọc to, khoảng 6 phút", to: "#/read" },
    { ok: !!t.speak, n: "Nói", d: "Nhập vai hoặc nói 90/60/45 giây, khoảng 5 phút", to: "#/speak" }].filter(Boolean);
  const done = tasks.filter(x => x.ok).length, nx = tasks.find(x => !x.ok), sk = SK.map(([k, n]) => [n, skill(k)]), e = dueErrs().length, s = streak();
  set(el, h`<h1>${done === tasks.length ? "Hôm nay bạn đã học đủ!" : "Hôm nay học gì?"}</h1><p class="lead2">${s ? `🔥 ${s} ngày liên tiếp. ` : ""}${done}/${tasks.length} phần đã xong.</p>
    ${hasKey() ? "" : h`<div class="note">🔑 Nhập API key DeepSeek để AI chấm điểm và nói chuyện với bạn. <a href="#/settings">Mở Cài đặt</a></div>`}
    <ol class="plan">${tasks.map(x => h`<li class="${x.ok ? "done" : x === nx ? "cur" : ""}"><a href="${x.to}"><span class="tick" aria-hidden="true">${x.ok ? "✓" : ""}</span><span><b>${x.n}</b><br>${x.d}</span><em>${x.ok ? "Xong" : x === nx ? "Bắt đầu" : ""}</em></a></li>`)}</ol>
    ${e || D.pending.length ? h`<div class="grid2">${e ? h`<a class="tile" href="#/errors"><b>Sổ lỗi</b><span>${e} lỗi cần ôn lại</span></a>` : ""}${D.pending.length ? h`<a class="tile" href="#/pending"><b>Chờ AI chấm</b><span>${D.pending.length} bài</span></a>` : ""}</div>` : ""}
    <section class="card"><h3>Điểm trung bình 14 ngày qua</h3>${sk.some(x => x[1]) ? h`<div class="meters">${sk.map(([n, v]) => v ? meter(n, v.avg) : h`<div class="meter off"><span>${n}</span><i></i><em>–</em></div>`)}</div>` : h`<p class="use">Chưa có điểm. Làm một bài bất kỳ để bắt đầu.</p>`}</section>`);
}
export function errors(el) {
  const due = dueErrs(); let i = 0;
  const list = () => D.errs.length ? h`<h2>Tất cả lỗi (${D.errs.length})</h2><ul class="errs card">${D.errs.slice(0, 100).map(e => h`<li><del lang="en">${e.wrong}</del> → <b lang="en">${e.fix}</b><small>${e.why} <i>${e.kind || ""}</i></small></li>`)}</ul>` : "";
  const next = () => {
    if (i >= due.length) { set(el, h`<h1>Sổ lỗi</h1><div class="card mid"><p>${due.length ? "Bạn đã ôn hết lỗi của hôm nay." : D.errs.length ? "Hôm nay chưa có lỗi nào đến hạn ôn." : "Chưa có lỗi nào. Lỗi AI tìm thấy trong bài của bạn sẽ được gom vào đây."}</p></div>${list()}`); return; }
    const e = due[i++];
    set(el, h`<h1>Sổ lỗi</h1><div class="top"><span>Lỗi ${i}/${due.length}</span><span>${e.kind || ""}</span></div><div class="card"><p class="ask">Sửa lại cho đúng</p><p class="src" lang="en"><del>${e.wrong}</del></p><div class="ab"></div><div class="gr"></div><div class="af"></div></div>${list()}`);
    const fin = ok => { errResult(e.id, ok); set($(".af", el), h`<p class="msg ${ok ? "ok" : "no"}">${ok ? "Tốt lắm! " : "Đáp án: "}<b lang="en">${e.fix}</b> ${sayBtn(e.fix)}</p><p class="use">${e.why}</p><div class="btns foot"><button class="pri" data-n data-key="enter">Tiếp</button></div>`); on(el, "[data-n]", next); };
    const ab = answerBox($(".ab", el), { rows: 2, send: "Kiểm tra", onSend: async (t, m) => { ab.busy(true); if (same(t, e.fix)) return fin(true); if (!hasKey()) return fin(false); const r = await gradeInto($(".gr", el), "fix", { wrong: e.wrong, knownCorrection: e.fix, reason: e.why, learner: t, ...m }); fin(!!r && r.score >= 80); } }); ab.focus();
  };
  next();
}
export function pending(el) {
  const draw = () => {
    set(el, h`<h1>Chờ AI chấm</h1>${hasKey() ? "" : needKey("Chấm bài")}${D.pending.length ? h`<div class="btns"><button class="pri" data-all ${hasKey() ? "" : h`disabled`}>Chấm tất cả ${D.pending.length} bài</button><button class="btn" data-clr>Xóa hết</button></div><ul class="card plain">${D.pending.map(p => h`<li><b>${kindName(p.kind)}</b> · ${p.d}<br><span class="use" lang="en">${typeof p.data.learner === "string" ? p.data.learner.slice(0, 120) : p.data.title || ""}</span></li>`)}</ul>` : h`<div class="card mid"><p>Không có bài nào đang chờ.</p></div>`}<div class="out"></div>`);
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
    <section class="card"><h2>AI DeepSeek</h2><p class="line"><span class="dot ${k ? "m" : ""}">${k ? "Đã có key" : "Chưa có key"}</span>${k ? h`<span class="use">sk-…${k.slice(-4)}</span>` : ""}</p>
      <form class="kf"><label>API key<input name="k" type="password" autocomplete="off" spellcheck="false" placeholder="${k ? "Dán key mới để thay" : "sk-..."}"></label><div class="btns"><button class="pri">Lưu và kiểm tra</button>${k ? h`<button class="btn" type="button" data-rm>Xóa key</button>` : ""}<a class="btn" href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">Lấy key ở DeepSeek</a></div><div class="st" role="status"></div></form>
      <p class="fine">Key chỉ lưu trong trình duyệt này và chỉ gửi tới api.deepseek.com. Đừng nhập key trên máy dùng chung. Nên nạp ít tiền để giới hạn rủi ro.</p>
      <label>Model<select name="model"><option value="deepseek-flash">deepseek-flash: nhanh, rẻ (nên dùng)</option><option value="deepseek-v4-pro">deepseek-v4-pro: kỹ hơn, đắt hơn</option></select></label></section>
    <section class="card"><h2>Học tập</h2><label>Số từ mới mỗi ngày<select name="perDay">${[5, 10, 15, 20].map(n => h`<option>${n}</option>`)}</select></label></section>
    <section class="card"><h2>Âm thanh</h2><label>Giọng đọc<select name="voice"></select></label><label>Tốc độ<select name="rate"><option value="0.7">Chậm (0,7)</option><option value="0.85">Vừa (0,85)</option><option value="1">Bình thường (1,0)</option><option value="1.15">Nhanh (1,15)</option></select></label><div class="btns"><button class="btn" data-try>🔊 Nghe thử</button></div><p class="fine">Edge có các giọng "Natural" nghe tự nhiên nhất.</p></section>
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
