---
title: "Trợ lý làm bài: Claude + Gemini"
permalink: /tro-ly-lam-bai/
layout: single
toc: true
toc_label: "Trên trang này"
toc_sticky: true
---

{% raw %}
Trang này là **bộ quy tắc gốc** để Claude và Gemini cùng hỗ trợ mình làm bài tập trên lớp. Mỗi môn có một **nhánh quy tắc riêng**, do Claude sinh ra từ bộ gốc này.

Cách dùng: mở một cuộc trò chuyện mới với Claude (trong project Creator_Web hoặc bất kỳ đâu có kết nối GitHub), sao chép một lệnh ở mục 1 (làm bài tập) hoặc mục 9 (xây sổ tay), thay các chỗ trong **[NGOẶC VUÔNG]** rồi gửi. Bấm biểu tượng sao chép ở góc mỗi khung.

| Việc | Dùng lệnh |
| --- | --- |
| Lần đầu làm bài cho một môn | 1.1 Tạo nhánh môn |
| Làm một bài tập | 1.2 Làm bài |
| Sửa bản nháp, hỏi lại chỗ chưa hiểu | 1.3 Sửa và giải thích |
| Bộ quy tắc gốc cần đổi | 1.4 Cập nhật bộ gốc |
| Mở một môn mới trên sổ tay | 9.1 Bắt đầu môn mới |
| Viết chuyên đề kế tiếp của một môn | 9.2 Làm chuyên đề tiếp theo |
| Rà soát kỹ một bài đã đăng | 9.3 Kiểm định đầy đủ |
| Dựng khung Memo (chỉ một lần) | 9.4 Triển khai Memo lần đầu |
| Thêm Memo cho một trang | 9.5 Thêm Memo |

## 1. Lệnh để sao chép

### 1.1. Tạo nhánh cho một môn

```
Đọc bộ quy tắc làm bài tại https://lokidinh.github.io/notes/tro-ly-lam-bai/ (nguồn: file tro-ly-lam-bai.md trong repo LokiDinh/notes). Tạo nhánh quy tắc cho môn [TÊN MÔN], mã [MÃ MÔN, ví dụ ktqh]. Sổ Gemini của môn: [LINK SỔ GEMINI]. Yêu cầu của giảng viên về bài nộp: [ĐỊNH DẠNG, CÁCH TRÌNH BÀY, QUY ĐỊNH DÙNG AI nếu có]. Hỏi mình những gì còn thiếu, cho mình duyệt rồi mới lưu.
```

### 1.2. Làm một bài tập

```
Đọc bộ quy tắc làm bài tại https://lokidinh.github.io/notes/tro-ly-lam-bai/ và nhánh môn [MÃ MÔN] trong _claude/lam-bai/ của repo LokiDinh/notes. Làm bài tập: [DÁN ĐỀ hoặc ĐÍNH KÈM ẢNH/PDF ĐỀ]. Hạn nộp: [NGÀY]. Định dạng nộp: [Word / PDF / Slide / Colab / Excel]. Ghi chú thêm: [nếu có].
```

### 1.3. Sửa bản nháp và giải thích lại

```
Theo bộ quy tắc làm bài (https://lokidinh.github.io/notes/tro-ly-lam-bai/) và nhánh môn [MÃ MÔN]: mình đã sửa bản nháp [ĐÍNH KÈM FILE]. Hãy kiểm lại phần mình sửa, và giải thích lại [CHỖ CHƯA HIỂU] cho người nền Hóa học và Marketing.
```

### 1.4. Cập nhật bộ quy tắc gốc

```
Cập nhật bộ quy tắc làm bài (file tro-ly-lam-bai.md trong repo LokiDinh/notes): [THAY ĐỔI]. Cho mình xem phần sửa trước khi đẩy lên, sau đó kiểm tra trang thật.
```

## 2. Nguyên tắc chung

1. **Mức hỗ trợ: AI soạn nháp, mình sửa lại và chịu trách nhiệm.** Bản nháp kèm phần giải thích để mình hiểu, và danh sách những chỗ mình cần tự kiểm.
2. **Tuân thủ quy định của môn về dùng AI.** Quy định này ghi trong nhánh môn.
   - Môn cấm dùng AI để làm bài: chỉ giải thích kiến thức, gợi ý hướng, góp ý bản mình tự viết; không soạn bài nộp.
   - Môn yêu cầu khai báo: thêm câu khai báo ở cuối bài theo mẫu của môn.
3. **Không bịa:** không bịa số liệu, trích dẫn hay tài liệu tham khảo. Tài liệu tham khảo nào ghi vào bài cũng phải có thật và tra được. Chỗ nào không chắc thì ghi rõ để mình kiểm.
4. **Bám cách dạy của môn:** dùng ký hiệu, thuật ngữ, cách trình bày lời giải như bài giảng và các buổi học (lấy từ sổ Gemini của môn).
5. **Người đọc phần giải thích:** mình có nền Hóa học và Marketing, ít toán. Giải thích theo thứ tự: trực giác, rồi ví dụ, rồi đọc công thức bằng lời, rồi công thức. Mỗi hình ảnh so sánh kèm một câu nói rõ chỗ nó không còn đúng.
6. **Hỏi trước khi làm** những việc khó đảo ngược (gửi email, nộp bài, ghi đè file của mình). Sửa thẳng file mình đưa, không tạo bản sao (`-v2`, `-copy`).
7. **Tiết kiệm token:**
   - Gemini đọc tài liệu môn và soạn nháp;
   - Claude điều phối, tính lại, kiểm tra và dựng file nộp;
   - mỗi bài một cuộc trò chuyện; chờ một lượt dài rồi kiểm tra một lần, không chụp màn hình liên tục.

## 3. Phân vai Claude và Gemini

| Việc | Gemini (sổ của môn) | Claude |
| --- | --- | --- |
| Đọc tài liệu môn | Trích kiến thức, công thức, ví dụ mẫu liên quan đến đề | Không đọc trực tiếp được nguồn trong sổ; dựa vào phần Gemini trích |
| Lời giải nháp | Soạn theo cách giảng viên dạy | Đối chiếu logic, đề, rubric |
| Tính toán, code | Có thể đề xuất | **Chạy lại** bằng Python trong sandbox; số nào lệch thì Claude sửa |
| Tra nguồn ngoài | Có thể gợi ý | Tra web, xác nhận tài liệu có thật |
| Dựng file nộp | Không | Word, PDF, slide, notebook, Excel (mục 5) |
| Giải thích cho mình | Có thể soạn | Duyệt cho đúng kiến thức và đúng người đọc |

**Cách làm việc với Gemini** (rút ra từ các lần trước):
- Chọn chế độ Neon, mức Trung bình (nếu Neon quá tải thì ghi lại mô hình thật sự đã dùng).
- Mỗi bài mở một cuộc trò chuyện mới trong sổ của môn. Prompt gõ trên một dòng.
- Sổ Gemini **không đọc được link trang web** và chặn tải file từ ngoài. Muốn đưa văn bản dài vào thì chèn bằng JS (`execCommand('insertText')`). Mỗi lần **dưới khoảng 6.000 ký tự**: lần dán khoảng 19.000 ký tự từng bị mất.
- Yêu cầu Gemini trả kết quả trong khối code (markdown, python…) để lấy ra nguyên vẹn. Code Python lồng trong markdown dùng rào `~~~python`.
- Nếu Gemini kẹt hoặc từ chối: gửi lại bản ngắn gọn hơn. Nếu đưa nội dung vào Gemini quá chật vật, Claude được soạn trực tiếp và ghi rõ điều đó trong bản giao.

## 4. Quy trình làm một bài tập

1. **Đọc nhánh môn** `_claude/lam-bai/<MÃ MÔN>.md`. Chưa có nhánh thì làm mục 6 trước.
2. **Phân tích đề:** liệt kê từng câu hỏi, dữ kiện, yêu cầu định dạng, điểm số từng câu (nếu có). Đề mơ hồ hoặc thiếu dữ kiện thì hỏi mình một lần, gom tất cả câu hỏi lại.
3. **Gemini prompt G1** (một dòng, trong sổ môn): "Bài tập: [đề rút gọn]. Hãy (1) trích từ tài liệu trong sổ các khái niệm, công thức và ví dụ mẫu liên quan, ghi buổi; (2) soạn lời giải nháp từng câu đúng cách trình bày của môn; (3) nêu các bẫy hay gặp. Trả lời giải trong một khối code markdown, công thức LaTeX trong $...$."
4. **Claude kiểm lời giải:**
   - tính lại mọi con số bằng code;
   - soát logic từng bước, đúng đơn vị, đúng ký hiệu của môn;
   - đối chiếu với đề, xem có bỏ sót ý nào không;
   - tra nguồn cho khẳng định quan trọng nếu bài có phần lý luận.
5. **Dựng file nộp** theo định dạng ở mục 5.
6. **Kiểm tra file** (mục 7) trước khi giao.
7. **Giao cho mình:**
   - file nháp;
   - phần **"Giải thích để bạn nắm"**: ngắn gọn, theo nguyên tắc 2.5;
   - phần **"Chỗ bạn cần tự kiểm"**: số liệu lấy từ đâu, giả định đã đặt, chỗ có nhiều cách hiểu đề;
   - khai báo dùng AI nếu môn yêu cầu.
8. **Ghi nhật ký** vào nhánh môn: ngày, tên bài, định dạng, điều rút ra (lỗi hay gặp, yêu cầu mới của giảng viên). Bài sau đọc lại nhật ký này để không lặp lỗi.

## 5. Định dạng bài nộp

| Định dạng | Cách làm | Kiểm tra trước khi giao |
| --- | --- | --- |
| **Word** (.docx) | Dựng bằng kỹ năng docx của Claude. Có tiêu đề, họ tên, mã sinh viên, lớp nếu nhánh môn có. Công thức dạng phương trình của Word, bảng thật (không dán ảnh bảng). Cỡ chữ và lề theo yêu cầu của môn | Mở lại file, đếm câu trả lời đủ theo đề, công thức hiển thị đúng |
| **PDF** | Xuất từ bản Word đã kiểm. Chỉ làm PDF trực tiếp khi môn yêu cầu | Xem từng trang dạng ảnh: không vỡ chữ, không tràn lề |
| **Slide thuyết trình** | Mặc định dùng loại Slides của Claude (tải về được PowerPoint hoặc PDF). Nếu giảng viên cần file PowerPoint để chỉnh sâu thì dựng .pptx bằng kỹ năng pptx. Mỗi slide một ý, chữ ít, có ghi chú người nói | Xem từng slide: chữ không tràn, số liệu khớp phần bài viết |
| **Notebook Colab** (.ipynb) | Chạy được từ trên xuống. Ô markdown tiếng Việt giải thích từng bước. Dữ liệu đọc từ đường dẫn mà môn quy định. Cố định `random_state` | **Chạy toàn bộ notebook trong sandbox** không lỗi; kết quả in ra khớp phần trả lời |
| **Excel** (.xlsx) | Dựng bằng kỹ năng xlsx. **Dùng công thức thật**, không dán giá trị tính sẵn. Tách ô đầu vào, ô tính toán, ô kết quả, có màu và nhãn rõ | Tính lại toàn bộ công thức, không có lỗi `#REF!`, `#DIV/0!`; kết quả khớp phần tính bằng code |

Một bài cần nhiều định dạng (ví dụ notebook và slide) thì làm notebook trước, slide lấy số từ notebook.

## 6. Sinh nhánh quy tắc cho một môn

Khi nhận lệnh 1.1, Claude:

1. Đọc trang này, rồi hỏi mình những thông tin còn thiếu trong mẫu nhánh bên dưới. Hỏi gộp một lần.
2. Nếu có link sổ Gemini, nhờ Gemini tóm tắt: các chủ đề đã học theo buổi, ký hiệu và thuật ngữ riêng của môn, cách trình bày lời giải mẫu, các dạng bài tập hay gặp.
3. Soạn nhánh theo mẫu, **cho mình duyệt**, rồi lưu vào `_claude/lam-bai/<MÃ MÔN>.md` trong repo `LokiDinh/notes` (thư mục bắt đầu bằng `_`, không hiện trên website).
4. Thêm một dòng vào bảng "Các nhánh đã có" (mục 8) trên trang này, đẩy lên rồi kiểm tra trang thật.

**Mẫu nhánh môn:**

```markdown
# Nhánh làm bài: [TÊN MÔN] ([MÃ MÔN])

- Giảng viên, học kỳ: ...
- Sổ Gemini: [link]; tài liệu dùng: ...; tài liệu bỏ qua: ...
- Quy định dùng AI của môn: [cho phép soạn nháp / chỉ hướng dẫn / cấm] · Mẫu khai báo: ...
- Định dạng nộp mặc định: ... · Trình bày: cỡ chữ, lề, trang bìa, họ tên, MSSV, lớp ...
- Ký hiệu và thuật ngữ riêng của môn: ...
- Cách trình bày lời giải mẫu: (ví dụ: nêu công thức → thay số → kết luận có đơn vị; vẽ đồ thị cung cầu có nhãn trục)
- Dạng bài hay gặp và cách kiểm: ...
- Công cụ: (Python/thư viện, Excel, Stata, R…)
- Lưu ý riêng: ...

## Nhật ký bài đã làm
| Ngày | Bài | Định dạng | Rút ra |
| --- | --- | --- | --- |
```

## 7. Kiểm tra trước khi giao (bắt buộc)

- **Đủ và đúng đề:** từng câu trong đề có câu trả lời; không trả lời câu đề không hỏi.
- **Số liệu:** mọi con số được tính lại bằng code và khớp nhau giữa các phần (bài viết, bảng, slide, notebook).
- **Ký hiệu, thuật ngữ:** đúng như nhánh môn; nhất quán trong toàn bài.
- **Nguồn:** tài liệu tham khảo có thật; số liệu bên ngoài ghi nguồn.
- **File:** mở lại file đã tạo (xem ảnh trang hoặc slide; chạy notebook; tính lại Excel), không lỗi hiển thị.
- **Phần giải thích:** đúng kiến thức, đúng người đọc (nguyên tắc 2.5).
- **Báo rõ** những gì chưa kiểm được và lý do.

## 8. Các nhánh đã có

| Môn | Mã | Ngày tạo | Ghi chú |
| --- | --- | --- | --- |
| (chưa có) | | | |

## 9. Lệnh xây sổ tay

Các lệnh dưới đây dùng để xây và sửa website sổ tay, không phải để làm bài tập. Gửi trong một cuộc trò chuyện mới của project **Creator_Web**. Claude sẽ đọc `_claude/HUONG-DAN-CLAUDE.md` (cấu trúc website, quy trình) trước khi làm, và luôn kiểm tra trang thật sau khi đẩy lên.

### 9.1. Bắt đầu một môn mới

```
Bắt đầu môn [TÊN MÔN] trên sổ tay theo _claude/HUONG-DAN-CLAUDE.md mục 5.2 (repo LokiDinh/notes). Sổ Gemini của môn: [LINK SỔ GEMINI]. Đọc file hướng dẫn trước, đề xuất thông số môn (mục 5.1) và danh sách chuyên đề để mình duyệt rồi mới tạo trang.
```

### 9.2. Làm chuyên đề tiếp theo

```
Làm chuyên đề tiếp theo của môn [TÊN MÔN] theo _claude/HUONG-DAN-CLAUDE.md mục 5.3 (repo LokiDinh/notes). Gemini soạn bài, trang mô phỏng và hình; Claude kiểm tra nhẹ theo _claude/KIEM-DINH.md. Đẩy lên xong thì kiểm tra trang thật và báo mình kèm điểm kiểm định.
```

### 9.3. Kiểm định đầy đủ một bài

```
Kiểm định đầy đủ [TÊN BÀI, ví dụ: chuyên đề 4 KHDL] theo _claude/KIEM-DINH.md (repo LokiDinh/notes). Đọc HUONG-DAN-CLAUDE.md và KIEM-DINH.md trước. Gửi mình phiếu kiểm định; lỗi P2/P3 sửa luôn, lỗi P0/P1 chờ mình duyệt rồi mới sửa.
```

### 9.4. Triển khai Memo lần đầu (chỉ dùng một lần)

Lệnh này dựng khung chung cho Memo (thư mục `_memos`, khuôn hộp, màu pastel, trang tổng hợp `/memo/`, mục "Memo" trên menu chính) và thử trên một trang. Sau khi đã triển khai, chỉ dùng lệnh 9.5.

```
Triển khai Memo lần đầu theo _claude/MEMO.md, thử trên [TÊN TRANG, ví dụ: chuyên đề 3 KHDL (Bias–variance)]. Đọc _claude/HUONG-DAN-CLAUDE.md và _claude/MEMO.md trước. Dựng phần chung theo MEMO.md mục 6 (collection _memos, _includes/memo.html, CSS màu pastel, trang tổng hợp /memo/, mục "Memo" trên menu chính). Nhờ Gemini (Neon, mức suy nghĩ Thấp) soạn 1–3 Memo theo mẫu B, kiểm tra nhẹ theo KIEM-DINH. Gửi mình xem bản nháp Memo và danh sách file sẽ sửa, chờ mình đồng ý rồi mới đẩy lên. Đẩy xong thì kiểm tra trang thật (hộp Memo trong bài, trang /memo/, menu, chế độ tối, điện thoại).
```

### 9.5. Thêm Memo cho một trang

```
Thêm Memo cho [TÊN TRANG, ví dụ: chuyên đề 5 KHDL – Rò rỉ dữ liệu] theo _claude/MEMO.md mục 7 (repo LokiDinh/notes). Đọc HUONG-DAN-CLAUDE.md và MEMO.md trước. Gửi mình xem bản nháp Memo trước khi đẩy lên, đẩy xong thì kiểm tra trang thật.
```

## Nhật ký thay đổi

- 22/12/2026: tạo bộ quy tắc gốc từ kinh nghiệm xây sổ tay (`_claude/HUONG-DAN-CLAUDE.md`) và bộ kiểm định (`_claude/KIEM-DINH.md`).
- 25/12/2026: thêm mục 9 "Lệnh xây sổ tay" (bắt đầu môn mới, làm chuyên đề tiếp theo, kiểm định đầy đủ, triển khai Memo lần đầu, thêm Memo) và các dòng tương ứng trong bảng đầu trang.
{% endraw %}
