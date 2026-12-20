---
title: "Thư viện prompt Gemini"
permalink: /prompt-on-thi/
layout: single
search: false
sitemap: false
toc: true
toc_label: "Các mẫu prompt"
toc_sticky: true
---

Trang riêng, không có trên menu. Gom các prompt đã dùng để nhờ Gemini viết code cho sổ tay, giúp Claude đỡ tốn token. Bấm biểu tượng sao chép ở góc mỗi khung để copy, rồi thay các chỗ trong **[NGOẶC VUÔNG]**.

| Loại trang | Số lượt gửi Gemini | Ví dụ đã làm |
| --- | --- | --- |
| A. Trang ôn thi (trắc nghiệm, điền từ, thi thử) | 2 | Ngữ pháp nâng cao, Dịch thuật, Đọc Viết, Pháp văn 3 |
| B. Trang mô phỏng đồ án (web app nhiều file) | 6 | Mô phỏng HQT CSDL |
| C. Sơ đồ quy trình project | 2 | Quy trình project KHDL |
| D. Bài kiến thức dạng landing page (có thẻ, tìm kiếm được) | 4–5 | Bản đồ các nhóm mô hình; Tổng hợp kiến thức KHDL (thêm 1 lượt đề xuất khung bài trước) |

## Quy tắc chung

1. **Mỗi loại trang làm trong một cuộc trò chuyện Gemini riêng**, đính kèm tài liệu nguồn ngay lượt đầu. Gửi lần lượt từng lượt; khi Gemini ghi "CÒN TIẾP" thì nhắn "tiếp".
2. **Chia nhỏ:** mỗi lượt chỉ xuất 1–2 file. Đòi cả trang trong một lượt thì Gemini sẽ cắt giữa chừng.
3. **Đường dẫn tương đối** (`style.css`, `app.js`), không bắt đầu bằng `/`, vì trang nằm sâu trong `/notes/...`.
4. **Đặt tên thư mục** viết thường, không dấu, nối bằng gạch ngang: `/notes/[mục]/[môn]/[tên-trang]/`. Mục hiện có: `tieng-anh`, `thong-ke-kinh-te`, `marketing`.
5. **Đưa lên:** mở `https://github.com/LokiDinh/notes/upload/main/[đường-dẫn-thư-mục]`, kéo các file vào, bấm **Commit changes**, rồi nhắn Claude: "Đã đưa lên /notes/[đường-dẫn]/". Claude kiểm tra trang thật và gắn link vào menu, mục lục trái (`_data/navigation.yml`, nhóm `so-tay`).
6. **Hoặc nhờ Claude làm hết:** nói "mở Gemini, dùng mẫu [A/B/C/D] trong thư viện prompt". Claude sẽ gửi prompt và chuyển file thẳng từ Gemini sang GitHub.

### Khi gặp sự cố

| Sự cố | Cách xử lý |
| --- | --- |
| Gemini cắt file thành 2 phần (`engine_1.js`, `engine_2.js`) | Nối phần 1 rồi phần 2 thành một file đúng tên; không nạp riêng từng phần |
| Gemini viết lại cả file lớn và bị cắt | Yêu cầu file mới riêng, tự gắn vào giao diện (mẫu B, lượt 3a–3d) |
| Gemini trả lời "Tôi không thể giúp bạn việc đó" | Gửi lại yêu cầu ngắn hơn, diễn đạt khác |
| Tên file sai (`constraints..js`, `test.js`) | Đổi đúng tên mà `index.html` gọi |
| Khối markdown của Gemini bị vỡ thành nhiều khối nhỏ | Do đoạn code bên trong dùng ba dấu huyền. Dặn Gemini mở/đóng code bằng `~~~python … ~~~` rồi viết lại lượt đó |
| Gemini đứng ở "Đang kết nối với Gemini Notebook" quá 2–3 phút | Tải lại trang cuộc trò chuyện rồi gửi lại lượt đó |
| Trang hiện trắng sau khi đưa lên | Kiểm tra đường dẫn có bắt đầu bằng `/` không; bấm Cmd/Ctrl + Shift + R |

## A. Trang ôn thi

Chạy **trong cùng một cuộc trò chuyện** để Gemini nhớ bản tổng hợp. Đọc kỹ bản tổng hợp (nhất là phần *Điểm chưa rõ hoặc mâu thuẫn*) trước khi sang A2. Kết quả: `index.html` + `data.json`, đặt tại `/notes/[mục]/on-thi/[tên-trang]/`.

### A1. Tổng hợp kiến thức

{% raw %}
```text
Bạn là giảng viên kiêm người biên soạn tài liệu ôn thi. Tôi đính kèm tài liệu môn [TÊN MÔN]. Ở bước này bạn CHƯA soạn câu hỏi. Nhiệm vụ duy nhất là đọc kỹ TOÀN BỘ tài liệu và lập bản tổng hợp kiến thức để tôi duyệt.

## Cách làm
1. Đọc hết tài liệu, kể cả phần ví dụ, bài tập và đáp án (nếu có), để hiểu chủ điểm nào được nhấn mạnh và hay được kiểm tra.
2. Xác định cấu trúc chương/chủ đề theo đúng tài liệu.
3. Viết lại kiến thức bằng lời của bạn. KHÔNG chép nguyên văn câu chữ, ví dụ hay bài tập của tài liệu.
4. Chỉ dùng kiến thức có trong tài liệu. Nếu bạn bổ sung kiến thức ngoài để giải thích rõ hơn, đánh dấu [Bổ sung] ở đầu ý đó.
5. Ghi vị trí nguồn (trang hoặc mục) sau mỗi ý quan trọng, dạng (tr. 12) hoặc (mục 2.3), để tôi đối chiếu.

## Định dạng đầu ra (Markdown, tiếng Việt, giữ thuật ngữ gốc trong ngoặc)

### Tổng quan
- Môn học, số chương, mục tiêu chung của tài liệu (2–3 câu).

### Chương [n]: [Tên gốc] – [Tên tiếng Việt]
- Mục tiêu: sau chương này người học phải làm được gì (2–3 gạch đầu dòng).
- Khái niệm và thuật ngữ: mỗi thuật ngữ một dòng, định nghĩa ngắn gọn bằng lời của bạn.
- Quy tắc, công thức, cấu trúc: viết dạng công thức rõ ràng khi có thể.
- Dễ nhầm lẫn: các cặp khái niệm/cấu trúc hay bị nhầm và cách phân biệt.
- Bẫy thường gặp: lỗi người học hay mắc.
- Ví dụ tự đặt: 2–3 ví dụ do bạn tự viết minh họa ý chính.
- Dạng bài trong tài liệu: mô tả các dạng bài tập/kiểm tra xuất hiện, KHÔNG chép đề.
- Mức độ trọng tâm: Cao / Trung bình / Thấp, kèm một câu lý do.

(lặp lại cho mọi chương)

### Phần cuối
1. Bảng thuật ngữ: Thuật ngữ gốc | Nghĩa tiếng Việt | Chương.
2. Điểm chưa rõ hoặc mâu thuẫn: chỗ tài liệu thiếu, mơ hồ hoặc đáp án có vẻ sai, kèm vị trí.
3. Đề xuất phân bổ câu hỏi: tổng khoảng [SỐ] câu, chia theo chương dựa trên mức độ trọng tâm, và tỷ lệ 3 dạng câu (trắc nghiệm / điền từ / viết lại câu) phù hợp với từng chương.

Kết thúc bằng câu: "Bạn kiểm tra giúp phần tổng hợp. Cần sửa gì thì báo, xong tôi sẽ soạn bộ đề."
```
{% endraw %}

### A2. Tạo bộ đề

{% raw %}
```text
Bạn là lập trình viên front-end kiêm người soạn đề ôn thi. Hãy tạo một trang web tĩnh để ôn thi môn [TÊN MÔN] dựa trên bản tổng hợp kiến thức ở trên (đã được tôi duyệt và chỉnh sửa).

## Đầu ra
Đúng 2 file. Ghi tên file ngay trên mỗi khối code: "index.html" và "data.json". Không giải thích gì thêm.
1. index.html: toàn bộ HTML, CSS, JavaScript trong một file, không dùng framework, không build. Chỉ được tải thêm font Google Fonts "Be Vietnam Pro".
2. data.json: toàn bộ nội dung ôn thi.
3. Ngay trước thẻ </body> của index.html, thêm đúng dòng này (nút "Hỏi AI" dùng chung của sổ tay): <script src="/notes/assets/js/ask-ai.js" defer></script>
   Mỗi câu hỏi phải nằm trong một thẻ <article class="card"> riêng; khối tóm tắt là <details class="summary-box">.

Trang sẽ được đặt tại https://lokidinh.github.io/notes/[mục]/on-thi/[tên-trang]/. Link quay lại đặt ở đầu trang, trỏ tới /notes/[mục]/, chữ hiển thị "‹ [Tên mục] · Ghi chú học tập".

## Nội dung (quan trọng)
- Tóm tắt kiến thức và câu hỏi luyện tập phải do bạn TỰ SOẠN bằng lời của bạn. KHÔNG chép nguyên văn bài tập, ví dụ hay đáp án trong tài liệu, vì trang này công khai.
- Theo đúng cấu trúc chương và đề xuất phân bổ câu hỏi trong bản tổng hợp.
- Mỗi chương: 5–7 ý tóm tắt bằng tiếng Việt (công thức, quy tắc, bẫy hay gặp), và các câu luyện tập trộn 3 dạng: trắc nghiệm, điền từ, viết lại câu.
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
- Đầu trang hiện: số câu đã làm, số câu đúng, tỷ lệ đúng. Lưu tiến độ vào localStorage với khóa "[ten-trang]-progress-v1", bọc try/catch.
- Mọi nội dung lấy từ data.json phải được escape trước khi chèn vào HTML, trừ mảng "sum" (được phép chứa <b>, <i>).

## Giao diện
- Nền trắng ngà #fbfaf7, chữ xanh mực #1b2133, màu nhấn #2453c4, thẻ trắng viền mảnh bo 14px, công thức trong tóm tắt tô nền vàng như bút dạ quang. Có chế độ tối qua prefers-color-scheme.
- Một cột nội dung rộng tối đa 820px; điện thoại 390px không bị tràn ngang; nút và ô nhập cao tối thiểu 44px, chữ ô nhập 16px.
- Cuối mỗi chương ghi dòng nhỏ: "Tóm tắt và câu hỏi tự soạn theo các chủ điểm của giáo trình, không chép nguyên văn sách."

Trước khi trả kết quả, tự kiểm tra và sửa: mỗi câu trắc nghiệm chỉ một đáp án đúng, không có hai lựa chọn giống nhau; với câu "rw", mọi đáp án đều bắt đầu bằng đúng từ mở đầu "s"; không có câu hỏi trùng nhau giữa các chương.
```
{% endraw %}

## B. Trang mô phỏng đồ án (web app nhiều file)

Dùng khi cần một trang chạy được để thuyết trình (mô phỏng CSDL, quy trình, thuật toán…). Đính kèm toàn bộ file đồ án ở lượt B1. Kết quả: `index.html, style.css, data.js, engine.js, app.js`, đặt tại `/notes/[mục]/[môn]/mo-phong/`. Chỉ thêm `tests.js`… nếu `app.js` chưa có các tab đó.

### B1. Engine và dữ liệu

{% raw %}
```text
Nhóm mình muốn làm một trang GitHub Pages mô phỏng đồ án [TÊN ĐỒ ÁN] đính kèm để thuyết trình. Website tĩnh: chỉ HTML, CSS, JavaScript thuần, không server, không build, không thư viện ngoài; mở index.html là chạy.

"Engine" KHÔNG phải trình thông dịch: hãy viết lại bằng JavaScript đúng logic của [CÁC THÀNH PHẦN CẦN MÔ PHỎNG, ví dụ: các bảng, view, trigger, thủ tục]. Mỗi hàm mô phỏng kèm đoạn code gốc tương ứng (dạng chuỗi) để giao diện hiển thị, và ghi lại từng bước chạy (log) để giao diện trình bày.

Cài đủ [CÁC RÀNG BUỘC / QUY TẮC] theo tài liệu. Khi vi phạm: báo lỗi kèm mã quy tắc và hoàn tác toàn bộ thao tác.

Nạp sẵn dữ liệu mẫu từ [FILE DỮ LIỆU MẪU]. Viết hàm selfCheck() trả về [CÁC CON SỐ KIỂM CHỨNG], phải khớp: [GIÁ TRỊ ĐÚNG]. Nếu không khớp, rà lại logic cho đến khi khớp, không được gán cứng con số. Có hàm resetData() khôi phục dữ liệu mẫu.

Lượt này chỉ xuất 2 file, viết đầy đủ, không rút gọn, không ghi "tương tự như trên": data.js (dữ liệu mẫu) và engine.js (toàn bộ logic). Nếu quá dài thì dừng ở chỗ hợp lý, ghi "CÒN TIẾP", mình sẽ nhắn "tiếp".
```
{% endraw %}

### B2. Giao diện

{% raw %}
```text
Dựa trên data.js và engine.js ở trên, viết 3 file: index.html, style.css, app.js. Viết đầy đủ, không rút gọn.

Giao diện tiếng Việt, chữ to, tương phản tốt, gọn, dễ trình chiếu trên máy chiếu.
- Đầu trang: tên đồ án và dải "Kiểm chứng" gọi selfCheck(), hiện ✓ hoặc ✗ cho từng con số. Có nút "Khôi phục dữ liệu mẫu".
- Cột trái là [PHẦN NGƯỜI DÙNG THAO TÁC, ví dụ: các vai trò và biểu mẫu].
- Cột phải là [PHẦN HỆ THỐNG CHẠY NGẦM, ví dụ: các bước xử lý, câu lệnh tương ứng, kết quả thành công / hoàn tác] và các tab xem dữ liệu.
- Màn hình hẹp (điện thoại) thì hai cột xếp chồng lên nhau.

Trong index.html, ngay trước </body>, nạp theo thứ tự: data.js, engine.js, app.js.
Mọi đường dẫn tới file phải là đường dẫn tương đối (style.css, data.js, engine.js, app.js), không bắt đầu bằng dấu "/".
```
{% endraw %}

### B3a. Chuẩn bị thêm tab (không sửa app.js)

{% raw %}
```text
Mình sẽ làm các tab còn lại theo cách KHÔNG sửa app.js: mỗi tab là một file JS riêng, tự thêm nút tab và khung nội dung vào giao diện khi trang tải xong.

Hãy xem lại index.html và app.js bạn đã viết, rồi chỉ trả lời ngắn:
1. id/class của vùng chứa các nút tab và vùng chứa nội dung tab;
2. tên các hàm trong engine.js/app.js mà file mới có thể gọi để: chạy một thao tác và nhận log, hiển thị log, khôi phục dữ liệu mẫu.
Chưa viết code ở lượt này.
```
{% endraw %}

### B3b–B3d. Mỗi tab một file (gửi lần lượt, đổi tên file và nội dung tab)

{% raw %}
```text
Viết file mới [ten-tab].js (đầy đủ, không rút gọn), dùng đúng các id và hàm bạn vừa liệt kê, không sửa file cũ:
Tab "[TÊN TAB]": [MÔ TẢ CHỨC NĂNG, ví dụ: mỗi kịch bản test là một nút; bấm thì chạy, hiện kết quả mong đợi và thực tế cạnh nhau, khớp tô xanh, lệch tô đỏ; có nút "Chạy tất cả" và dòng "Đạt x/y"].
Nếu quá dài thì dừng ở chỗ hợp lý và ghi "CÒN TIẾP".
Ở file cuối cùng, ghi thêm đúng các dòng <script src="..."></script> cần thêm vào index.html, đặt sau app.js.
```
{% endraw %}

## C. Sơ đồ quy trình project

Sơ đồ luồng + sitemap các bước thực hiện một project (có bước song song, trạng thái, tiến độ). Đính kèm đề cương ở lượt C1. Kết quả: `index.html, style.css, data.js, app.js`. Sau này chỉ cần sửa `trangThai` trong `data.js`.

### C1. Nội dung (data.js)

{% raw %}
```text
Đính kèm là đề cương project môn [TÊN MÔN] của nhóm mình. Mình muốn làm một trang web tĩnh mô phỏng toàn bộ quy trình thực hiện project, trông như sơ đồ luồng kết hợp sitemap.

LƯỢT NÀY CHỈ VIẾT FILE data.js, khai báo: window.PROJECT_DATA = { title, subtitle, questions, phases, steps }.
(1) questions: các câu hỏi nghiên cứu (CH1, CH2…) đúng như trong tài liệu.
(2) phases: các giai đoạn theo thứ tự, mỗi giai đoạn có id, ten, moTa ngắn.
(3) steps: mỗi bước gồm id, phase, ten, tomTat (1 câu), tacVu (3–6 tác vụ chính), dauVao, dauRa, congCu, cauHoi (mảng mã CH), truoc (mảng id bước phải xong trước), songSongVoi (mảng id bước chạy đồng thời), trangThai ("xong" | "dang-lam" | "chua").
(4) Các bước làm đồng thời phải là các bước riêng, cùng phase, trỏ lẫn nhau qua songSongVoi.

YÊU CẦU CHÍNH XÁC: chỉ lấy từ tài liệu. Chỗ tài liệu không nói rõ thì ghi "(cần nhóm xác nhận)", không tự bịa số liệu hay kết quả. Viết đầy đủ trong một khối code. Nếu quá dài thì dừng ở chỗ hợp lý và ghi "CÒN TIẾP".
```
{% endraw %}

### C2. Giao diện

{% raw %}
```text
Dựa trên data.js ở trên, viết 3 file index.html, style.css, app.js (HTML/CSS/JavaScript thuần, không thư viện ngoài). Mọi nội dung lấy từ window.PROJECT_DATA, không chép cứng vào HTML.
(1) Đầu trang: tên project, mô tả, các câu hỏi nghiên cứu dạng thẻ (bấm một CH thì làm nổi các bước liên quan, bấm lại để bỏ), chú thích màu trạng thái và thanh tiến độ "x/y bước đã xong".
(2) Nút chuyển 2 chế độ xem. "Sơ đồ luồng": mỗi giai đoạn là một cột từ trái sang phải (cuộn ngang nếu thiếu chỗ); bước song song xếp chồng trong cùng cột, có nhãn "song song"; mũi tên SVG nối các bước theo truoc, vẽ lại khi đổi kích thước cửa sổ. "Sitemap": cây thụt lề Giai đoạn → Bước → Tác vụ, mở/đóng từng nhánh, có nút Mở tất cả / Đóng tất cả.
(3) Bấm một bước thì mở khung chi tiết: tóm tắt, tác vụ, đầu vào, đầu ra, công cụ, CH liên quan, các bước trước / sau / song song (bấm được để chuyển); chữ "(cần nhóm xác nhận)" tô vàng nhạt.
(4) Tiếng Việt, gọn, rõ khi trình chiếu. Màn hình dưới 760px thì sơ đồ chuyển thành danh sách dọc.
(5) Trước </body> nạp data.js rồi app.js. Mọi đường dẫn tương đối, không bắt đầu bằng "/".
Viết đầy đủ cả 3 file, mỗi file một khối code riêng.
```
{% endraw %}

## D. Bài kiến thức dạng landing page (tìm kiếm được bằng từ khóa)

Dùng cho bài kiến thức tự tìm hiểu. Bài là **bài viết Jekyll** trong `_posts/`, nên ô tìm kiếm và trang thẻ tìm thấy được (trang HTML riêng thì không). Đính kèm tài liệu nguồn (file Drive) ở lượt D1. Gemini chỉ viết phần thân; phần đầu (front matter) dùng mẫu D0.

### D0. Phần đầu bài (tự thêm, không gửi Gemini)

Lưu thành `_posts/[YYYY-MM-DD]-[ten-bai].md`. Thẻ (`tags`) nên có 15–40 từ khóa Việt và Anh, mỗi khái niệm một thẻ.

{% raw %}
```text
---
title: "[TIÊU ĐỀ BÀI]"
excerpt: "[1–2 CÂU TÓM TẮT, hiện trong danh sách bài và kết quả tìm kiếm]"
permalink: /[mục]/kien-thuc/[ten-bai]/
date: [YYYY-MM-DD]
categories: [[Tên mục, ví dụ: Thống kê kinh tế]]
tags: [kiến thức tự tìm hiểu, [từ khóa 1], [từ khóa 2], [từ khóa 3]]
toc: true
toc_label: "Nội dung"
toc_sticky: true
---

[DÁN PHẦN THÂN BÀI TỪ GEMINI VÀO ĐÂY, nối các lượt theo thứ tự]
```
{% endraw %}

Khi đưa lên, bọc phần thân bài giữa hai thẻ Liquid `raw` và `endraw` (đặt trong dấu ngoặc nhọn và dấu phần trăm) để ký hiệu trong bài không bị Jekyll hiểu nhầm; Claude sẽ tự thêm nếu bạn nhờ. Hình vẽ (sơ đồ, biểu đồ) trong tài liệu nguồn không đi theo khi xuất file: nhờ Claude vẽ lại thành SVG và đặt vào `assets/img/`.

### D1. Mở đầu, bản đồ tổng quan và phần nền

{% raw %}
```text
Đính kèm là tài liệu "[TÊN TÀI LIỆU]". Mình muốn biến nó thành một bài viết dạng landing page trên sổ tay học tập (Jekyll, theme Minimal Mistakes, Markdown kramdown GFM), dễ đọc cho người mới học nhưng giữ đủ nội dung cốt lõi. Bài sẽ viết trong [SỐ] lượt, mỗi lượt một khối code markdown riêng, KHÔNG có front matter (mình tự thêm).

YÊU CẦU CHUNG cho mọi lượt:
(1) Giọng văn: tiếng Việt tự nhiên, câu ngắn dưới 25 từ, đoạn tối đa 3 câu, giải thích thuật ngữ ngay lần đầu xuất hiện (kèm tên tiếng Anh trong ngoặc), mỗi ý trừu tượng có một ví dụ đời thường lấy từ tài liệu.
(2) Giữ đủ: [CÁC Ý CỐT LÕI PHẢI GIỮ, ví dụ: mọi nhóm mô hình, giả định, kiểm định và lý do, lỗi thường gặp, tài liệu gốc]. Rút gọn câu chữ còn khoảng 55–65% độ dài gốc, không bịa thêm số liệu, tác giả hay kết luận ngoài tài liệu.
(3) Định dạng: tiêu đề ## và ###; bảng markdown; danh sách; hộp nhấn mạnh của Minimal Mistakes bằng cách viết một đoạn rồi ngay dòng dưới ghi {: .notice--info} (.notice--success cho mẹo, .notice--warning cho lỗi thường gặp, .notice--primary cho ý chính); câu hỏi tự kiểm tra dùng thẻ <details><summary>Câu hỏi</summary> đáp án </details>. KHÔNG dùng LaTeX hay dấu $, viết công thức bằng ký tự Unicode (β̂, ŷ, ε, Σ, ≤) trong dòng code `...`; KHÔNG viết hai dấu ngoặc nhọn liền nhau hoặc ngoặc nhọn đi liền dấu phần trăm; không dùng script, ảnh hay link ngoài (trừ link DOI có sẵn trong tài liệu).
(4) Mỗi mục chính theo cùng khung: [KHUNG, ví dụ: "Dùng khi nào" trong hộp .notice--primary → nội dung chính → bảng "Kiểm định | Kiểm tra điều gì | Vì sao cần" → Lỗi thường gặp (hộp .notice--warning) → Đọc thêm → dòng cuối "**Từ khóa:** ..." gồm 5–10 từ khóa Việt và Anh].

LƯỢT 1 NÀY viết: đoạn mở đầu kiểu landing page (một câu thông điệp lớn trong hộp .notice--primary, "Bài này giúp bạn" 3–4 gạch đầu dòng, cách đọc bài), mục "## Bản đồ tổng quan" là một bảng tóm tắt [CÁC CỘT], rồi toàn bộ [PHẦN 1 CỦA TÀI LIỆU] kèm 2 câu hỏi tự kiểm tra. Chỉ xuất một khối code markdown, không giải thích thêm.
```
{% endraw %}

### D2–D3. Các phần chính (mỗi lượt khoảng 5 mục)

{% raw %}
```text
LƯỢT [N]: viết "## [TÊN PHẦN]" với các mục [x.1] đến [x.5] ([LIỆT KÊ TÊN CÁC MỤC]), mỗi mục là ### và đúng khung chung đã nêu, giữ đủ các [KIỂM ĐỊNH / KHÁI NIỆM] có trong tài liệu. Cuối mỗi mục thêm 1 câu hỏi tự kiểm tra. (Nếu là lượt tiếp nối cùng phần: "Không lặp lại tiêu đề ## của phần".) Giữ nguyên mọi yêu cầu chung ở lượt 1. Chỉ xuất một khối code markdown.
```
{% endraw %}

### D4. Phần cuối

Bản ngắn này ít bị Gemini từ chối hơn bản liệt kê dài.

{% raw %}
```text
Viết tiếp phần cuối của bài, dựa trên [CÁC PHẦN CUỐI] của tài liệu đính kèm, cùng giọng văn và định dạng như các lượt trước: "## [Bảng tra cứu tổng hợp]", "## [Những ngộ nhận thường gặp]", "## [Lộ trình đọc và tự kiểm tra]", "## Tóm lại" (5 ý cần nhớ, hộp .notice--success) và "## Tài liệu tham khảo". Chỉ xuất một khối code markdown.
```
{% endraw %}

