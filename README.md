# Tiếng Anh công sở

Web tĩnh để học tiếng Anh cho người làm phần mềm và văn phòng: từ vựng, nghe, nói, đọc, dịch Việt → Anh, có AI DeepSeek chấm điểm.

**Mở web:** https://havipo0o0o.github.io/Learn-English/

## Bắt đầu

1. Mở web bằng Chrome hoặc Edge (cần cho phần nhận giọng nói).
2. Vào **Cài đặt**, dán API key lấy ở https://platform.deepseek.com/api_keys, bấm **Lưu và kiểm tra**.
3. Mỗi ngày mở **Hôm nay** và làm lần lượt từng phần.

Key chỉ lưu trong trình duyệt và chỉ gửi tới `api.deepseek.com`. Repo này public: **không ghi key vào code**.

## Các phần

| Trang | Nội dung |
|---|---|
| Hôm nay | Việc cần làm trong ngày, chuỗi ngày học, điểm từng kỹ năng |
| Từ vựng | 447 từ, mỗi từ đi qua 5 bậc: nhận ra, nhớ ra, nghe ra, đặt câu, dùng thật. Lịch ôn 1, 2, 4, 7, 15, 30, 60 ngày |
| Nghe | 17 hội thoại và 20 video YouTube ngắn: nghe, chép chính tả, xem lời, nói theo, tóm tắt |
| Nói | Nhập vai 8 tình huống với AI, nói tự do 90/60/45 giây |
| Đọc | 18 bài, bài tự dán, bài do AI viết. Bấm từ để tra và lưu |
| Dịch | Câu ngắn, tin nhắn, email, đoạn văn |
| Sổ lỗi | Lỗi AI tìm thấy, ôn lại theo lịch |

Điểm nói dựa trên chữ mà trình duyệt nhận ra, nên không chấm được từng âm.

## Sửa nội dung

Không cần cài đặt hay build. Sửa file trong `docs/data/` rồi push:

- `vocab/*.js`: từ vựng. `dialogues.js`: hội thoại. `reading.js`: bài đọc. `translate.js`: bài dịch. `roleplay.js`: tình huống nói. `videos.js`: video.

**Mỗi lần sửa file trong `docs/`, tăng số phiên bản ở đầu `docs/sw.js`** (`le-2` thành `le-3`), nếu không máy đã mở web sẽ vẫn thấy bản cũ.

Hội thoại, bài đọc, tình huống nói và video đều có trình độ `lv`: A2, B1, B2 hoặc C1. Bộ lọc nằm ở đầu trang Nghe, Nói, Đọc.

Lời thoại video thuộc về các kênh YouTube nên không có trong repo. Dán lời thoại trong trang Video, hoặc nạp file lời thoại bạn tự giữ.

Chạy thử trên máy: `python -m http.server -d docs 8000` rồi mở http://127.0.0.1:8000

GitHub Pages: Settings → Pages → nhánh `master`, thư mục `/docs`.
