// Trình độ CEFR dùng chung cho Nghe, Nói, Đọc. Lựa chọn được nhớ trong Cài đặt của máy.
import { h, on } from "./ui.js";
import { S, saveSet } from "./store.js";

export const LV = ["A2", "B1", "B2", "C1"];
const NOTE = { "": "Chưa chắc trình độ? Bắt đầu ở B1. Nếu hiểu hơn 80% ngay lần nghe hoặc đọc đầu, hãy lên một mức.", A2: "A2: câu ngắn, từ quen thuộc, tình huống hằng ngày.", B1: "B1: nói được việc mình làm, hiểu ý chính trong họp và email.", B2: "B2: nói gần tốc độ tự nhiên, nêu ý kiến và lý do.", C1: "C1: câu dài, nhiều hàm ý, thương lượng và thuyết phục." };
// Mô tả cho AI để viết hoặc nói đúng mức
export const FOR_AI = { A2: "CEFR A2: very short simple sentences, common everyday words, present and past simple", B1: "CEFR B1: clear everyday work English, short sentences", B2: "CEFR B2: natural work English with opinions, reasons, some idioms and phrasal verbs", C1: "CEFR C1: fluent, nuanced professional English with complex sentences, hedging and idioms" };
export const cur = () => LV.includes(S.lv) ? S.lv : "";
export const okLv = x => !cur() || !x.lv || x.lv === cur();
export const tag = lv => LV.includes(lv) ? h`<span class="lv" title="Trình độ ${lv}">${lv}</span>` : "";
export const levelBar = items => h`<div class="lvs"><div class="chips" role="group" aria-label="Trình độ"><button class="chip ${cur() ? "" : "on"}" data-lv="" aria-pressed="${!cur()}">Tất cả</button>${LV.map(l => h`<button class="chip ${cur() === l ? "on" : ""}" data-lv="${l}" aria-pressed="${cur() === l}">${l} <small>${items.filter(x => x.lv === l).length}</small></button>`)}</div><p class="fine">${NOTE[cur()]}</p></div>`;
export const wireLevel = (el, redraw) => on(el, "[data-lv]", b => { S.lv = b.dataset.lv; saveSet(); const y = scrollY; redraw(el); scrollTo(0, y); el.querySelector(`[data-lv="${S.lv}"]`)?.focus({ preventScroll: true }); });
export const none = h`<p class="use">Chưa có bài ở trình độ này. Hãy chọn mức khác.</p>`;
