// Âm thanh: file ghi sẵn, giọng đọc của trình duyệt, nhận giọng nói và ghi âm.
import { S } from "./store.js";
import { toast } from "./ui.js";
const syn = window.speechSynthesis;
let player = null, token = 0, live = null;

export const voices = () => syn ? syn.getVoices().filter(v => /^en/i.test(v.lang)) : [];
function pick(alt) {
  const v = voices(), good = v.filter(x => /natural|online|google|samantha|aria|jenny|guy|daniel|zira|david/i.test(x.name));
  const main = v.find(x => x.name === S.voice) || good.find(x => /en-US/i.test(x.lang)) || v.find(x => /en-US/i.test(x.lang)) || v[0];
  if (!alt) return main;
  return good.find(x => x !== main && /en-GB|en-US/i.test(x.lang)) || v.find(x => x !== main) || main;
}
export function hush() { token++; try { player?.pause(); } catch {} player = null; try { syn?.cancel(); } catch {} }
export function stopAll() { hush(); live?.cancel(); live = null; }

// Đọc một câu. Trả về Promise xong khi đọc hết (hoặc bị dừng).
export function speak(text, { src, slow, rate, alt } = {}) {
  hush(); const me = token, sp = (rate || S.rate || 1) * (slow ? .7 : 1);
  const tts = () => new Promise(res => {
    if (me !== token) return res();
    if (!syn) { toast("Trình duyệt này không có giọng đọc. Hãy dùng Chrome hoặc Edge."); return res(); }
    const u = new SpeechSynthesisUtterance(text.replace(/_+/g, " ")); u.lang = "en-US"; u.rate = Math.max(.5, sp * .95);
    const v = pick(alt); if (v) { u.voice = v; u.lang = v.lang; }
    if (alt && v === pick()) u.pitch = 1.25;
    const guard = setTimeout(res, 4000 + text.length * 160 / sp);
    u.onend = u.onerror = () => { clearTimeout(guard); res(); };
    setTimeout(() => me === token ? syn.speak(u) : res(), 40);
  });
  if (!src) return tts();
  return new Promise(res => {
    const p = player = new Audio(src); p.preservesPitch = true; p.playbackRate = sp;
    p.onended = () => res(); p.onpause = () => { if (me !== token) res(); };
    let fell = false; const fall = () => { if (!fell && me === token) { fell = true; tts().then(res); } else if (me !== token) res(); };
    p.onerror = fall; p.play().catch(e => e?.name === "AbortError" ? res() : fall());
  });
}

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!SR;
export const canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
const phone = /Android|iPhone|iPad/i.test(navigator.userAgent);
const EMSG = { "not-allowed": "Bạn chưa cho phép dùng micro. Bấm biểu tượng ổ khóa cạnh địa chỉ web để bật.", "service-not-allowed": "Trình duyệt không cho nhận giọng nói. Hãy dùng Chrome hoặc Edge.", network: "Nhận giọng nói cần có mạng.", "audio-capture": "Không tìm thấy micro.", "no-speech": "Chưa nghe thấy bạn nói. Thử lại và nói to hơn." };

async function recorder() {
  const st = await navigator.mediaDevices.getUserMedia({ audio: true }), m = new MediaRecorder(st), ch = [];
  m.ondataavailable = e => e.data.size && ch.push(e.data); m.start();
  return () => new Promise(res => { const end = () => { st.getTracks().forEach(t => t.stop()); res(ch.length ? URL.createObjectURL(new Blob(ch, { type: m.mimeType })) : ""); }; if (m.state === "inactive") end(); else { m.onstop = end; m.stop(); } });
}

// Nghe người học nói. long: nói dài, tự nối lại khi trình duyệt ngắt giữa chừng.
// Trả về {stop, cancel, done: Promise<{text, ms, pauses, url, error}>}
export function listen({ long = false, onText = () => {}, onStart = () => {} } = {}) {
  stopAll();
  let R = null, stopped = false, dead = false, base = "", cur = "", t0 = 0, tl = 0, pauses = 0, error = "", stopRec = null, finish, guard = 0;
  const done = new Promise(r => finish = r);
  const join = (a, b) => !a ? b : !b ? a : b.toLowerCase().startsWith(a.toLowerCase()) ? b : a + " " + b;
  const text = () => (base + " " + cur).trim();
  const end = async () => { if (dead) return; dead = true; clearTimeout(guard); if (!SR) tl = Date.now(); const url = stopRec ? await stopRec() : ""; if (live === api) live = null; finish({ text: text(), ms: Math.max(0, tl - t0), pauses, url, error }); };
  const run = () => {
    R = new SR(); R.lang = "en-US"; R.interimResults = true; R.continuous = long; R.maxAlternatives = 1;
    R.onspeechstart = () => { t0 ||= Date.now(); };
    R.onresult = e => {
      const now = Date.now(); t0 ||= now; if (tl && now - tl > 1800) pauses++; tl = now;
      // Android đôi khi trả lại cả câu ở mỗi kết quả: join() bỏ phần lặp
      cur = ""; for (const r of e.results) cur = join(cur, r[0].transcript.trim());
      onText(text());
    };
    R.onerror = e => { if (e.error !== "aborted" && !(e.error === "no-speech" && (long || cur))) { error = EMSG[e.error] || "Không nhận được giọng nói. Hãy thử lại."; stopped = true; } };
    R.onend = () => { if (long && !stopped) { base = text(); cur = ""; try { run(); return; } catch {} } end(); };
    R.start();
  };
  const api = {
    done,
    stop() { stopped = true; try { R?.stop(); } catch {} guard = setTimeout(end, R ? 2500 : 0); },
    cancel() { stopped = true; try { R?.abort(); } catch {} end(); },
  };
  live = api;
  (async () => {
    // Trên điện thoại hai chương trình không dùng chung micro được, nên chỉ ghi âm khi không có nhận giọng nói
    if (canRecord && (!phone || !SR)) { try { stopRec = await recorder(); } catch { if (!SR) { error = EMSG["not-allowed"]; return end(); } } }
    if (dead) { stopRec?.(); return; }
    t0 = SR ? 0 : Date.now(); onStart();
    if (SR) { try { run(); } catch { error = "Không bật được micro."; end(); } } else tl = Date.now();
  })();
  return api;
}
export const wpm = (text, ms) => ms > 1500 ? Math.round((text.split(/\s+/).filter(Boolean).length) / (ms / 60000)) : 0;
