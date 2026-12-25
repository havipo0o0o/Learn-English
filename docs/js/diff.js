// So câu người học (gõ hoặc nói) với câu mẫu, theo từng từ.
const CON = { "i'm": "i am", "can't": "can not", "cannot": "can not", "won't": "will not", "shan't": "shall not", "let's": "let us", "it's": "it is", "that's": "that is", "there's": "there is", "here's": "here is", "what's": "what is", "who's": "who is", "where's": "where is", "how's": "how is", "he's": "he is", "she's": "she is", "gonna": "going to", "wanna": "want to", "ok": "okay", "o'clock": "oclock", "a.m": "am", "p.m": "pm" };
// Quên dấu nháy khi gõ (dont, lets) vẫn tính là đúng; bỏ qua những dạng trùng với từ khác (its, were, well...)
["i'm", "can't", "won't", "let's", "that's", "there's", "here's", "what's", "who's", "where's", "how's", "he's", "she's"].forEach(k => CON[k.replace("'", "")] = CON[k]);
["do", "does", "did", "is", "are", "was", "were", "has", "have", "had", "could", "would", "should"].forEach(k => CON[k + "nt"] = k + " not");
Object.assign(CON, { ive: "i have", youre: "you are", theyre: "they are", weve: "we have", youve: "you have", youll: "you will" });
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TEN = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function num(n) {
  if (n < 20) return NUM[n];
  if (n < 100) return TEN[Math.floor(n / 10)] + (n % 10 ? " " + NUM[n % 10] : "");
  if (n < 1000) return NUM[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + num(n % 100) : "");
  if (n < 1e6) return num(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + num(n % 1000) : "");
  return String(n);
}
// một từ hiển thị -> các từ chuẩn hóa
function normWord(w) {
  let s = w.toLowerCase().replace(/[’‘`]/g, "'").replace(/^[^a-z0-9$%']+|[^a-z0-9%']+$/g, "").replace(/^'+|'+$/g, "");
  if (!s) return [];
  if (CON[s]) return CON[s].split(" ");
  let m;
  if ((m = s.match(/^(.+)n't$/))) return [m[1], "not"];
  if ((m = s.match(/^(.+)'(re|ve|ll|d)$/))) return [m[1], { re: "are", ve: "have", ll: "will", d: "would" }[m[2]]];
  if ((m = s.match(/^(\d+):(\d\d)$/))) return (num(+m[1]) + (+m[2] ? " " + num(+m[2]) : "")).split(" ");
  s = s.replace(/^\$(.+)/, "$1 dollars").replace(/%$/, " percent").replace(/(\d),(?=\d{3})/g, "$1");
  return s.replace(/(\d)\.(\d)/g, "$1 point $2").replace(/[-/.]/g, " ").replace(/'/g, "").split(/\s+/).filter(Boolean)
    .flatMap(x => /^\d{1,6}$/.test(x) ? num(+x).split(" ") : [x]);
}
export const norm = s => String(s).split(/\s+/).flatMap(normWord);
export const same = (a, b) => norm(a).join(" ") === norm(b).join(" ");
export function lev(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return d[b.length];
}
const near = (a, b) => {
  if (Math.min(a.length, b.length) < 3) return false;
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  return (l.startsWith(s) && /^(s|es|d|ed|ing|r|er|ly)$/.test(l.slice(s.length))) || lev(a, b) <= (s.length >= 6 ? 2 : 1);
};

export function diff(expected, got) {
  const disp = String(expected).split(/\s+/).filter(Boolean).map(w => ({ w, n: normWord(w) }));
  const A = []; disp.forEach((d, i) => d.n.forEach(x => A.push({ x, i })));
  let B = norm(got);
  // từ ghép viết liền hoặc rời ("standup" / "stand up") được coi là giống nhau
  const pair = new Map(); for (let i = 0; i + 1 < A.length; i++) pair.set(A[i].x + A[i + 1].x, [A[i].x, A[i + 1].x]);
  const single = new Set(A.map(a => a.x));
  B = B.flatMap(x => !single.has(x) && pair.has(x) ? pair.get(x) : [x]);
  for (let i = 0; i + 1 < B.length; i++) if (single.has(B[i] + B[i + 1]) && !pair.has(B[i] + B[i + 1])) B.splice(i, 2, B[i] + B[i + 1]);
  const n = A.length, m = B.length, cost = (a, b) => a === b ? 0 : near(a, b) ? .5 : 1.05;
  const T = Array.from({ length: n + 1 }, (_, i) => { const r = new Float64Array(m + 1); r[0] = i; return r; });
  for (let j = 0; j <= m; j++) T[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) T[i][j] = Math.min(T[i - 1][j] + 1, T[i][j - 1] + 1, T[i - 1][j - 1] + cost(A[i - 1].x, B[j - 1]));
  const st = Array(n), extra = []; let i = n, j = m;
  while (i || j) {
    if (i && j && Math.abs(T[i][j] - T[i - 1][j - 1] - cost(A[i - 1].x, B[j - 1])) < 1e-9) { const c = cost(A[i - 1].x, B[j - 1]); st[i - 1] = { s: c === 0 ? "ok" : c === .5 ? "near" : "bad", got: B[j - 1] }; i--; j--; }
    else if (i && Math.abs(T[i][j] - T[i - 1][j] - 1) < 1e-9) { st[i - 1] = { s: "miss" }; i--; }
    else { extra.push({ at: i < n ? A[i].i : disp.length, w: B[j - 1] }); j--; }
  }
  extra.reverse();
  const items = [], rank = { ok: 0, near: 1, bad: 2, miss: 3 }; let k = 0;
  disp.forEach((d, di) => {
    extra.filter(e => e.at === di).forEach(e => items.push({ w: e.w, st: "extra" }));
    const mine = d.n.map(() => st[k++]);
    const worst = mine.reduce((a, b) => rank[b.s] > rank[a.s] ? b : a, { s: "ok" });
    const miss = mine.length > 1 && mine.some(x => x.s === "miss") && mine.some(x => x.s !== "miss");
    items.push({ w: d.w, st: miss ? "near" : worst.s, got: worst.s === "ok" || worst.s === "miss" ? "" : mine.map(x => x.got || "").join(" ").trim() });
  });
  extra.filter(e => e.at >= disp.length).forEach(e => items.push({ w: e.w, st: "extra" }));
  const ok = st.filter(x => x.s === "ok").length, nr = st.filter(x => x.s === "near").length;
  const score = n ? Math.round(100 * (ok + nr * .5) / (n + extra.length * .5)) : 0;
  return { score, items, total: n, ok, near: nr, bad: st.filter(x => x.s === "bad").length, miss: st.filter(x => x.s === "miss").length, extra: extra.length };
}
