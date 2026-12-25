// Gọi DeepSeek trực tiếp từ trình duyệt. Key chỉ được gửi tới địa chỉ này.
import { S, getKey } from "./store.js";
const URL_ = "https://api.deepseek.com/chat/completions";
export class AIError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
export const hasKey = () => !!getKey();
const MSG = {
  400: "DeepSeek không hiểu yêu cầu này. Hãy thử lại.", 401: "API key không đúng hoặc đã bị xóa. Kiểm tra lại trong Cài đặt.",
  402: "Tài khoản DeepSeek đã hết tiền. Hãy nạp thêm rồi thử lại.", 422: "Yêu cầu không hợp lệ. Hãy thử đổi model trong Cài đặt.",
  429: "Bạn gọi AI quá nhanh. Đợi một chút rồi thử lại.", 500: "Máy chủ DeepSeek đang lỗi. Thử lại sau ít phút.", 503: "DeepSeek đang quá tải. Thử lại sau ít phút.",
};
async function call(messages, { json, stream, max = 1200, temperature = .3, key = getKey(), signal } = {}) {
  if (!key) throw new AIError("nokey", "Chưa có API key. Nhập key trong Cài đặt.");
  const body = { model: S.model, messages, max_tokens: max, temperature, thinking: { type: "disabled" }, stream: !!stream };
  if (json) body.response_format = { type: "json_object" };
  const ab = new AbortController(), tm = setTimeout(() => ab.abort(), 90000);
  signal?.addEventListener("abort", () => ab.abort());
  let r;
  try {
    r = await fetch(URL_, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key }, body: JSON.stringify(body), signal: ab.signal, referrerPolicy: "no-referrer" });
  } catch { clearTimeout(tm); throw new AIError("net", signal?.aborted ? "Đã dừng." : "Không kết nối được tới DeepSeek. Kiểm tra mạng rồi thử lại."); }
  if (!r.ok) { clearTimeout(tm); throw new AIError(r.status, MSG[r.status] || `DeepSeek báo lỗi ${r.status}. Thử lại sau.`); }
  return { r, end: () => clearTimeout(tm) };
}
export async function chat(messages, o = {}) {
  const { r, end } = await call(messages, o);
  try { const j = await r.json(); return j.choices?.[0]?.message?.content?.trim() || ""; }
  catch { throw new AIError("net", "Mất kết nối khi đang nhận câu trả lời. Hãy thử lại."); }
  finally { end(); }
}
// Trả về JSON đã qua check(); rỗng hoặc sai dạng thì thử lại một lần
export async function ask(messages, check, o = {}) {
  for (let i = 0; i < 2; i++) {
    const t = await chat(messages, { ...o, json: true });
    try { const v = check(JSON.parse(t.replace(/^```(json)?|```$/g, ""))); if (v) return v; } catch {}
  }
  throw new AIError("bad", "AI trả lời sai định dạng. Hãy thử lại.");
}
export async function stream(messages, onText, o = {}) {
  const { r, end } = await call(messages, { ...o, stream: true });
  let out = "", buf = ""; const dec = new TextDecoder(), rd = r.body.getReader();
  const eat = l => { if (!l.startsWith("data:")) return; const d = l.slice(5).trim(); if (!d || d === "[DONE]") return; try { const x = JSON.parse(d).choices?.[0]?.delta?.content; if (x) { out += x; onText(out); } } catch {} };
  try {
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const ls = buf.split("\n"); buf = ls.pop(); ls.forEach(l => eat(l.trim()));
    }
    eat(buf.trim());
  } catch { if (!out) throw new AIError("net", "Mất kết nối khi đang nhận câu trả lời. Hãy thử lại."); }
  finally { end(); }
  if (!out) throw new AIError("bad", "AI không trả lời. Hãy thử lại.");
  return out.trim();
}
export const testKey = key => chat([{ role: "user", content: "Reply with OK" }], { key, max: 5 });
