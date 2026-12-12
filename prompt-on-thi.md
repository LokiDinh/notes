---
title: "Prompt tạo trang ôn thi"
permalink: /prompt-on-thi/
layout: single
search: false
sitemap: false
---

Trang riêng, không có trên menu. Sao chép prompt bên dưới, thay các chỗ trong `{ngoặc nhọn}`, gửi cho Gemini kèm tài liệu môn học.

**Sau khi Gemini trả kết quả:**

1. Lưu 2 khối code thành `index.html` và `data.json`.
2. Mở `https://github.com/LokiDinh/notes/upload/main/<mục>/on-thi/<tên-trang>` (ví dụ `tieng-anh/on-thi/dich-thuat-dai-cuong`), kéo 2 file vào, bấm **Commit changes**.
3. Nhắn Claude: "Đã đưa lên /notes/<mục>/on-thi/<tên-trang>/" để kiểm tra và thêm link vào sổ tay.

Đường dẫn viết thường, không dấu, nối bằng gạch ngang. Các mục hiện có: `tieng-anh`, `tieng-phap`, `thong-ke-kinh-te`, `marketing`.

{% raw %}
```text
Bạn là lập trình viên front-end kiêm người soạn đề ôn thi. Hãy tạo một trang web tĩnh để ôn thi môn {TÊN MÔN} dựa trên tài liệu tôi đính kèm.

## Đầu ra
Đúng 2 file. Ghi tên file ngay trên mỗi khối code: "index.html" và "data.json". Không giải thích gì thêm.
1. index.html: toàn bộ HTML, CSS, JavaScript trong một file, không dùng framework, không build. Chỉ được tải thêm font Google Fonts "Be Vietnam Pro".
2. data.json: toàn bộ nội dung ôn thi.

Trang sẽ được đặt tại https://lokidinh.github.io/notes/{mục}/on-thi/{tên-trang}/. Link quay lại đặt ở đầu trang, trỏ tới /notes/{mục}/, chữ hiển thị "‹ {Tên mục} · Ghi chú học tập".

## Nội dung (quan trọng)
- Tóm tắt kiến thức và câu hỏi luyện tập phải do bạn TỰ SOẠN bằng lời của bạn. KHÔNG chép nguyên văn bài tập, ví dụ hay đáp án trong tài liệu, vì trang này công khai.
- Chia theo các chương/chủ đề của tài liệu: {số} chương.
- Mỗi chương: 5–7 ý tóm tắt bằng tiếng Việt (công thức, quy tắc, bẫy hay gặp), và 10–15 câu luyện tập trộn 3 dạng: trắc nghiệm, điền từ, viết lại câu.
- Mỗi câu có giải thích ngắn bằng tiếng Việt (1 câu) cho biết vì sao đáp án đúng.
- Với câu điền từ và viết lại câu: liệt kê MỌI cách viết đúng có thể chấp nhận trong mảng đáp án.
- Với câu điền từ / viết lại mà mục tiêu KHÔNG phải kiểm tra chính tả hay dấu, thêm khóa "loose": true. Khi chấm câu có "loose": true, bỏ dấu (é→e, ç→c, ô→o, ư→u…) ở cả câu trả lời và đáp án trước khi so sánh.
- Kiểm tra kỹ: mỗi câu trắc nghiệm chỉ có đúng một đáp án đúng.

## Cấu trúc data.json (giữ đúng khóa)
{
  "chapters": [
    {
      "id": 1,
      "title": "Tên chương gốc",
      "vi": "Tên tiếng Việt ngắn",
      "sum": ["Ý tóm tắt, được dùng <b>…</b> để tô công thức"],
      "qs": [
        {"t":"mc","q":"Câu hỏi ___","o":["A","B","C","D"],"a":0,"ex":"Giải thích"},
        {"t":"fill","q":"Câu có ___ (gợi ý)","a":["đáp án 1","đáp án 2"],"ex":"Giải thích"},
        {"t":"rw","q":"Câu gốc cần viết lại.","s":"Từ mở đầu","a":["Câu đúng 1","Câu đúng 2"],"ex":"Giải thích","loose":true}
      ]
    }
  ]
}
("a" của câu mc là chỉ số bắt đầu từ 0. "loose" là tùy chọn.)

## Chức năng của index.html
- Tải data.json bằng fetch('data.json'); nếu lỗi thì hiện "Không tải được bài ôn. Hãy tải lại trang."
- Thanh tab: mỗi chương một tab, cộng thêm tab "Thi thử 20 câu". Dùng hash #ch1, #ch2, …, #thi-thu, đọc khi tải trang và khi hashchange.
- Trang chương: tiêu đề, khối "Tóm tắt kiến thức" (details mở sẵn), danh sách câu hỏi, nút "Làm lại chương này", nút sang chương sau.
- Trắc nghiệm: bấm đáp án là chấm ngay. Điền từ / viết lại: ô nhập + nút "Kiểm tra" (Enter cũng chấm); câu viết lại điền sẵn từ mở đầu. Ô trống thì báo "Hãy nhập câu trả lời trước." và không chấm.
- Chấm: so sánh sau khi chuẩn hóa (chữ thường, bỏ dấu câu . , ! ? ; : ", gộp khoảng trắng, đổi ’ thành '); câu có "loose": true thì bỏ thêm dấu thanh và dấu phụ.
- Phản hồi: "Chính xác." (xanh) hoặc "Chưa đúng. Đáp án: …" (đỏ) kèm giải thích.
- Thi thử: 20 câu ngẫu nhiên từ mọi chương, chỉ chấm khi bấm "Nộp bài"; nếu còn câu bỏ trống thì cảnh báo, bấm lần nữa mới nộp; hiện điểm x/20 và đáp án từng câu; có nút "Đổi đề khác".
- Đầu trang hiện: số câu đã làm, số câu đúng, tỷ lệ đúng. Lưu tiến độ vào localStorage với khóa "{ten-trang}-progress-v1", bọc try/catch.
- Mọi nội dung lấy từ data.json phải được escape trước khi chèn vào HTML, trừ mảng "sum" (được phép chứa <b>, <i>).

## Giao diện
- Nền trắng ngà #fbfaf7, chữ xanh mực #1b2133, màu nhấn #2453c4, thẻ trắng viền mảnh bo 14px, công thức trong tóm tắt tô nền vàng như bút dạ quang. Có chế độ tối qua prefers-color-scheme.
- Một cột nội dung rộng tối đa 820px; điện thoại 390px không bị tràn ngang; nút và ô nhập cao tối thiểu 44px, chữ ô nhập 16px.
- Cuối mỗi chương ghi dòng nhỏ: "Tóm tắt và câu hỏi tự soạn theo các chủ điểm của giáo trình, không chép nguyên văn sách."

Trước khi trả kết quả, tự kiểm tra và sửa: mỗi câu trắc nghiệm chỉ một đáp án đúng, không có hai lựa chọn giống nhau; với câu "rw", mọi đáp án đều bắt đầu bằng đúng từ mở đầu "s"; không có câu hỏi trùng nhau giữa các chương.

Tài liệu đính kèm: {tên tài liệu}.
```
{% endraw %}
