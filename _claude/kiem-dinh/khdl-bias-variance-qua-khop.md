# Phiếu kiểm định: KHDL chuyên đề 3 · Bias–variance và quá khớp

Bài: `_posts/2026-12-20-khdl-bias-variance-qua-khop.md` · Trang: https://lokidinh.github.io/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/

## Vòng 1: Kiểm định đầy đủ, 21/12/2026

- Phiên bản bài: blob `add5861` (commit trên `main` lúc kiểm định)
- Điểm: **Học thuật 2/3**, **Diễn đạt 1/3**, Mô phỏng và hình: **Cần sửa** (không có lỗi P0)
- Nguồn tầng 1 đã đối chiếu:
  - ISLR/ISLP mục 2.2.2 (phân rã lỗi bias² + phương sai + σ²; σ² là cận dưới; lỗi train giảm đơn điệu theo độ linh hoạt; lỗi test hình chữ U)
  - scikit-learn, tài liệu `r2_score` (R² có thể âm)
  - Kiểm chứng bằng chạy lại code mẫu trong sandbox (scikit-learn 1.9.1)
- Người kiểm định: Claude (học thuật, mô phỏng, hình, liên bài); Gemini sổ KHDL (đề xuất câu viết lại cho phần diễn đạt)

| ID | Mức | Vị trí | Loại | Vấn đề | Hướng sửa | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | P1 | Mục "Đoạn code mẫu", đoạn sau code | Học thuật | Lời mô tả kết quả không khớp khi chạy thật: đáy ở bậc 3 (RMSE validation 0,263, sát mức nhiễu 0,25), bậc 4–8 chỉ tăng rất chậm (0,268 → 0,278), không "vọt lên rõ rệt từ bậc 8". Lỗi train bậc 12 (0,248) còn cao hơn bậc 10 (0,241) | Đổi code: 40 điểm, nhiễu 0,3, thêm `StandardScaler` trước và sau `PolynomialFeatures`, bậc 1–10. Kết quả đã chạy: train giảm đều 0,435 → 0,188; validation thấp nhất ở bậc 3 (0,241), 0,326 ở bậc 6, 0,517 ở bậc 10. Viết lại lời mô tả theo số này | Mở |
| 2 | P1 | Cả bài (5 lần) | Nhất quán liên bài | Dùng "kiểm định chéo", "đường cong kiểm định", "lỗi kiểm định" trong khi bài 4 và đa số bài dùng "xác thực chéo". "Kiểm định" trong thống kê dễ hiểu nhầm là kiểm định giả thuyết | Đổi thành "xác thực chéo (cross-validation)", "đường cong validation (validation curve)", "lỗi validation" | Mở |
| 3 | P1 | Mục "Phân rã lỗi dự báo", đầu mục | Diễn đạt | Công thức kỳ vọng có điều kiện xuất hiện ngay sau một câu dẫn; "kỳ vọng" chưa được giải nghĩa; công thức phân rã chưa được đọc bằng lời | Viết lại đầu mục: câu hỏi thực tế → ví dụ độ đúng, độ chụm trong hóa phân tích (kèm câu giới hạn) → đọc bằng lời "lỗi trung bình = (lệch hệ thống)² + dao động khi đổi mẫu + nhiễu nền" → giải nghĩa kỳ vọng → công thức | Mở |
| 4 | P2 | Mục "Độ phức tạp…", ý "Đường lỗi huấn luyện" | Học thuật | "Luôn giảm đơn điệu" đúng như ISLR viết cho họ mô hình lồng nhau khớp bằng bình phương tối thiểu, nhưng không đúng tuyệt đối (ví dụ code cũ: bậc 12 > bậc 10 do lỗi số học; mô hình có điều chuẩn, cây ngẫu nhiên…) | Đổi thành "thường giảm dần; với họ mô hình lồng nhau như đa thức bậc tăng dần thì về lý thuyết không tăng" | Mở |
| 5 | P2 | Hình 2 (đường cong lỗi) | Hình | Đường lỗi validation không bằng tổng bias² + phương sai + nhiễu vẽ cùng hình (ở điểm tối ưu cao gần gấp đôi tổng), trái với công thức ngay phía trên | Vẽ lại để đường đỏ = tổng ba thành phần; giữ đáy U ở chỗ độ dốc bias² và phương sai bù nhau | Mở |
| 6 | P2 | Mục "Hồi quy Ridge, Lasso…" | Học thuật | Ridge "co nhỏ đồng đều các hệ số" chưa chính xác (Ridge co mọi hệ số về phía 0, mức co khác nhau, hiếm khi đúng bằng 0); thiếu nhắc phải chuẩn hóa biến trước khi phạt | Sửa câu Ridge; thêm một câu "chuẩn hóa biến trước khi phạt (đặt trong Pipeline)" | Mở |
| 7 | P2 | Mô phỏng, ô "Variance (200 mẫu)" | Mô phỏng | Phương sai nổ lên 9,8 (bậc 7), khoảng 1.000 (bậc 10), 7.800 (bậc 15) trong khi MSE validation hiển thị cạnh đó chỉ 0,2–1; người học cộng bias² + phương sai + σ² sẽ không khớp. Nguyên nhân: 20 điểm train, đa thức bậc cao vọt mạnh ở hai mép khoảng x | Tính phương sai trên vùng giữa (bỏ 5% hai mép) hoặc hiện thêm "MSE kỳ vọng = bias² + phương sai + σ²" tính trên cùng 200 mẫu; giới hạn bậc tối đa 12 | Mở |
| 8 | P2 | Cả bài: 34 câu trên 30 từ | Diễn đạt | Câu dài nhiều vế (dài nhất 53 từ) | Tách câu theo đề xuất của Gemini | Mở |
| 9 | P2 | Ghi chú "người học có nền tảng kinh tế lượng" | Diễn đạt | Viết cho người nền kinh tế lượng, chưa cho người đọc mục tiêu | Giữ ghi chú (người dùng học Thống kê kinh tế) nhưng thêm một câu đời thường trước | Mở |
| 10 | P3 | Mô phỏng, dòng nhận xét | Mô phỏng | Ngưỡng "Quá khớp (bậc ≥ 9)" cố định, trong khi đáy validation ở bậc 3–5 | Gắn nhãn theo vị trí so với bậc tốt nhất của mẫu hiện tại | Mở |
| 11 | P3 | Mục "Độ phức tạp…" | Học thuật | Có thể thêm chú thích ngắn: với mô hình rất lớn (mạng nơ-ron) có hiện tượng "double descent", ngoài phạm vi môn | Thêm một câu trong ô thu gọn (tùy chọn) | Mở |

- Đã xác minh đúng (không cần sửa): công thức phân rã và định nghĩa bias, phương sai; σ² là cận dưới của lỗi kỳ vọng; R² trên tập train của OLS có hệ số chặn ≥ 0, trên dữ liệu mới có thể âm; thêm dữ liệu ít giúp chữa thiếu khớp; Bagging/Random Forest giảm phương sai; không dò siêu tham số trên tập test; 7 biến bậc 3 tạo 119 cột (khi bỏ cột hằng); kNN k = n thoái hóa thành đoán theo tỉ lệ lớp; bảng nút vặn độ phức tạp.
- Số liệu riêng của môn (AUC kNN 0,608, vùng phẳng k = 200–500 ≈ 0,745; cây tự do 0,610): lấy từ bài giảng, không đối chiếu được với nguồn ngoài, giữ nguyên.
- Chưa xác minh: không có.
- Kết luận: **Sửa rồi kiểm lại.** Không có P0. Chờ người dùng duyệt các mục P1 (1, 2, 3); P2/P3 sửa cùng đợt.
