# Bộ hướng dẫn kiểm định bài chuyên đề

> Dùng kèm `_claude/HUONG-DAN-CLAUDE.md`. File này không hiện trên website (thư mục bắt đầu bằng `_`).
> Thiết kế: brainstorm giữa Claude và Gemini, 21/12/2026. Khi quy trình kiểm định thay đổi, cập nhật file này và ghi vào "Nhật ký thay đổi" cuối file.

Cập nhật lần cuối: 26/12/2026 (kiểm định đầy đủ bài P-value)

---

## 0. Khi nào dùng

| Loại | Khi nào | Ai kích hoạt | Mục |
| --- | --- | --- | --- |
| **Phòng lỗi từ đầu** | Mỗi lần viết bài mới | Tự động: quy tắc nằm trong mẫu Prompt 1 (HUONG-DAN 5.3 bước 3) | 5 |
| **Kiểm tra nhẹ** | Ngay sau khi đăng mỗi bài mới | Tự động: HUONG-DAN 5.3 bước 11 | 2 |
| **Kiểm định đầy đủ** | Khi người dùng yêu cầu | Người dùng nhắn, ví dụ "kiểm định bài 3", "kiểm định lại bài 1", "kiểm định các bài chưa kiểm" | 3 |

- Kiểm định lại bao nhiêu lần cũng được. Mỗi lần là một **vòng mới** trong phiếu của bài (mục 8), không ghi đè vòng cũ.
- Không có lịch chạy tự động cho kiểm định đầy đủ, trừ khi người dùng yêu cầu đặt lịch.

## 1. Người đọc mục tiêu

- Người có nền **Hóa học và Marketing**, ít kiến thức toán, thông minh nhưng chưa quen thuật ngữ thống kê và học máy.
- Họ cần hiểu **vì sao** một kỹ thuật tồn tại và **khi nào** dùng nó, rồi mới cần công thức.
- Trang là công khai, nên ví dụ phải hữu ích cho người đọc phổ thông. Hình ảnh từ Hóa học và Marketing là gia vị, không phải điều kiện để hiểu.

## 2. Kiểm tra nhẹ (tự động sau mỗi bài mới)

Mục tiêu: bắt lỗi nặng với chi phí thấp. Làm sau bước kiểm tra kỹ thuật (HUONG-DAN mục 6).

1. **Script diễn đạt**, chạy trên trang thật hoặc trên markdown:
   - câu dài trên 30 từ (ngoài bảng, code, công thức): liệt kê;
   - đoạn văn trên 5 câu: liệt kê;
   - mục `##` mà công thức `$$...$$` đầu tiên đứng trước mọi câu văn giải thích: liệt kê;
   - thuật ngữ trong bảng thuật ngữ (mục 9) xuất hiện lần đầu mà không có phần giải nghĩa trong cùng câu hoặc câu kế: liệt kê, nếu bảng đã có.
2. **Tra nguồn 3–5 khẳng định quan trọng nhất** của bài (định nghĩa cốt lõi, điều kiện áp dụng, kết luận "điều cần thấy"), theo mục 4.
3. **Test phá thử cho mô phỏng**: chạy 2–3 kiểm thử ở mục 6 phù hợp với bài.
4. **Ghi phiếu** vòng "Kiểm tra nhẹ" (mục 8).
   - Lỗi P0 hoặc P1: báo người dùng, chưa sửa nội dung kiến thức.
   - Lỗi P2 hoặc P3 về diễn đạt hay trình bày: sửa luôn, kiểm tra lại theo HUONG-DAN mục 6.

## 3. Kiểm định đầy đủ (khi người dùng yêu cầu)

Hai điểm chấm **tách riêng, không lấy trung bình**: một bài đúng nhưng khó đọc vẫn phải sửa, và dễ đọc không được che lỗi kiến thức.

### 3.1. Quy trình

| Bước | Việc | Ai làm |
| --- | --- | --- |
| 0 | **Lập danh sách khẳng định**: định nghĩa, công thức, điều kiện áp dụng, quy tắc kinh nghiệm, các từ tuyệt đối ("luôn", "mọi", "chắc chắn") | Gemini (prompt K1), Claude rà lại |
| 1 | **Học thuật**: gắn nhãn Đúng / Cần thêm điều kiện / Sai / Chưa xác minh cho từng khẳng định; phân biệt kiến thức chuẩn với quy ước riêng của môn; soát code mẫu (API đúng, không rò rỉ ngầm) | Gemini đề xuất, **Claude xác minh** bằng nguồn (mục 4) |
| 2 | **Diễn đạt**: soát theo tiêu chí 3.3, đánh dấu đoạn khó, đề xuất câu viết lại | Gemini (prompt K2), Claude duyệt (không làm sai kiến thức) |
| 3 | **Mô phỏng và hình**: test phá thử (mục 6), soát trục, tỉ lệ, nhãn, chú thích | Claude |
| 4 | **Đối chiếu liên bài**: ký hiệu, cách gọi lớp dương tính, α và C, thuật ngữ Việt – Anh, khớp với bảng thuật ngữ | Claude |
| 5 | **Phiếu và sửa**: điền phiếu (mục 8), gửi người dùng duyệt; sau khi được duyệt thì sửa, rồi kiểm lại đúng các mục bị gắn cờ | Claude (bài viết lại do Gemini soạn) |

- Mở **cuộc trò chuyện mới** trong sổ Gemini của môn cho mỗi bài cần kiểm định.
- **Sổ Gemini không đọc được link trang** và trang Gemini chặn `fetch` ra ngoài (CSP). Cách đưa nội dung vào:
  1. Trong tab Gemini, thêm listener `message` chỉ nhận origin `https://lokidinh.github.io`, và một nút tạm mở `https://lokidinh.github.io/notes/` bằng `window.open` (bấm nút thật).
  2. Trong tab vừa mở: `fetch` file thô từ `raw.githubusercontent.com`, bỏ phần đầu bài và thẻ raw, rồi `window.opener.postMessage({...}, 'https://gemini.google.com')`. Đóng tab đó.
  3. Trong tab Gemini: focus ô nhập, `document.execCommand('insertText', false, <yêu cầu + nội dung>)`, bấm nút "Gửi tin nhắn".
- **Chỉ gửi những đoạn cần xét, dưới khoảng 6.000 ký tự mỗi lần.** Lần thử với toàn văn khoảng 19.000 ký tự bị mất: Gemini không lưu lượt đó.
- Claude tự làm phần tìm lỗi học thuật (đọc file markdown tải bằng `curl`, chạy lại code mẫu trong sandbox, tra nguồn). Gemini chủ yếu dùng để soạn câu viết lại ở bước sửa.
- Nếu đưa nội dung vào Gemini không ổn định (bài dài, sửa nhiều đoạn), Claude được viết lại trực tiếp: mỗi vòng thao tác trình duyệt trong một cuộc trò chuyện dài tốn nhiều token hơn việc tự viết. Ghi rõ trong phiếu ai soạn câu viết lại.
- Prompt K1 (một dòng): "Kiểm định học thuật bài <link>: liệt kê mọi khẳng định quan trọng thành bảng (vị trí, khẳng định, nhãn Đúng / Cần thêm điều kiện / Sai, lý do, sách hoặc tài liệu uy tín có nêu ý này); chú ý từ tuyệt đối, điều kiện bị giấu, quy ước của môn bị viết như định luật, code sai API hoặc rò rỉ; đối chiếu với bài giảng trong sổ."
- Prompt K2 (một dòng): "Kiểm định diễn đạt bài <link> cho người đọc nền Hóa học và Marketing, ít toán: liệt kê các đoạn vi phạm tiêu chí (công thức trước trực giác, thuật ngữ chưa giải nghĩa, công thức chưa đọc bằng lời, ví dụ trừu tượng, câu trên 30 từ, đoạn trên 5 câu) thành bảng (vị trí, vấn đề, câu viết lại đề xuất); câu viết lại giữ nguyên kiến thức và thuật ngữ Việt – Anh; mỗi hình ảnh so sánh phải kèm một câu nói rõ chỗ nó không còn đúng."

### 3.2. Tiêu chí học thuật

| Tiêu chí | Câu hỏi | Dấu hiệu lỗi thường gặp |
| --- | --- | --- |
| Chính xác khái niệm | Định nghĩa có khớp giáo trình hoặc tài liệu chính thức? | Đánh đồng khái niệm gần nhau (chuẩn hóa = biến thành phân phối chuẩn; tương quan = nhân quả; bias kinh tế lượng = bias dự báo) |
| Điều kiện, giả định | Đã nêu đủ giới hạn chưa? | Từ tuyệt đối sai bối cảnh; quên điều kiện $x > 0$ khi lấy log; quên giả định độc lập, cùng phân phối |
| Chuẩn chung hay quy ước môn | Có biến mẹo thực hành thành định luật? | Chia 80/20, k = 5 hoặc 10, ngưỡng 0,5 viết như quy tắc bắt buộc |
| Công thức, API, code | Dấu, chỉ số, tên hàm có đúng? | Thiếu bình phương bias; nhầm α (tăng = phạt mạnh) với C = 1/α (giảm = phạt mạnh); quên đổi dấu `neg_*` trong scoring; `fit` trước khi chia |
| Có nguồn uy tín | Khẳng định lớn có ít nhất một nguồn tầng 1 nêu tới? | Chỉ dựa trên blog, diễn lại slide theo trí nhớ |
| Nhất quán liên bài | Ký hiệu, quy ước có khớp các bài khác? | Ký hiệu mức phạt ngược chiều giữa hai bài; thuật ngữ Việt – Anh đổi liên tục |

### 3.3. Tiêu chí diễn đạt

| Tiêu chí | Câu hỏi | Dấu hiệu lỗi thường gặp |
| --- | --- | --- |
| Trực giác trước toán | Đã trả lời "vì sao cần" và có ví dụ trước công thức? | Mở mục bằng công thức kỳ vọng, phương sai |
| Giải nghĩa thuật ngữ, ký hiệu | Mỗi thuật ngữ và ký hiệu được giải nghĩa ngay lần đầu? | $E[\cdot]$, $\sigma^2$, $\hat{f}$, RSS, đa cộng tuyến, MLE xuất hiện không lời giải thích |
| Đọc công thức bằng lời | Công thức quan trọng có một câu tiếng Việt diễn nghĩa? | Đưa công thức rồi chuyển đoạn ngay |
| Ví dụ gần gũi | Ví dụ chạm đời thường, Hóa học hoặc Marketing? | Chỉ có `sin(x) + nhiễu`, xúc xắc trừu tượng, ví dụ ngân hàng đầy thuật ngữ (PD, LGD) không giải nghĩa |
| Nhịp văn | Quét tiêu đề và bảng có nắm được ý chính? | Câu trên 30 từ, đoạn trên 5 câu, code dài không chú thích tiếng Việt |
| Tính áp dụng | Đọc xong biết làm gì, tránh bẫy gì? | Kết bằng lý thuyết suông |

### 3.4. Thang điểm và mức ưu tiên

Thang 0–3, chấm riêng Học thuật và Diễn đạt:
- **3:** không lỗi trọng yếu.
- **2:** chỉ cần chỉnh nhỏ (P2–P3).
- **1:** có chỗ làm người đọc khựng lại hoặc dễ hiểu lệch (P1).
- **0:** điểm liệt (P0).

| Mức | Ý nghĩa | Ví dụ | Xử lý |
| --- | --- | --- | --- |
| **P0** | Sai kiến thức cốt lõi, mô phỏng dạy ngược bản chất | Cách "đúng" vẫn cho AUC cao trên dữ liệu nhiễu; nói Ridge/Lasso không cần chuẩn hóa; công thức sai dấu | Báo người dùng ngay, sửa sau khi được duyệt |
| **P1** | Đúng nhưng dễ hiểu lệch hoặc rất khó đọc | Công thức nặng trước trực giác; thuật ngữ chưa giải nghĩa; hình so sánh thiếu câu giới hạn; hình L1/L2 méo tỉ lệ; ký hiệu lệch bài khác | Ghi phiếu, sửa sau khi được duyệt |
| **P2** | Hiểu được nhưng chưa tốt | Đoạn dài; ví dụ hơi trừu tượng; code thiếu chú thích | Sửa luôn |
| **P3** | Trau chuốt | Chính tả, căn bảng, màu sắc | Sửa luôn |

## 4. Tra nguồn

- **Mục đích:** xác nhận ý đã được nêu trong nguồn uy tín. **Không** ghi trích dẫn lên trang (người dùng không yêu cầu). Ghi tên nguồn và chương hoặc mục vào phiếu.
- **Cách làm:** WebSearch hoặc WebFetch tới nguồn mở trước (bảng dưới). Tra theo cụm khẳng định, không tra từng câu. Nguồn tầng 2 chỉ dùng để học cách giải thích, không dùng làm bằng chứng duy nhất.
- **Không tìm thấy nguồn tầng 1:** gắn nhãn **Chưa xác minh** và báo người dùng. Không tự xóa.
- **Không chép nguyên văn** câu chữ của sách hay tài liệu vào bài, chỉ diễn giải.

| Tầng | Nguồn | Dùng cho | Truy cập |
| --- | --- | --- | --- |
| 1 | James, Witten, Hastie, Tibshirani (Taylor): *An Introduction to Statistical Learning* (ISLR, ISLP 2023) | Hầu hết chủ đề; viết cho người không chuyên toán | https://www.statlearning.com (PDF miễn phí) |
| 1 | Hastie, Tibshirani, Friedman: *The Elements of Statistical Learning* (ESL) | Phân rã lỗi, hình học L1/L2, "cách sai và đúng khi làm xác thực chéo" | PDF miễn phí trên trang của tác giả (Stanford) |
| 1 | Tài liệu chính thức scikit-learn (User Guide, đặc biệt "Common pitfalls", `preprocessing`, `model_selection`, `linear_model`) | API, rò rỉ dữ liệu, Pipeline, tham số | https://scikit-learn.org |
| 1 | Kotu & Deshpande: *Data Science: Concepts and Practice* (2nd ed.) | Khung môn học (giáo trình môn) | Trong sổ Gemini của môn |
| 1 | Kuhn & Johnson: *Applied Predictive Modeling*; *Feature Engineering and Selection* | Tiền xử lý, biến đổi, chọn biến, rò rỉ | *Feature Engineering…* đọc miễn phí trực tuyến |
| 1 | Géron: *Hands-On Machine Learning* | Learning curve, quá khớp, chuẩn hóa | Sách |
| 1 | Gelman, Hill, Vehtari: *Regression and Other Stories* | Diễn giải hệ số, odds, logistic | PDF miễn phí trên trang của tác giả |
| 1 | Hyndman & Athanasopoulos: *Forecasting: Principles and Practice* | Chia theo thời gian | https://otexts.com/fpp3 |
| 1 | EDA và trực quan: Tukey; Healy *Data Visualization*; Wilke *Fundamentals of Data Visualization* | EDA, biểu đồ | Healy, Wilke đọc miễn phí trực tuyến |
| 2 | Google Machine Learning Crash Course (có tiếng Việt), StatQuest, khóa Andrew Ng, Vũ Hữu Tiệp *Machine Learning cơ bản* | Cách giải thích trực giác | Trực tuyến |

## 5. Viết cho người đọc mục tiêu (dùng cả khi viết mới và khi sửa)

### 5.1. Quy tắc

1. **Giữ công thức, đổi thứ tự:** câu hỏi thực tế → ví dụ → đọc công thức bằng lời → công thức. Phần toán dài có thể gói trong ô `<details>` (viết nhiều dòng như HUONG-DAN mục 4).
2. **Giải nghĩa thuật ngữ ngay lần đầu**, ghi kèm tiếng Anh: "đa cộng tuyến (multicollinearity) là khi…". Dùng đúng cách gọi trong bảng thuật ngữ (mục 9).
3. **Mỗi hình ảnh so sánh kèm một câu giới hạn**, nói rõ chỗ hình ảnh không còn đúng, rồi kéo về thuật ngữ chuẩn.
4. **Đọc công thức theo ý nghĩa**, không đọc ký hiệu ("mức lệch của đường vẽ cộng tiền phạt cho hệ số lớn", không phải "RSS cộng alpha nhân tổng beta bình phương").
5. **Câu không quá 30 từ, đoạn không quá 5 câu.** Có bảng hoặc hộp ý chính cho người đọc lướt.
6. **Kết mỗi bài bằng việc cần làm và bẫy cần tránh.**
7. Mỗi mục tối đa 1–2 hình ảnh so sánh. Ưu tiên ví dụ đời thường; Hóa học hoặc Marketing khi thật sự khớp.

### 5.2. Gợi ý hình ảnh so sánh và giới hạn (từ buổi brainstorm)

| Chủ đề | Hình ảnh Hóa học | Hình ảnh Marketing | Đọc công thức bằng lời | Giới hạn phải nói rõ |
| --- | --- | --- | --- | --- |
| EDA | Kiểm tra độ tinh khiết mẫu, xem phổ trước khi đo | Soát dữ liệu CRM (bot, đơn hủy, khách sỉ) trước khi chốt ngân sách | Trung bình: "chia đều cho tất cả"; trung vị: "người đứng giữa hàng" | EDA để phát hiện và đặt giả thuyết, không thay kiểm định hay kết luận nhân quả |
| Chuẩn hóa, log | Đổi g sang mg; log giống thang pH nén nhiều bậc độ lớn | Đưa tuổi và chi tiêu về cùng thước; log nén doanh thu lệch phải | $z = (x - \mu)/\sigma$: "cách mức trung bình bao nhiêu bước lệch chuẩn" | Chuẩn hóa không biến phân phối lệch thành hình chuông; log chỉ dùng khi mọi giá trị dương |
| Bias–variance | Độ đúng (sai số hệ thống) ≈ bias; độ chụm (dao động khi đo lặp) ≈ variance; nhiễu nền máy ≈ $\sigma^2$ | Một thông điệp cho mọi khách ≈ thiếu khớp; may đo theo 10 khách cũ ≈ quá khớp | Lỗi dự báo = (lệch hệ thống)² + dao động khi đổi mẫu + nhiễu nền | Trong phòng thí nghiệm, máy tốt hơn giảm được cả hai; trong học máy với lượng dữ liệu cố định, giảm cái này thường làm tăng cái kia |
| Xác thực chéo | Chia lô mẫu thành k phần, lần lượt giữ một phần làm mẫu kiểm chứng mù | Chia khách thành 5 nhóm để không "ăn may" vì trúng mùa sale | Điểm CV = trung bình qua k đề thi thử ± mức dao động giữa các đề | Không thay chia theo thời gian hay theo nhóm đối tượng; `random_state` để tái lập, không để chọn kết quả đẹp |
| Rò rỉ, Pipeline | Nhiễm chéo giữa mẫu chuẩn và mẫu thử; Pipeline như quy trình SOP khép kín cho từng mẻ | Dùng cột "đã hoàn tiền" để đoán khách sắp rời bỏ | Pipeline: "mọi bước học số từ dữ liệu chỉ được nhìn phần đang ôn" | Pipeline chặn rò rỉ do tiền xử lý, không chặn biến hậu kiểm hay rò rỉ thời gian đã có sẵn trong bảng |
| OLS, Ridge, Lasso | Dựng đường chuẩn; đa cộng tuyến như hai vạch phổ chồng lấn; mức phạt như "lực hãm" | Facebook và Instagram chạy cùng nhịp khuyến mãi nên khó tách công | RSS + α∑β²: "mức lệch của đường vẽ + tiền phạt cho hệ số lớn" | Biến bị Lasso đưa về 0 chưa chắc vô nghĩa ngoài đời; phải chuẩn hóa trước khi phạt |
| Logistic | Sigmoid giống đường đáp ứng liều (phẳng, dốc, phẳng; chặn 0–100%) | Xác suất mua 0–100%, chọn ngưỡng gọi telesale theo ngân sách | Odds $p/(1-p)$: "khả năng xảy ra so với không xảy ra"; $e^{\beta}$: "odds nhân lên bao nhiêu lần" | Sigmoid chỉ là hàm ép thang đo; hệ số β không cộng thẳng vào xác suất |

Các chủ đề mới: Gemini đề xuất hình ảnh theo cùng mẫu (có cột giới hạn) ngay trong Prompt 1.

## 6. Test phá thử cho mô phỏng và hình

**Mô phỏng:**
- **Đối chiếu số:** so vài mốc tham số với giá trị lý thuyết hoặc với vài dòng Python (scikit-learn, numpy) chạy trong sandbox.
- **Null test:** dữ liệu toàn nhiễu thì cách làm đúng phải cho kết quả ngẫu nhiên (AUC ≈ 0,5; R² ≈ 0 trên tập kiểm tra).
- **Cực trị:**
  - Ridge/Lasso với α = 0 phải khớp OLS; α rất lớn thì hệ số tiến về 0;
  - logistic với τ → 0 thì bắt hết lớp dương;
  - kNN với k = 1 thì bám từng điểm;
  - phương sai 0 thì hiện "Không xác định", không sập.
- **Tái lập:** cùng seed thì cùng kết quả; không dùng `Math.random()` không có seed; đổi seed không làm treo giao diện.
- **Trải nghiệm học:** dòng nhận xét đổi đúng theo trạng thái; hộp "Điều cần thấy" không mâu thuẫn với bài.
- **Thang số liệu làm lộ rõ hiện tượng** (bài học từ bài chuẩn hóa).

**Hình:**
- Hình hình học (L1/L2, khoảng cách) phải có tỉ lệ trục 1:1.
- Đường bias–variance: tổng lỗi luôn nằm trên mức nhiễu nền.
- Histogram, boxplot: đúng vị trí trung bình và trung vị; ghi quy ước râu (1,5 × IQR).
- Trục có tên và đơn vị; không cắt trục tung để phóng đại chênh lệch.
- Chữ không đè nhau, không tràn khung.

## 7. Sửa bài sau kiểm định

- **P0, P1:** gửi phiếu cho người dùng duyệt trước, chỉ sửa sau khi được đồng ý.
- **P2, P3:** sửa luôn.
- Sửa **thẳng file bài có sẵn**, giữ cấu trúc (phần đầu, raw/endraw, iframe, ô câu hỏi nhiều dòng, MathJax).
- Câu viết lại do Gemini soạn (prompt K2). Claude chỉ duyệt và ghép.
- Sau khi sửa: chạy đủ HUONG-DAN mục 6, rồi kiểm lại đúng các mục bị gắn cờ để chắc phần viết lại không làm sai kiến thức.
- **Nhãn "bản nháp" giữ nguyên** cho tới khi người dùng đọc và đồng ý gỡ. Khi gỡ, đổi `ban_nhap: false` trong phần đầu bài.

## 8. Phiếu kiểm định

- Mỗi bài một file: `_claude/kiem-dinh/<MA>-<slug>.md` (không hiện trên website).
- Mỗi lần kiểm là một vòng mới, thêm vào **đầu** file, có ngày. Không xóa vòng cũ.

```markdown
## Vòng <n>: <Kiểm tra nhẹ | Kiểm định đầy đủ>, <ngày>
- Phiên bản bài: commit <sha ngắn>
- Điểm: Học thuật <0–3>/3, Diễn đạt <0–3>/3, Mô phỏng và hình: Đạt / Cần sửa / Không đạt
- Nguồn tầng 1 đã đối chiếu: <sách, chương hoặc mục; trang tài liệu>

| ID | Mức | Vị trí | Loại | Vấn đề | Hướng sửa | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | P1 | Mục ..., đoạn ... | Học thuật / Diễn đạt / Mô phỏng / Hình | ... | ... | Mở / Đã sửa (commit ...) / Người dùng giữ nguyên |

- Chưa xác minh: <các khẳng định chưa tìm được nguồn>
- Kết luận: Đạt / Sửa rồi kiểm lại / Cần người dùng quyết
```

## 9. Bảng thuật ngữ chung

- File `_claude/kiem-dinh/thuat-ngu-<MA>.md`. Mỗi dòng gồm: thuật ngữ tiếng Việt dùng trên trang | tiếng Anh | giải nghĩa một câu cho người đọc mục tiêu | ký hiệu (nếu có) | ghi chú (ví dụ "α trong Ridge/Lasso tăng = phạt mạnh; C trong LogisticRegression giảm = phạt mạnh").
- Lập lần đầu ở lượt kiểm định đầy đủ đầu tiên của môn, từ các bài đã đăng. Bổ sung khi có thuật ngữ mới.
- Mẫu Prompt 1 dặn Gemini dùng đúng bảng này (Claude dán các dòng liên quan vào prompt).

## 10. Tình trạng kiểm định

| Môn | Bài | Vòng gần nhất | Điểm HT / DĐ | Còn mở |
| --- | --- | --- | --- | --- |
| KHDL | 3. Bias–variance | Vòng 1, kiểm định đầy đủ và sửa, 21/12/2026 | 2 / 1 → 3 / 2 | Không (chờ người dùng đọc để gỡ nhãn nháp) |
| KHDL | 1. Khám phá dữ liệu (EDA) | Vòng 1, kiểm định đầy đủ và sửa, 21/12/2026 | 1 / 1 → 3 / 2 | Không (chờ người dùng đọc để gỡ nhãn nháp) |
| KHDL | 2. Chuẩn hóa dữ liệu và biến đổi log | Vòng 1, kiểm định đầy đủ và sửa, 21/12/2026 | 1 / 1 → 3 / 2 | Không (chờ người dùng đọc để gỡ nhãn nháp) |
| KHDL | 4–7 | Chưa kiểm | | |
| Kiến thức tự tìm hiểu | Bản đồ các nhóm mô hình | Vòng 2, bổ sung 4 hình và 2 mô phỏng, 24/12/2026 | 1 / 1 → 3 / 2 | Không |
| Kiến thức tự tìm hiểu | P-value | Vòng 2, kiểm định đầy đủ và sửa, 26/12/2026 | 1 / 1 → 3 / 2 | Không (chờ người dùng đọc để gỡ nhãn nháp) |

## Nhật ký thay đổi

- 21/12/2026: tạo file (brainstorm Claude và Gemini). Cách làm: phòng lỗi trong Prompt 1, kiểm tra nhẹ tự động sau mỗi bài, kiểm định đầy đủ khi người dùng yêu cầu; P0/P1 chờ duyệt, P2/P3 sửa luôn; giữ nhãn nháp tới khi người dùng đồng ý.
- 21/12/2026: chạy thử kiểm định đầy đủ bài 3. Ghi cách đưa nội dung vào Gemini (không đọc được link, chặn fetch, giới hạn khoảng 6.000 ký tự mỗi lần); Claude tự tìm lỗi học thuật, Gemini soạn câu viết lại.
- 21/12/2026: sửa xong bài 3 theo phiếu vòng 1; thêm quy tắc Claude được viết lại trực tiếp khi Gemini không ổn định.
- 21/12/2026: kiểm định đầy đủ bài 1 (EDA), lập bảng thuật ngữ `kiem-dinh/thuat-ngu-khdl.md` lần đầu (chọn "xác thực chéo"; bài 2, 5, 6 còn dùng "kiểm tra chéo", "kiểm định chéo").
- 21/12/2026: kiểm định đầy đủ bài 2 (chuẩn hóa), phiếu `kiem-dinh/khdl-chuan-hoa-du-lieu.md`. Chạy lõi tính toán của mô phỏng bằng node trong sandbox để đối chiếu số qua nhiều seed (trang thật chỉ dùng để kiểm console và chiều cao iframe). Cách này rẻ hơn bấm từng nút trên trình duyệt. Sửa xong theo phiếu (Claude viết lại trực tiếp); mô phỏng giữ hai cột tới 480px, iframe 720px.
- 24/12/2026: kiểm định đầy đủ bài "Bản đồ các nhóm mô hình", phiếu `kiem-dinh/kien-thuc-cac-nhom-mo-hinh.md`. Kiểm DOI hàng loạt bằng cách gọi OpenAlex từ trang thật trong trình duyệt (sandbox bị chặn). Trong link DOI, viết ngoặc thành `%28`, `%29`, không viết `\(`.
- 24/12/2026: sửa xong bài "Bản đồ các nhóm mô hình". Cách đưa nội dung dài vào Gemini gọn hơn `postMessage`: ghi yêu cầu và các đoạn gốc vào một tệp .txt, đính kèm vào cuộc trò chuyện Gemini bằng công cụ tải tệp của Chrome, dặn trả về một khối code có mã đoạn. Tệp khoảng 10.700 ký tự, 15 đoạn, chạy khoảng 6 phút.
- 24/12/2026: khi kiểm định đầy đủ, ghi cả việc **thiếu hình** ở những mục khó hình dung, không chỉ soát hình đã có. Mô phỏng thử được trong sandbox bằng Playwright với Chrome có sẵn (đo chiều cao, chữ đè, lỗi console).
- 26/12/2026: kiểm tra nhẹ bài P-value, phiếu `kiem-dinh/kien-thuc-p-value.md`. Bài học: xem mô phỏng bằng mắt trên trang thật vẫn cần, vì script không thấy cột trống mâu thuẫn với lời nhận xét.
- 26/12/2026: kiểm định đầy đủ bài P-value. Đính kèm tệp .txt khoảng 17.000 ký tự có mã đoạn, gộp K1 và K2 trong một yêu cầu: Gemini trả 24 ý trong khoảng 2 phút, đọc bằng `get_page_text`. Bài học: khi kiểm tra nhẹ, soát thêm hai điều là bài đã kể điều kiện áp dụng chưa và mọi ký hiệu trong công thức đã được giải nghĩa chưa.
