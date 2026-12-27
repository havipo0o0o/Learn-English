// Mẫu HTML tự escape: mọi giá trị chèn vào h`...` đều được escape, trừ khi chính nó là kết quả của h`...`.
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const out = v => v == null || v === false ? "" : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(out).join("") : esc(v);
export const h = (s, ...v) => new Raw(s.reduce((a, x, i) => a + x + (i < v.length ? out(v[i]) : ""), ""));
export const set = (el, t) => { el.innerHTML = out(t); return el; };
export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
export const on = (el, sel, fn, ev = "click") => $$(sel, el).forEach(b => b.addEventListener(ev, e => fn(b, e)));
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const words = s => (String(s).match(/[\p{L}\p{N}'’]+/gu) || []).length;

// Icon nét, vẽ sẵn trong index.html
export const ic = (n, f) => h`<svg class="ic${f ? " f" : ""}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const disc = n => h`<span class="disc">${ic(n)}</span>`;
// Gắn phím tắt cho nút. Chữ thứ hai là nhãn hiện trên nút, mặc định là phím đầu tiên
export const K = (keys, label = keys.split(" ")[0]) => h` data-key="${keys}" data-hk="${label === "enter" ? "Enter" : label.toUpperCase()}"`;
export const back = (to, t) => h`<a class="back"${K("b")} href="#/${to}">${ic("left")}${t}</a>`;
// Đầu trang trên mảng màu trời
export const head = (t, lead, extra = "") => h`<header class="hd"><h1>${t}</h1><p class="lead2">${lead}</p>${extra}</header>`;
// Icon theo nhóm chủ đề
const KIND = { "Họp": "users", "Standup": "users", "Họp online": "screen", "Khách hàng": "brief", "Office": "table", "Excel": "table", "Hướng dẫn Excel": "table", "Phần mềm": "code", "Phỏng vấn": "user", "Quản lý": "cal", "Xã giao": "cup", "Email": "mail", "Bug report": "bug", "Báo cáo sự cố": "bug", "Biên bản họp": "users", "Câu chuyện": "chat", "Thông báo": "mail", "Ticket": "list", "Release note": "code" };
export const kindIc = k => disc(KIND[k] || "doc");

let tm = 0;
export function toast(t) {
  const el = $("#toast"); el.textContent = t; el.hidden = false;
  clearTimeout(tm); tm = setTimeout(() => el.hidden = true, 4500);
}

// Hộp thoại dùng chung (tra từ, xem từ)
export function sheet(content) {
  const d = $("#sheet");
  set(d, h`<div class="sheet-in"><button class="x" data-close aria-label="Đóng">${ic("x")}</button><div class="sheet-b" tabindex="-1" autofocus></div></div>`);
  const b = $(".sheet-b", d); set(b, content);
  if (!d.open) d.showModal(); else b.focus();
  d.scrollTop = d.firstElementChild.scrollTop = 0;
  return b;
}
export const closeSheet = () => { const d = $("#sheet"); if (d.open) d.close(); };

export const spin = t => h`<p class="spin" role="status"><i></i>${t}</p>`;
export const needKey = what => h`<div class="note key">${ic("key")}<span>${what} cần API key DeepSeek. <a href="#/settings">Nhập key trong Cài đặt</a></span></div>`;

export const tone = n => n >= 80 ? "good" : n >= 60 ? "mid" : "low";
export const meter = (name, n) => h`<div class="meter" title="${name}: ${n}/100"><span>${name}</span><i><b style="width:${n}%"></b></i><em>${n}</em></div>`;

// Tô màu kết quả so từng từ (từ diff.js)
export const diffView = d => h`<p class="diff" lang="en">${d.items.map(x => x.st === "extra" ? h`<ins title="Từ thừa">${x.w}</ins> ` : h`<span class="d-${x.st}"${x.got ? h` title="Nghe ra: ${x.got}"` : ""}>${x.w}</span> `)}</p>
<p class="legend"><span class="d-ok">đúng</span> <span class="d-near">gần đúng</span> <span class="d-bad">sai</span> <span class="d-miss">thiếu</span>${d.items.some(x => x.st === "extra") ? h` <ins>thừa</ins>` : ""}</p>`;

export const sayBtn = (text, { src, slow, label, key } = {}) => h`<button class="ico" type="button" data-say="${text}"${src ? h` data-src="${src}"` : ""}${slow ? h` data-slow="1"` : ""}${key ? K(key) : ""} aria-label="${slow ? "Nghe chậm" : "Nghe"}" title="${slow ? "Nghe chậm" : "Nghe"}">${label || ic(slow ? "slow" : "sound")}</button>`;

// Văn bản bấm được từng từ để tra nghĩa
export const tapText = (text, cls = () => "") => h`${String(text).split(/([A-Za-z][A-Za-z'’-]*)/).map((x, i) => i % 2 ? h`<span class="tw ${cls(x)}" data-tw="${x}">${x}</span>` : x)}`;
export const sentences = t => {
  if (window.Intl?.Segmenter) return [...new Intl.Segmenter("en", { granularity: "sentence" }).segment(t)].map(x => x.segment.trim()).filter(Boolean);
  return (t.match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g) || [t]).map(x => x.trim()).filter(Boolean);
};
