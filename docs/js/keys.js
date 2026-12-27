// Phím tắt cho cả web. Nút có K("w") (ui.js) được bấm khi gõ W; đang gõ chữ thì giữ thêm Alt, vì phím thường là để viết.
import { $, h, sheet } from "./ui.js";
import { speak } from "./speech.js";

const TYPE = "textarea,select,input:not([type=checkbox])", ARROW = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
const LIST = ".view .tile,.view .item,.view .go,.view .pack,.view .plan a";
const seen = x => !x.disabled && x.offsetParent;
// Bộ gõ tiếng Việt và phím Alt/Option có thể đổi e.key, nên khi đó dựa vào vị trí phím
function name(e) {
  if (e.key === "?" || e.code === "Slash") return "?";
  if (/^[a-z0-9]$/i.test(e.key)) return e.key.toLowerCase();
  if (e.key === "Enter" || e.key === " ") return "enter";
  if (ARROW[e.key]) return ARROW[e.key];
  const m = e.code?.match(/^(?:Key([A-Z])|(?:Digit|Numpad)(\d))$/); return !m || m[2] && e.shiftKey ? "" : (m[1] || m[2]).toLowerCase();
}
const go = x => { x.focus({ preventScroll: true }); x.scrollIntoView({ block: "nearest" }); return true; };

// Trang danh sách: mũi tên đi tới bài gần nhất theo hướng bấm
function move(k) {
  const at = document.activeElement, menu = [...document.querySelectorAll(".nav a[data-nav]")].filter(seen);
  if (menu.includes(at) && k !== "right") { const n = menu[menu.indexOf(at) + (k === "down" ? 1 : k === "up" ? -1 : 0)]; return n ? go(n) : true; }
  const list = [...document.querySelectorAll(LIST)].filter(seen); if (!list.length) return false;
  const all = [...document.querySelectorAll(".view a[href],.view button,.view input[type=search]")].filter(seen);
  if (!all.includes(at)) { if (k === "up" || k === "left") return false; return go(list.find(x => x.getBoundingClientRect().top >= 0) || list[0]); }
  const a = at.getBoundingClientRect(), i = all.indexOf(at); if (k === "left" || k === "right") { const n = all[i + (k === "right" ? 1 : -1)]; return n ? go(n) : false; }
  let best = null, min = Infinity;
  for (const x of all) {
    if (x === at || at.contains(x) || x.contains(at)) continue;
    const r = x.getBoundingClientRect(), dy = k === "down" ? r.top - a.bottom : a.top - r.bottom; if (dy < -4) continue;
    const dx = Math.max(0, r.left - a.right, a.left - r.right) + Math.abs(r.left - a.left) / 20, s = dy * 3 + dx; if (s < min) { min = s; best = x; }
  }
  return best ? go(best) : false;
}
// Bài đọc và lời thoại: trái/phải đi từng từ, lên/xuống đi từng câu
function word(k) {
  const W = [...document.querySelectorAll("#main .tap [data-tw]")]; if (!W.length) return false;
  const at = $("#main .tw.at"); let n;
  if (!at) { if (k === "up" || k === "down") return false; n = W.find(x => x.getBoundingClientRect().top >= 0) || W[0]; }
  else if (k === "left" || k === "right") n = W[W.indexOf(at) + (k === "right" ? 1 : -1)];
  else { const S = [...document.querySelectorAll("#main .tap [data-ctx]")].filter(x => $("[data-tw]", x)), s = S[S.indexOf(at.closest("[data-ctx]")) + (k === "down" ? 1 : -1)]; n = s && $("[data-tw]", s); }
  if (n) { at?.classList.remove("at"); n.classList.add("at"); n.scrollIntoView({ block: "nearest" }); }
  return true;
}
// Nhiều đoạn trên một trang (đọc to): phím áp dụng cho đoạn đang chọn
export const pickGroup = x => { x.parentElement.querySelectorAll("[data-grp].cur").forEach(y => y.classList.remove("cur")); x.classList.add("cur"); };
function group(d) {
  const G = [...document.querySelectorAll("#main .loud[data-grp]")].filter(seen), n = G[G.findIndex(x => x.classList.contains("cur")) + d]; if (!n) return false;
  pickGroup(n); n.scrollIntoView({ block: "center" }); return true;
}

const HELP = [
  ["Ở mọi trang", [["↑ ↓ ← →", "Chọn bài trong danh sách"], ["Enter", "Mở bài, kiểm tra hoặc sang bước tiếp"], ["B", "Về danh sách bài"], ["M", "Tới menu, rồi dùng ↑ ↓ và Enter"], ["H", "Hỏi AI"], ["?", "Mở bảng này"], ["Esc", "Đóng bảng, hoặc rời ô đang gõ"]]],
  ["Nghe và nói", [["W", "Nghe"], ["Q", "Nghe chậm"], ["E", "Nghe câu ví dụ"], ["S", "Dừng"], ["R", "Bắt đầu nói, bấm lại để dừng"], ["V", "Nghe lại giọng của bạn"]]],
  ["Làm bài", [["1 – 4", "Chọn đáp án"], ["I", "Vào ô gõ"], ["G", "Gợi ý"], ["X", "Xem đáp án, hoặc Không nhớ"], ["L", "Làm lại"], ["N / P", "Câu sau / câu trước"], ["C", "Nộp chấm"], ["Alt 1 – 5", "Sang bước 1 đến 5 của bài"]]],
  ["Đọc và tra từ", [["← →", "Đi từng từ"], ["↑ ↓", "Đi từng câu"], ["Enter", "Xem nghĩa từ đang chọn, Enter lần nữa để lưu"], ["E", "Nghe câu đang chọn"]]],
];
export const openKeys = () => sheet(h`<h2>Phím tắt</h2><p class="use"><b>Khi đang gõ chữ, giữ thêm Alt.</b> Ví dụ đang chép câu thì bấm Alt W để nghe lại. Riêng Enter không cần Alt; ô viết dài thì dùng Ctrl Enter.</p><div class="ks">${HELP.map(([t, a]) => h`<section><h3>${t}</h3><dl>${a.map(([k, d]) => h`<div><dt><kbd>${k}</kbd></dt><dd>${d}</dd></div>`)}</dl></section>`)}</div>`);

document.addEventListener("keydown", e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.isComposing) return;
  const t = e.target.closest ? e.target : document.body, dlg = $("#sheet").open, root = dlg ? $("#sheet") : $("#main"), typing = t.matches(TYPE);
  if (e.key === "Escape") { if (dlg) return; if (typing) t.blur(); else $("#main .tw.at")?.classList.remove("at"); return; }
  const k = name(e), arrow = ["left", "right", "up", "down"].includes(k); if (!k || e.repeat && !arrow) return;
  const did = x => { if (x) e.preventDefault(); return x; };
  if (typing && !e.altKey) { if (k === "down" && t.type === "search") did(move(k)); return; }
  if (e.altKey && (arrow || k === "enter")) return;
  if (e.altKey && /\d/.test(k)) { const b = root.querySelectorAll("[role=tab]")[k - 1]; if (did(b)) b.click(); return; }
  if (k === "enter" && t.closest("button,a,summary")) return;
  const b = [...root.querySelectorAll(`[data-key~="${k}"]`)].filter(x => seen(x) && !x.closest("[data-grp]:not(.cur)")).at(-1);
  if (did(b)) { b.click(); return; }
  if (k === "i") { const x = [...root.querySelectorAll(TYPE)].find(seen); if (did(x)) { x.focus(); x.scrollIntoView({ block: "nearest" }); } return; }
  if (k === "?") { e.preventDefault(); openKeys(); return; }
  if (dlg) return;
  if (arrow) { did(word(k) || move(k)); return; }
  const at = $("#main .tw.at");
  if (k === "enter" && at) { e.preventDefault(); at.click(); }
  else if (k === "e" && at) { e.preventDefault(); const l = at.closest("li"), p = l && $("[data-l]", l); p ? p.click() : speak(at.closest("[data-ctx]").textContent); }
  else if (k === "n" || k === "p") did(group(k === "n" ? 1 : -1));
  else if (k === "m") { const x = $(".nav a[aria-current]") || $(".nav a[data-nav]"); if (did(x)) x.focus(); }
  else if (k === "h") { e.preventDefault(); $("#ask").click(); }
});
document.addEventListener("pointerdown", e => { const g = e.target.closest?.("[data-grp]"); if (g) pickGroup(g); });
// Bấm chuột vào video YouTube thì khung video giữ bàn phím, nên trả lại cho trang. Đi vào bằng Tab thì để yên
let tab = 0; addEventListener("keydown", e => { if (e.key === "Tab") tab = Date.now(); }, true);
addEventListener("blur", () => setTimeout(() => { if (document.activeElement?.tagName === "IFRAME" && Date.now() - tab > 800) $("#main").focus({ preventScroll: true }); }));
