// Nạp lời thoại từ link (phần sau dấu # không gửi lên máy chủ) hoặc từ file. Chỉ lấy lời thoại, bỏ qua mọi dữ liệu khác.
import { D, fromCode } from "./store.js";
const $ = i => document.getElementById(i);
function put(code) {
  try {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.trim().replace(/^LE1\./, "")), c => c.charCodeAt(0))));
    if (!o.scripts || !Object.keys(o.scripts).length) throw 0;
    const s = new TextEncoder().encode(JSON.stringify({ scripts: o.scripts })); let r = ""; for (let i = 0; i < s.length; i += 8192) r += String.fromCharCode(...s.subarray(i, i + 8192));
    fromCode("LE1." + btoa(r));
    const n = Object.keys(o.scripts).filter(k => D.scripts[k]).length;
    $("t").textContent = `Đã có lời thoại cho ${n} video`; $("d").textContent = "Mở trang Nghe, kéo xuống phần Video YouTube và chọn một video để luyện.";
    $("f").hidden = true; $("go").className = "pri";
  } catch { $("t").textContent = "Chưa nạp được"; $("d").textContent = "File hoặc link không đúng. Hãy chọn lại file loi-thoai-video.txt."; }
}
const c = location.hash.slice(1); if (c.startsWith("LE1.")) { history.replaceState(null, "", location.pathname); put(c); }
document.querySelector("input").onchange = async e => { const f = e.target.files[0]; if (f) put(await f.text()); e.target.value = ""; };
