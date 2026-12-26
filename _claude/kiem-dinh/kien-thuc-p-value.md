# Phiếu kiểm định: P-value là gì, tính ra sao và đọc thế nào cho đúng

Bài: `_posts/2026-12-26-p-value.md` · Trang: https://lokidinh.github.io/notes/thong-ke-kinh-te/kien-thuc/p-value/

## Vòng 1: Kiểm tra nhẹ, 26/12/2026

- Phiên bản bài: commit `3815ce0` (bài), mô phỏng sửa thêm sau khi xem trang thật.
- Điểm: **Học thuật 3/3**, **Diễn đạt 2/3** (bài dài, nhiều thuật ngữ mới trong một lần đọc), Mô phỏng và hình: **Đạt**
- Người soạn: Gemini (Neon, Trung bình) soạn bài, mô phỏng, 4 hình; Claude tính sẵn các con số của ví dụ, kiểm tra và sửa.
- Nguồn đã đối chiếu (đọc qua kết quả tìm kiếm, chưa mở toàn văn):
  - Tuyên bố của ASA (2016), nguyên tắc 2 (P-value không phải xác suất giả thuyết đúng hay xác suất do may rủi) và 5 (không đo độ lớn hiệu ứng)
  - Cowles & Davis (1982): Fisher (1925) là nơi đầu tiên nêu chính thức mốc 0,05, ý tưởng có từ trước
  - Trafimow & Marks (2015), BASP; Nature 519 (2015): bài gửi có P-value vẫn được nhận, phải bỏ đi trước khi đăng
  - Amrhein, Greenland & McShane (2019), Nature: hơn 800 người ký, không kêu gọi cấm P-value
- Số liệu tính lại bằng Python: p = 0,0516 / 0,0417 / 0,218 / 0,0001 / 0,0187; khoảng tin cậy −0,02 đến 8,02; 45/125 = 36%; 1 − 0,95²⁰ = 0,642.
- Test phá thử mô phỏng (node, 4.000–15.000 lần mỗi mốc):
  - Chênh thật 0: tỷ lệ p < 0,05 từ 5,0% đến 5,7% với n = 50–2.000 (lý thuyết 5%)
  - Lực kiểm định, α = 0,05: n = 200, chênh 4 điểm 23,5% (lý thuyết 23,3); n = 500, chênh 4 điểm 49,7% (49,5); n = 500, chênh 6 điểm 80,6% (80,7)
  - Khoảng tin cậy 95% phủ giá trị thật 94,1–94,9%; 0 khách mua hiện "Không xác định"; cùng seed cho cùng kết quả; 0 lỗi console; không cuộn ngang ở 375–954px

| ID | Mức | Vị trí | Loại | Vấn đề | Hướng sửa | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | P2 | Ngưỡng 0,05 | Học thuật | Viết BASP "ngừng nhận" bài có P-value (lỗi từ yêu cầu Claude gửi Gemini) | Vẫn nhận bài, phải bỏ P-value trước khi đăng | Đã sửa trước khi đăng |
| 2 | P2 | Khoảng tin cậy | Học thuật | Dùng chung ký hiệu SE cho hai cách tính (gộp và không gộp) | Thêm đoạn giải thích | Đã sửa trước khi đăng |
| 3 | P2 | Hiểu lầm hay gặp | Diễn đạt | "Lực kiểm định" dùng trước khi giải nghĩa | Giải nghĩa ngay lần đầu | Đã sửa trước khi đăng |
| 4 | P2 | Hình 1 | Hình | 5 bước trong hình khác 5 bước trong bài | Đổi chữ trong hình theo bài | Đã sửa trước khi đăng |
| 5 | P2 | Mô phỏng, biểu đồ 1.000 lần | Mô phỏng | Có cột trống dù nhận xét nói "rải gần đều" (số khách mua là số nguyên) | Thêm câu giải thích dưới biểu đồ | Đã sửa |
| 6 | P3 | Hình 2, mô phỏng | Hình | Nét đứt cắt qua chữ; đường cong gấp khúc | Rút ngắn nét đứt, vẽ lại đường cong | Đã sửa trước khi đăng |
| 7 | P3 | Toàn bài | Diễn đạt | 5 câu trên 30 từ | Tách câu | Đã sửa trước khi đăng |

- Chưa xác minh: chưa mở bài gốc của The Conversation mà bài post tóm tắt.
- Kết luận: **Đạt**. Giữ nhãn bản nháp tới khi người dùng đọc và đồng ý gỡ.
