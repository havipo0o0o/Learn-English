// Khởi động, điều hướng theo #/trang/muc, phím tắt.
import { $, h, set, toast, closeSheet } from "./ui.js";
import { speak, stopAll } from "./speech.js";
import { lookup, contextOf } from "./lookup.js";
import { dueWords } from "./store.js";
import vocab from "./views/vocab.js";
import video from "./views/video.js";
import speakV from "./views/speak.js";
import read from "./views/read.js";
import translate from "./views/translate.js";
import { today, errors, pending, settings, theme } from "./views/misc.js";
import { openAssistant } from "./assistant.js";

const V = { today, vocab, video, speak: speakV, read, translate, errors, pending, settings };
const NAME = { today: "Hôm nay", vocab: "Từ vựng", video: "Nghe & nói theo", speak: "Nói", read: "Đọc", translate: "Dịch", errors: "Sổ lỗi", pending: "Chờ chấm", settings: "Cài đặt" };
let leave = null;
function route() {
  const [, name = "", sub = ""] = location.hash.replace(/\?.*$/, "").split("/"), v = V[name] ? name : "today";
  stopAll(); closeSheet(); try { leave?.(); } catch {} leave = null;
  const el = document.createElement("div"); el.className = "view v-" + v; $("#main").replaceChildren(el);   // phần tử mới: kết quả đến muộn của trang cũ không vẽ đè
  let s = sub; try { s = decodeURIComponent(sub); } catch {}
  const r = V[v](el, s || undefined); if (typeof r === "function") leave = r;
  document.title = `${NAME[v]} · Tiếng Anh công sở`;
  document.querySelectorAll("[data-nav]").forEach(a => a.dataset.nav === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0); badge();
}
const badge = () => { const n = dueWords().length, b = $("#due"); b.textContent = n > 99 ? "99+" : n; b.hidden = !n; };
addEventListener("hashchange", route); addEventListener("le-change", badge); addEventListener("le-refresh", route);
addEventListener("le-full", () => toast("Bộ nhớ trình duyệt đã đầy. Hãy tải file tiến độ trong Cài đặt và xóa bớt bài đọc, lời thoại."));

document.addEventListener("click", e => {
  const s = e.target.closest("[data-say]"); if (s) { speak(s.dataset.say, { src: s.dataset.src, slow: !!s.dataset.slow }); return; }
  const w = e.target.closest("[data-tw]"); if (w && !getSelection().toString().trim()) { stopAll(); lookup(w.dataset.tw, contextOf(w)); return; }
  if (e.target.closest("[data-close]") || e.target === $("#sheet")) closeSheet();
});
$("#sheet").addEventListener("close", () => stopAll());
$("#sheet").addEventListener("click", e => { if (e.target.closest("a[href^='#']")) closeSheet(); });
let sel = ""; $("#ask").addEventListener("pointerdown", () => { sel = getSelection().toString().trim(); });
$("#ask").onclick = () => { openAssistant($("#main").innerText, sel); sel = ""; };

// Phím tắt: nút có data-key="w" được bấm khi gõ W
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest("input,textarea,select")) return;
  let k = e.key.toLowerCase(); if (k === " ") k = "enter"; if (k === "enter" && e.target.closest("button,a,summary")) return;
  if (!/^[a-z0-9]$|^enter$/.test(k)) return;
  const root = $("#sheet").open ? $("#sheet") : $("#main"), b = [...root.querySelectorAll(`[data-key~="${k}"]`)].filter(x => !x.disabled && x.offsetParent).at(-1);
  if (b) { e.preventDefault(); b.click(); }
});

if (location.search) history.replaceState(null, "", location.pathname + location.hash);
theme(); route();
// Có bản mới: chưa chạm gì thì tải lại luôn; đang làm bài thì hiện nút và tải lại khi sang trang khác, để không mất chữ đang gõ
const sw = navigator.serviceWorker; let used = false, asked = 0;
for (const k of ["pointerdown", "keydown", "input"]) addEventListener(k, () => { used = true; }, { capture: true, once: true });
if (sw?.controller) sw.addEventListener("controllerchange", () => {
  if (!used) { location.reload(); return; }
  if ($(".upd")) return;
  const d = document.createElement("div"); d.className = "upd"; d.setAttribute("role", "status"); set(d, h`<span>Web có bản mới</span><button class="pri">Tải lại</button>`);
  $("button", d).onclick = () => location.reload(); document.body.append(d); addEventListener("hashchange", () => location.reload());
});
if (sw && location.protocol === "https:") sw.register("sw.js").catch(() => {});
document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible" || Date.now() - asked < 6e5) return; asked = Date.now(); sw?.getRegistration().then(r => r?.update()).catch(() => {}); });
navigator.storage?.persist?.().catch?.(() => {});
