# Bộ quy tắc Memo (hộp ghi nhớ trong bài, kiểu "Marketing Memo" của Kotler)

> Trạng thái: **đã triển khai phần chung ngày 25/12/2026** (mục 6), thử trên chuyên đề 3 KHDL. Thêm Memo cho trang khác: làm theo mục 7 khi người dùng yêu cầu ("thêm Memo cho chuyên đề N"), sau khi phần kiến thức của trang đã xong. Vẫn hỏi người dùng trước khi đẩy thay đổi lên website.
>
> Nguồn: thảo luận ngày 25/12/2026 giữa người dùng, Claude và Gemini (Neon, mức suy nghĩ Thấp). Người dùng chọn mẫu B "Bridge Memo", màu pastel.

## 1. Mục đích

- Mỗi trang môn hoặc chuyên đề có 1–3 hộp Memo. Mỗi Memo là một bài học mang đi áp dụng, không lặp lại định nghĩa trong bài.
- Có một trang tổng hợp toàn bộ Memo: lọc theo môn và theo loại, mỗi thẻ có link về bài gốc. Dùng để ôn nhanh trước kỳ thi hoặc khi viết đề án.
- Người đọc là người dùng (nền Hóa học và Marketing, ít toán), nên Memo dùng chính nền đó làm "mỏ neo" để hiểu thống kê.

## 2. Cấu trúc mẫu B (Bridge Memo)

| Phần | Trả lời câu hỏi | Độ dài |
|---|---|---|
| Tiêu đề: `<Tên môn> Memo · <một câu nêu nút thắt>` | Memo này gỡ rối điều gì? | 1 câu, nên có hình ảnh dễ nhớ ("lệch tâm và run tay") |
| **Bản chất.** | Thực ra nó là gì? | 1–2 câu đúng học thuật, rất ít công thức |
| **Góc nhìn Hóa học / Marketing.** (ô nền kem) | Nó giống cái gì mình đã biết? | 2–3 câu, một ví dụ phòng thí nghiệm hoặc chiến dịch |
| **Ứng xử thực chiến** | Khi làm bài thì làm gì khác đi? | 2–3 gạch đầu dòng dạng "gặp X → làm Y" |
| Chân hộp: `Loại: … · Thẻ: …` | Lọc vào nhóm nào ở trang tổng hợp? | 1 dòng |

- Độ dài: gọn thì 130–180 từ; **khi cần để đủ nghĩa và dễ hiểu thì được tới 250–300 từ** (người dùng quyết định 26/12/2026). Số câu ở bảng trên là gợi ý, có thể dài hơn khi viết ở mức này. Phần thêm dùng để giải nghĩa thuật ngữ, nối ví dụ với khái niệm, nói rõ "vì sao", không để thêm nút thắt mới.
- Với Memo loại Chẩn đoán, phần Ứng xử thực chiến có thể viết dạng bảng `Bạn thấy | Nghĩa là | Nên làm`.
- Ví dụ trong ô Góc nhìn phải kèm một câu nói rõ chỗ ví dụ không còn đúng nếu có nguy cơ hiểu sai (theo KIEM-DINH mục 5.1). Môn không có ví dụ Hóa/Marketing hợp lý thì dùng ví dụ đời thường, đổi nhãn thành "Góc nhìn đời thường".

## 3. Ba loại Memo, màu và biểu tượng

Chỉ dùng đúng 3 loại này trên toàn website. Nhãn loại chỉ ghi **biểu tượng + tên loại** (không ghi thêm tên màu).

| Loại (`loai`) | Dùng khi | Biểu tượng (Tabler / gợi ý thay thế) | Nền tiêu đề | Viền | Chữ tiêu đề | Chế độ tối (nền / viền / chữ) |
|---|---|---|---|---|---|---|
| `truc-giac` · Trực giác | Giải thích một khái niệm khó hiểu | bóng đèn (ti-bulb) | `#E3EFFB` | `#BFD8F2` | `#2B5A87` | `#1F3347` / `#36577A` / `#CFE3F7` |
| `chan-doan` · Chẩn đoán | Nhận ra lỗi và cách xử lý | ống nghe (ti-stethoscope) | `#E4F3E2` | `#BFE0BA` | `#336B2E` | `#22371F` / `#3E6438` / `#D3EDCF` |
| `bay` · Bẫy | Sửa một hiểu lầm phổ biến | tam giác cảnh báo (ti-alert-triangle) | `#FFE8D6` (cam pastel) | `#F7C9A3` | `#8A4A14` | `#4A2E1C` / `#7A4E2E` / `#FFD9BC` |

- Thân hộp nền `#FFFBF7` (tối: theo nền trang). Ô Góc nhìn nền kem `#FFF3EA` (tối: `#3A2A20`). Bo góc 12px, viền 1px.
- Site không nạp Tabler Icons; khi triển khai dùng SVG nội tuyến nhỏ hoặc biểu tượng có sẵn của theme (Font Awesome trong Minimal Mistakes: `fa-lightbulb`, `fa-stethoscope`, `fa-triangle-exclamation`).

## 4. Ba quy tắc để Memo không loãng

1. **Tối đa 300 từ (ưu tiên ngắn hơn nếu vẫn đủ nghĩa), mỗi Memo gỡ đúng một nút thắt.** Thấy cần dẫn công thức quá 2 dòng hoặc liệt kê 5–6 gạch đầu dòng thì đưa phần đó về bài chính.
2. **Phép thử "So what?"**: Memo phải trả lời được "hiểu điều này thì khi làm bài mình làm gì khác đi?". Đọc giống mục từ điển thì bỏ hoặc gộp vào bài.
3. **Khan hiếm có chủ đích:** chỉ 3 loại cho toàn site, mỗi chuyên đề 1–3 Memo. Ngoại lệ (người dùng duyệt 26/12/2026): bài tổng hợp dài gom nhiều chủ đề được nhiều hơn, khoảng một hộp cho mỗi mục lớn có nút thắt thật sự; không đặt hai hộp sát nhau, không để hai hộp dạy cùng một bài học.

## 5. Mẫu đã duyệt (dùng làm chuẩn khi soạn Memo mới)

```markdown
---
tieu_de: "R² cao chưa chắc là mô hình tốt"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kinh-te-luong/            # đường dẫn THẬT của bài, kiểm tra trước khi ghi
loai: bay
the: [R², hồi quy giả mạo, chọn mô hình]
thu_tu: 1
---
**Bản chất.** R² chỉ cho biết mô hình giải thích được bao nhiêu phần dao động của biến phụ thuộc *trong chính mẫu dữ liệu*. Nó không nói gì về quan hệ nhân quả, và luôn tăng (hoặc giữ nguyên) khi thêm biến, kể cả biến vô nghĩa.

**Góc nhìn Marketing.** Doanh số và số người theo dõi fanpage cùng tăng đều suốt 3 năm. Hồi quy doanh số theo số follower cho R² = 0,92, nhưng có thể cả hai chỉ cùng đi lên theo thời gian. Tăng follower bằng mua lượt theo dõi chưa chắc kéo được doanh số.

**Ứng xử thực chiến**
- So sánh mô hình có số biến khác nhau → dùng R² hiệu chỉnh, AIC hoặc BIC thay vì R².
- Dữ liệu chuỗi thời gian có xu hướng → kiểm tra tính dừng trước, tránh hồi quy giả mạo.
- Muốn biết mô hình dự báo tốt thật không → đo sai số trên dữ liệu ngoài mẫu.
```

Hai mẫu Gemini soạn và Claude đã kiểm tra học thuật (dùng lại khi làm chuyên đề tương ứng):
- KHDL, chuyên đề 3, loại Trực giác: "Bias–variance: đánh đổi giữa 'lệch tâm' và 'run tay'" (pipet hiệu chuẩn sai = bias; tay run khi đọc vạch = variance; train tệ/test tệ → thêm đặc trưng, giảm regularization; train tốt/test tụt → thêm dữ liệu, Ridge/Lasso, tỉa cây, Bagging/Random Forest).
- Kinh tế lượng, loại Chẩn đoán: "Đa cộng tuyến: không hỏng dự báo, nhưng 'mù' khi giải thích" (đa cộng tuyến không hoàn hảo không vi phạm Gauss–Markov, OLS vẫn BLUE, sai số chuẩn phình to; ví dụ giảm giá luôn đi kèm tăng ngân sách quảng cáo; VIF > 5 hoặc 10; đừng xóa biến theo phản xạ vì dễ gây chệch do bỏ sót biến; chỉ xử lý khi rơi vào biến quan tâm chính).
- Cuộc trò chuyện Gemini: "Thiết kế Memo học tập" (gemini.google.com/app/50295031bd1e65b5).

## 6. Kỹ thuật triển khai (đã làm 25/12/2026)

Nguyên tắc: **mỗi Memo chỉ viết ở một nơi** (một file trong collection), bài viết và trang tổng hợp đều đọc từ đó.

Đã có trên site (commit `cb775d8`):
- `_config.yml`: collection `memos` (`output: false`).
- `_data/memo.yml`: tên và biểu tượng Font Awesome của 3 loại (`fas fa-lightbulb`, `fas fa-stethoscope`, `fas fa-triangle-exclamation`), tên đầy đủ và tên ngắn của môn (`ngan` dùng trong tiêu đề "KHDL Memo · …"). **Thêm môn mới vào mục `mon` trước khi đăng Memo của môn đó.**
- `_includes/memo.html`: `{% include memo.html id="<tên file, bỏ .md>" %}` in đúng một Memo (cách đang dùng); không truyền `id` thì in mọi Memo có `trang == page.url`. Hộp có `id="memo-<tên file>"` để trang tổng hợp dẫn về.
- Trong file Memo, đoạn Góc nhìn kết thúc bằng dòng `{: .memo__goc-nhin}` (ngay dưới đoạn, không dòng trống) để có ô nền kem.
- Trong bài (thân bài nằm trong raw): chèn `{% endraw %}` + dòng trống + include + dòng trống + `{% raw %}` ngay trước tiêu đề `##` của mục kế tiếp.
- CSS cuối `assets/css/main.scss`; màu dùng biến CSS `--memo-…`. Site dùng skin `default`, **không có chế độ tối**; bộ màu tối chỉ bật khi thẻ `html` có `data-theme="dark"` (đã thử, chạy đúng).
- `memo.md` → `/memo/`: lọc theo môn, theo loại, "Xem toàn văn" (`<details>`), "Đọc trong bài ›". Menu chính có mục "Memo".
- Đẩy lên bằng `push_files` của kết nối GitHub (một commit nhiều file; file ≥ 2.000 ký tự truyền `sha256:<hex>:<đường dẫn>`, file nhỏ viết thẳng). Sau khi đẩy, trình duyệt có thể giữ `main.css` cũ: tải lại bỏ bộ nhớ tạm (Cmd/Ctrl + Shift + R) trước khi kết luận màu sai.

Thiết kế gốc (để tham khảo khi sửa):

1. `_config.yml`: thêm collection `memos` (`output: false`) và giữ `sidebar` mặc định không ảnh hưởng.
2. `_memos/<mon>-<slug>.md`: mỗi Memo một file, front matter như mục 5 (`tieu_de`, `mon`, `trang`, `loai`, `the`, `thu_tu`).
3. `_includes/memo.html`: lặp `site.memos` lọc `trang == page.url` (sắp theo `thu_tu`), in hộp theo màu của `loai`. Nội dung Memo qua `markdownify`. Trong bài đặt `{% include memo.html %}` (đặt NGOÀI khối `{% raw %}`) ở cuối mục liên quan; hoặc `{% include memo.html id="..." %}` để chèn đúng một Memo.
4. CSS trong `assets/css/main.scss`: lớp `.memo`, `.memo--truc-giac`, `.memo--chan-doan`, `.memo--bay`, `.memo__goc-nhin`, kèm biến cho chế độ tối nếu theme có.
5. Trang tổng hợp `memo.md` → `/memo/`: lưới thẻ (loại, môn, tiêu đề, link "Đọc trong bài"), nút lọc theo môn và loại bằng JavaScript nhỏ; mở thẻ xem toàn văn bằng `<details>` (viết nhiều dòng, xem mục 4 HUONG-DAN). **Thêm mục "Memo" vào menu chính** (`main` trong `_data/navigation.yml`), theo quyết định của người dùng ngày 25/12/2026.
6. MathJax: nếu Memo có công thức thì bài chứa nó phải có `mathjax: true`; trang `/memo/` cũng bật `mathjax: true`.

## 7. Quy trình thêm Memo cho một chuyên đề

1. Chỉ làm khi phần kiến thức của trang đó đã xong (người dùng sẽ báo).
2. Gemini (Neon, mức suy nghĩ Thấp, cuộc trò chuyện riêng) soạn 1–3 Memo theo mục 2–5, dán kèm đoạn bài liên quan và bảng thuật ngữ của môn nếu có. Yêu cầu trả về Markdown, không SVG.
3. Claude kiểm tra nhẹ theo `_claude/KIEM-DINH.md` (đúng học thuật, ≤ 300 từ, qua phép thử "So what?", ví dụ không sai bản chất), sửa đường dẫn `trang` cho đúng.
4. Đẩy file `_memos/…` và dòng include, chờ build, kiểm tra trên trang thật: hộp hiện đúng màu, công thức hiển thị, Memo có trên `/memo/`, link về bài đúng.
5. Ghi vào bảng tình trạng mục 8.

## 8. Bảng tình trạng

| Môn | Chuyên đề / trang | Số Memo | Ngày |
|---|---|---|---|
| Khoa học dữ liệu ứng dụng | Chuyên đề 3 · Bias–variance và quá khớp | 3 (Trực giác, Chẩn đoán, Bẫy) | 25/12/2026 |
| Kinh tế lượng (kiến thức tự tìm hiểu) | Bản đồ các nhóm mô hình (`ktl-ban-do-mo-hinh-*`) | 10 (5 Bẫy, 3 Chẩn đoán, 2 Trực giác) | 26/12/2026 |
| Kinh tế lượng (kiến thức tự tìm hiểu) | P-value (`ktl-p-value-*`) | 3 (Trực giác, Chẩn đoán, Bẫy) | 26/12/2026 |
