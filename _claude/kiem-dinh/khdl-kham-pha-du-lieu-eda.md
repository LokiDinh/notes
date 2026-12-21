# Phiếu kiểm định: KHDL chuyên đề 1 · Khám phá dữ liệu (EDA)

Bài: `_posts/2026-12-20-khdl-kham-pha-du-lieu-eda.md` · Trang: https://lokidinh.github.io/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/kham-pha-du-lieu-eda/

## Vòng 1: Kiểm định đầy đủ, 21/12/2026

- Phiên bản bài: blob `83f351b` trên `main` lúc kiểm định (mô phỏng và 5 hình SVG cùng thời điểm)
- Điểm ban đầu: **Học thuật 1/3**, **Diễn đạt 1/3**, Mô phỏng và hình: **Cần sửa** (không có lỗi P0)
- Nguồn tầng 1 và kiểm chứng đã đối chiếu:
  - Anscombe (1973), "Graphs in Statistical Analysis", *The American Statistician* 27(1); số liệu bộ tứ chạy lại trong sandbox (bản `anscombe.csv` của seaborn): trung bình x = 9, phương sai x = 11, trung bình y ≈ 7,50, phương sai y ≈ 4,12–4,13, r ≈ 0,816, đường hồi quy y = 3 + 0,5x, p-value kiểm định r ≈ 0,0022 ở cả bốn bộ; Bộ IV có 10/11 điểm cùng x = 8
  - Tài liệu matplotlib `boxplot` và seaborn `boxplot` (râu kéo tới điểm xa nhất còn nằm trong 1,5 × IQR tính từ mép hộp; điểm ngoài đó vẽ riêng là ngoại lai; quy ước Tukey)
  - scikit-learn User Guide, "Common pitfalls", mục rò rỉ khi tiền xử lý (imputer, scaler, chọn biến phải `fit` trên phần train; dùng `Pipeline`)
  - Iris (bản seaborn, 150 dòng) chạy lại: chiều dài cánh hoa trung bình 3,758, trung vị 4,35, yếu vị 1,4 và 1,5 (cùng 13 lần); setosa trung bình 1,462, lớn nhất 1,9; hai loài kia nhỏ nhất 3,0; r(chiều dài, chiều rộng cánh hoa) = 0,963; có 1 dòng trùng
  - Code mẫu chạy lại trong sandbox (pandas 3.0, seaborn 0.13.2): chạy được, không cảnh báo
- Người kiểm định: Claude (học thuật, mô phỏng, hình, liên bài, diễn đạt). Không dùng Gemini ở vòng này.

| ID | Mức | Vị trí | Loại | Vấn đề | Hướng sửa | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | P1 | Hình 3 (boxplot), cả hai khung | Hình | Hình dạy ngược quy tắc 1,5 × IQR. Khung trái: Q1 = 25, Q3 = 50 nên rào trên là 87,5, nhưng hai "điểm ngoại lai" nằm ở khoảng 74 và 80 (trong rào). Khung phải: điểm ngoại lai của Nhóm A ở khoảng 74, rào trên khoảng 79 | Vẽ lại tọa độ: khung trái thu hộp lại (IQR hẹp hơn) để hai điểm nằm ngoài rào và râu dừng trước rào; khung phải dời điểm Nhóm A lên trên 79. Ghi giá trị trục khớp hình | Đã sửa (2314ce4) |
| 2 | P1 | Mục "Đọc các biểu đồ chính", Boxplot, ý "Nhìn gì" | Học thuật | Nói boxplot cho "năm mốc (nhỏ nhất, Q1, trung vị, Q3, lớn nhất)" rồi lại nói ngoại lai nằm ngoài râu: mâu thuẫn, vì khi có ngoại lai thì đầu râu không phải giá trị nhỏ nhất, lớn nhất. Quy tắc IQR được nhắc ở bước 6 nhưng không giải thích ở đâu trong bài | Viết lại: hộp từ Q1 tới Q3; râu kéo tới điểm xa nhất còn nằm trong 1,5 × IQR tính từ mép hộp (mặc định của matplotlib, seaborn); điểm ngoài đó vẽ riêng. Thêm một câu đọc quy tắc bằng lời và một ví dụ số nhỏ | Đã sửa (d0a5893) |
| 3 | P1 | Mục "Thống kê mô tả…", ý "Tương quan không suy ra nhân quả" | Học thuật | "Không thể dùng lãi suất để dự báo ngược lại điểm tín dụng" sai về thống kê: tương quan đối xứng nên vẫn dự báo được. Vấn đề thật là chiều nhân quả (điểm tín dụng quyết định lãi suất) và thời điểm có dữ liệu (lãi suất chỉ có sau khi chấm điểm, dùng làm biến đầu vào là rò rỉ) | Viết lại câu theo hai ý: con số không cho biết chiều tác động; dùng lãi suất để đoán điểm tín dụng là đi ngược quy trình nghiệp vụ và gây rò rỉ | Đã sửa (d0a5893) |
| 4 | P1 | Cả bài | Diễn đạt | Nhiều thuật ngữ xuất hiện không giải nghĩa: trung vị, yếu vị, phương sai, độ lệch chuẩn, độ lệch (skewness), độ nhọn (kurtosis), tứ phân vị, IQR, đa cộng tuyến, PCA, `Pipeline`, p-value, biến tỷ lệ, điểm đòn bẩy (trong mô phỏng) | Thêm giải nghĩa một vế câu ngay lần đầu, kèm tiếng Anh, theo bảng `thuat-ngu-khdl.md`; có thể gom thành một bảng "Đọc nhanh các con số" ở mục Thống kê mô tả | Đã sửa (d0a5893) |
| 5 | P1 | Mở đầu (hình ảnh bác sĩ khám tổng quát); mục Thống kê mô tả (ví dụ nhiệt độ) | Diễn đạt | Hình ảnh so sánh thiếu câu giới hạn. Ví dụ chỉ có nhiệt độ theo °F (đơn vị lạ với người đọc Việt) và Iris; chưa có ví dụ đời thường hoặc Marketing như KIEM-DINH 5.2 gợi ý (soát dữ liệu CRM trước khi chốt ngân sách) | Thêm câu giới hạn ("EDA phát hiện và đặt giả thuyết, không thay kiểm định hay kết luận nhân quả"); đổi °F sang °C; thêm một ví dụ CRM ngắn (đơn hủy, tài khoản bot, khách sỉ làm lệch trung bình giá trị đơn) | Đã sửa (d0a5893) |
| 6 | P2 | Mục "Vì sao cần EDA", ý thứ hai | Học thuật | "Hồi quy tuyến tính hay kNN hoạt động kém ổn định khi lệch thang đo hoặc đa cộng tuyến" gộp hai chuyện: kNN nhạy thang đo; dự báo của OLS không đổi khi đổi thang đo (chỉ hệ số đổi theo), nhưng hệ số OLS bất ổn khi đa cộng tuyến; Ridge, Lasso mới nhạy thang đo | Tách câu: kNN (và Ridge, Lasso) nhạy thang đo; hồi quy tuyến tính có hệ số dao động mạnh khi đa cộng tuyến | Đã sửa (d0a5893) |
| 7 | P2 | Mục "Thống kê mô tả…", Bộ IV | Học thuật | "Toàn bộ các điểm tập trung trên một đường thẳng đứng" sai: 10/11 điểm có x = 8, điểm thứ 11 ở (19; 12,5) | "Mười trong mười một điểm có cùng x = 8…" | Đã sửa (d0a5893) |
| 8 | P2 | Hộp ý chính sau bộ tứ Anscombe | Học thuật | "p-value chỉ là gợi ý phụ" là nhận định chung chung, dễ hiểu thành coi nhẹ kiểm định | Thay bằng dữ kiện cụ thể: p-value kiểm định r ở cả bốn bộ đều ≈ 0,002, nên chính nó cũng không phân biệt được bốn hình dạng | Đã sửa (d0a5893) |
| 9 | P2 | Hình 2 (histogram) | Hình | Nhãn "Trung bình ≈ 21,5 tr" không khớp các cột đã vẽ (tính từ chiều cao cột ra ≈ 18,3; trung vị ≈ 16,1 khớp nhãn 16,5) | Dời vạch trung bình về ≈ 18,5 và sửa nhãn, hoặc nâng các cột đuôi để trung bình ≈ 21,5 | Đã sửa (78cc4fc) |
| 10 | P2 | Mô phỏng nhúng trong bài | Mô phỏng | Khung iframe cao 660 px nhưng khi iframe rộng dưới 720 px (ví dụ màn hình 1024 px, iframe rộng 567 px) mô phỏng xếp chồng và cao 932 px: người học phải cuộn bên trong khung | Trong mô phỏng: khi xếp chồng, bảng thống kê chia 2 cột, ẩn dòng mẹo, giới hạn bề rộng biểu đồ 440 px (đã thử: cao tối đa 784 px ở bề rộng 520–720 px; trên 720 px cao 571–617 px). Đặt iframe 800 px | Đã sửa (332765e, 70f9d5d) |
| 11 | P2 | Mục "Dữ liệu thiếu…", đoạn rò rỉ | Nhất quán liên bài | Dùng "kiểm tra chéo (cross-validation)"; bài 3, 4 dùng "xác thực chéo" | Đổi thành "xác thực chéo" | Đã sửa (d0a5893) |
| 12 | P2 | Cả bài: 33 câu trên 30 từ (dài nhất 83 từ, ở mục Tóm lại) | Diễn đạt | Câu dài nhiều vế | Tách câu | Đã sửa (d0a5893) |
| 13 | P2 | Mục "Tóm lại" | Diễn đạt | Kết bằng một câu 83 từ, chưa có danh sách việc cần làm và bẫy cần tránh (KIEM-DINH 5.1 quy tắc 6) | Đổi thành 3–4 gạch đầu dòng "Nên làm" và 3 gạch "Bẫy cần tránh" | Đã sửa (d0a5893) |
| 14 | P3 | Mục "Thống kê mô tả…" và câu hỏi 1 | Học thuật | Trung bình chiều dài cánh hoa Iris là 3,758 (bài ghi 3,759); yếu vị có hai giá trị 1,4 và 1,5 (cùng 13 lần), bài chỉ ghi 1,4 | Sửa số; ghi "yếu vị 1,4 và 1,5 cm" | Đã sửa (d0a5893) |
| 15 | P3 | Mục "Thống kê mô tả…" (ví dụ nhiệt độ) | Học thuật | "Thiếu độ phân tán thì trung bình trở nên vô nghĩa" nói quá | "…trung bình chưa đủ để mô tả dữ liệu" | Đã sửa (d0a5893) |
| 16 | P3 | Hình 5 (heatmap) | Hình | Ma trận 5 × 5 không hợp lệ (trị riêng nhỏ nhất −0,006, không thể là ma trận tương quan của dữ liệu thật) | Đổi ô "Số dư nợ – Số lần trễ hạn" từ 0,47 thành 0,40 (trị riêng nhỏ nhất 0,031), đổi màu ô tương ứng | Đã sửa (d6a9eff) |
| 17 | P3 | Mục "Dữ liệu thiếu…" | Học thuật | Chỉ nói xóa dòng làm "hụt mẫu"; thiếu ý quan trọng hơn: nếu việc thiếu không ngẫu nhiên thì xóa dòng làm lệch mẫu | Thêm một câu | Đã sửa (d0a5893) |
| 18 | P3 | Code mẫu | Học thuật | Code in ra "Số dòng trùng lặp: 1" nhưng bài không giải thích; dòng trùng không chắc là lỗi (hai bông hoa có thể đo trùng) | Thêm chú thích một dòng trong code | Đã sửa (d0a5893) |
| 19 | P3 | Mô phỏng, nhận xét Bộ I khi bỏ điểm | Mô phỏng | Ghi "chỉ thay đổi nhẹ" trong khi r tăng 0,82 → 0,89, độ dốc 0,50 → 0,59 | "Thay đổi vừa phải nhưng vẫn là một đường thẳng; khác hẳn Bộ III và IV" | Đã sửa (332765e) |

- Đã xác minh đúng (không cần sửa): số liệu bộ tứ Anscombe trong bài và mô phỏng; mô tả Bộ I, II, III; mô phỏng tính r, đường hồi quy, phương sai mẫu (chia n − 1), boxplot y theo 1,5 × IQR đúng; Bộ IV bỏ điểm đòn bẩy hiện "Không xác định", không sập; Bộ III bỏ ngoại lai cho r = 1,00 (thật là 0,999997); quy tắc "cánh hoa < 2,5 cm thì là setosa" (setosa lớn nhất 1,9, hai loài kia nhỏ nhất 3,0); r = 0,96 giữa chiều dài và chiều rộng cánh hoa; trung bình setosa 1,46; trung vị 4,35; histogram Iris hai đỉnh; boxplot che phân phối hai đỉnh; heatmap chỉ bắt quan hệ tuyến tính; parabol có thể cho r ≈ 0; mọi bước học tham số (trung vị để điền, trung bình và độ lệch chuẩn để chuẩn hóa, chọn biến) phải `fit` sau khi chia và đặt trong `Pipeline`; `np.std` mặc định `ddof=0`, pandas `.std()` mặc định `ddof=1`; thang đo Stevens (biến tỷ lệ, biến định danh); 4 hình còn lại không chữ đè, không tràn; mô phỏng không lỗi console.
- Số liệu riêng của môn (ví dụ tuổi 150 ở Buổi 2, điểm tín dụng 900 ở Buổi 1, các buổi liên quan rò rỉ, quy trình 9 bước Buổi 3, ví dụ nhiệt độ sa mạc): lấy từ bài giảng, giữ nguyên.
- Liên bài (ghi để xử lý khi kiểm định các bài kia): bài 2 dùng "kiểm tra chéo" 4 lần, bài 5 dùng "kiểm tra chéo" 11 lần, bài 6 dùng "kiểm định chéo" 4 lần, bài 3 còn sót 1 lần "kiểm định chéo"; bảng thuật ngữ chọn "xác thực chéo".
- Chưa xác minh: không có.
- Kết luận: **Sửa rồi kiểm lại.** Không có P0. Người dùng duyệt cả 5 mục P1 ngày 21/12/2026; P2/P3 sửa cùng đợt.

### Sửa và kiểm lại (21/12/2026)
- Commit: `d0a5893` (bài viết), `2314ce4` (Hình 3), `78cc4fc` (Hình 2), `d6a9eff` (Hình 5), `332765e` (mô phỏng), `70f9d5d` (iframe 840 px).
- Cách sửa:
  - Bài viết lại do Claude soạn trực tiếp (KIEM-DINH 3.1), giữ nguyên cấu trúc, 9 mục `##`, raw/endraw, 3 ô câu hỏi. Thêm bảng "Khía cạnh / Con số / Nghĩa là", ví dụ CRM, câu giới hạn cho hình ảnh bác sĩ, ví dụ số cho quy tắc 1,5 × IQR, mục "Nên làm" và "Bẫy cần tránh".
  - Hình 3: Q1 = 30, Q3 = 50, IQR = 20, rào trên 80, râu 12 và 72, ngoại lai 92 và 101, trục chia đều 0–100; Nhóm A: ngoại lai dời lên khoảng 84 (rào khoảng 79).
  - Hình 2: trung vị ≈ 16, trung bình ≈ 18,3 (tính từ chiều cao cột).
  - Hình 5: ô Số dư nợ – Số lần trễ hạn 0,47 → 0,40 (trị riêng nhỏ nhất 0,031).
  - Mô phỏng: khi xếp chồng (≤ 720 px) bảng chia 2 cột, ẩn dòng mẹo, biểu đồ rộng tối đa 440 px; nhận xét Bộ I nói rõ r 0,82 → 0,89; Bộ IV giải nghĩa điểm đòn bẩy.
- Kiểm lại trên trang thật (màn hình 1024 px):
  - build thành công; 9 mục `##`; 2 bảng; 3 ô `<details>`, không lồng nhau; 20 công thức MathJax, 0 lỗi, 0 ký tự `$` sót; không còn "kiểm tra chéo", "3,759"; 5 hình tải được, 3 hình mới đã lên.
  - mô phỏng không lỗi console; iframe rộng 567 px: nội dung cao 784 px, khi bật "Bỏ điểm bất thường" cao 823 px, khung 840 px; 8 trạng thái cho số liệu đúng.
- Câu trên 30 từ: 33 → 0 (ngoài các danh sách gạch đầu dòng bị script gộp).
- Điểm sau sửa (Claude tự chấm, chờ người dùng đọc): Học thuật 3/3, Diễn đạt 2/3. Mô phỏng và hình: Đạt.
- Nhãn "bản nháp": giữ, chờ người dùng đọc và đồng ý gỡ.
