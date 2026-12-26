# Phiếu kiểm định: P-value là gì, tính ra sao và đọc thế nào cho đúng

Bài: `_posts/2026-12-26-p-value.md` · Trang: https://lokidinh.github.io/notes/thong-ke-kinh-te/kien-thuc/p-value/

## Vòng 2: Kiểm định đầy đủ, 26/12/2026

- Phiên bản bài: commit `3815ce0` (trước khi sửa), `fee4183` (sau khi sửa P2/P3), `8f24e22` (sau khi sửa P1)
- Điểm ban đầu: **Học thuật 1/3**, **Diễn đạt 1/3**, Mô phỏng và hình: **Đạt**. Không có P0.
- Điểm sau sửa: **Học thuật 3/3**, **Diễn đạt 2/3** (bài dài, nhiều thuật ngữ mới trong một lần đọc), Mô phỏng và hình: **Đạt**
- Vòng 1 chấm Học thuật 3/3 là quá cao: kiểm tra nhẹ không soát điều kiện áp dụng và cách hiểu khoảng tin cậy.
- Người kiểm định: Gemini (Neon, Trung bình) đọc độc lập toàn bài, nêu 24 ý; Claude đối chiếu nguồn, tính lại và thêm các ý 12, 13, 15, 18, 19. Câu viết lại: Gemini đề xuất, Claude rút gọn và chỉnh.
- Nguồn đã đối chiếu:
  - Greenland, Senn, Rothman và cộng sự (2016), European Journal of Epidemiology 31: 95% là tần suất của quy trình khi lặp lại, không phải xác suất của một khoảng cụ thể; P-value dựa trên cả chuỗi giả định (đọc qua bản tóm tắt tự động của toàn văn trên PMC)
  - Penn State STAT 200, mục 9.1; OpenIntro AHSS, mục 6.2: kiểm định z hai tỷ lệ cần hai mẫu độc lập và ít nhất 10 người mua, 10 người không mua ở mỗi nhóm
  - Amrhein và cộng sự (2019), Nature: không cấm P-value, phản đối cách dùng chia đôi
  - Spotify Confidence, "Peeking problem": 5 lần nhìn, báo động giả khoảng 14% (nguồn tầng 2; Claude mô phỏng lại 20.000 lần được 14,0%)
  - Bài gốc của Đại học Wollongong (2026): đã tìm thấy, thêm link vào hộp nháp
- Tính lại bằng scipy và Python: sai lầm loại I của kiểm định z (liệt kê đủ mọi trường hợp, tỷ lệ mua 10%) là 5,06% / 5,20% / 4,82% / 4,96% với n = 50 / 100 / 200 / 500, nên mô phỏng vẫn đáng tin ở n = 50. Kiểm định chính xác Fisher cho ví dụ: 70 khách p = 0,064; 71 khách p = 0,052.

### Lỗi P1, người dùng duyệt sửa ngày 26/12/2026

| ID | Mức | Vị trí | Loại | Vấn đề | Hướng sửa | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | P1 | Tính P-value qua 5 bước; Hai loại sai lầm | Học thuật | Bài nói "mọi giả định của mô hình" nhưng không kể giả định nào, nên người đọc không biết khi nào phép tính này dùng được. Mức α cũng chỉ được giữ khi các giả định này đúng | Thêm hộp cuối mục 5 bước: "**Khi nào phép tính này dùng được:** khách được chia ngẫu nhiên vào hai nhóm; khách này mua không ảnh hưởng khách kia; mỗi nhóm có ít nhất khoảng 10 người mua và 10 người không mua; chỉ kiểm định một lần, theo kế hoạch đã chốt. Nếu quá ít người mua, dùng kiểm định chính xác Fisher." | Đã sửa (8f24e22) |
| 2 | P1 | Đọc P-value cùng ... khoảng tin cậy | Học thuật | "Vùng giá trị hợp lý" không nói 95% là gì. Người đọc dễ hiểu thành "95% khả năng giá trị thật nằm trong khoảng này", đúng kiểu đảo chiều mà bài đang cảnh báo | Thêm: "Con số 95% nói về cách làm, không nói về riêng khoảng này. Nếu lặp lại thử nghiệm rất nhiều lần và lần nào cũng tính khoảng như vậy, khoảng 95% số khoảng sẽ chứa chênh lệch thật." | Đã sửa (8f24e22) |
| 3 | P1 | Bước 1, 3, 4, 5 | Diễn đạt | Ký hiệu và thuật ngữ chưa giải nghĩa: p̂ (dấu mũ), n_A, n_B, Z, "phần bù", "tổng nghịch đảo", "chỉ số chuẩn hóa", "phân phối chuẩn", "hai phía", dấu gạch đứng | Giải nghĩa từng ký hiệu ngay chỗ dùng. Bước 3 đọc theo ý nghĩa: "mẫu càng lớn thì sai số chuẩn càng nhỏ". Bước 4 ví với tỷ số tín hiệu trên nhiễu, kèm câu giới hạn | Đã sửa (8f24e22) |
| 4 | P1 | P-value trả lời câu hỏi nào, công thức thứ hai | Học thuật | Viết P(dữ liệu \| H₀), lệch với định nghĩa ngay trên đó (dữ liệu cực đoan **ít nhất** như quan sát). Cũng chưa nói xác suất H₀ đúng cần thêm thông tin ban đầu mới tính được | Vế trái viết đủ "dữ liệu cực đoan ít nhất như quan sát". Thêm: "Muốn tính vế phải, bạn cần biết trước H₀ có khả năng đúng đến đâu (cách tiếp cận Bayes). Ví dụ 1.000 ý tưởng ở phần sau cho thấy điều đó." | Đã sửa (8f24e22) |

### Lỗi P2, P3, đã sửa (commit `fee4183`, `02b3326`, `02641fa`)

| ID | Mức | Vị trí | Loại | Vấn đề | Hướng sửa | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | P2 | Câu tự kiểm tra 1 | Học thuật | Viết 0,03 "không phải xác suất H₀ sai", trong khi hiểu lầm cần gỡ là "xác suất H₀ đúng" | Viết lại cả hai vế | Đã sửa |
| 6 | P2 | Bước 3–5, Hình 1 | Học thuật | Lệch do làm tròn: 0,04/0,0206 ra 1,94, không phải 1,95 | Dùng 0,02055 và 1,946 | Đã sửa |
| 7 | P2 | Bước 2 | Học thuật | "Thuộc cùng một nhóm mua hàng" | "Có cùng một xác suất mua" | Đã sửa |
| 8 | P2 | Ví dụ 1.000 ý tưởng | Học thuật | 80 và 45 là số trung bình; 36% phụ thuộc ba giả sử, bài chỉ nêu một | Thêm "trung bình", nêu đủ ba | Đã sửa |
| 9 | P2 | Hai loại sai lầm | Học thuật | Lực kiểm định viết như một con số cố định | Nói rõ phụ thuộc độ lớn khác biệt và cỡ mẫu | Đã sửa |
| 10 | P2 | Thử nhiều lần | Học thuật | "Rất có thể ... vài kết quả" (trung bình chỉ 1; từ 2 trở lên là 26%); 64% cần các phép thử độc lập | Viết lại, thêm trường hợp các chỉ số liên quan | Đã sửa |
| 11 | P2 | Thử nhiều lần | Học thuật | Lẫn việc thử nhiều lần với p-hacking | Tách hai khái niệm | Đã sửa |
| 12 | P2 | Ví dụ 1.000.000 khách, câu tự kiểm tra 3 | Học thuật | So điểm phần trăm với chi phí; bỏ qua việc 0,1 điểm là khoảng 1.000 người mua | Đổi ra số người mua, so lợi nhuận với chi phí | Đã sửa |
| 13 | P2 | Bẫy cần tránh, p-hacking | Học thuật | "Không dừng sớm" thiếu ngoại lệ; chưa cho thấy mức tác hại | Thêm kiểm định tuần tự và con số 14% | Đã sửa |
| 14 | P2 | Bonferroni, Holm | Diễn đạt | Nêu tên, không nói cách làm | Thêm ví dụ 0,05/20 = 0,0025 | Đã sửa |
| 15 | P2 | Khoảng tin cậy | Học thuật | Không nối khoảng tin cậy với P-value | Thêm: 0 nằm trong khoảng, khớp với p lớn hơn 0,05 | Đã sửa |
| 16 | P2 | Khoảng tin cậy; P-value trộn ba yếu tố | Diễn đạt | 1,96 không rõ từ đâu; "độ phân tán" chưa giải nghĩa; thiếu yếu tố may rủi khi chọn mẫu | Giải nghĩa ngay tại chỗ | Đã sửa |
| 17 | P2 | Mẫu trắng; phần Nature; dẫn vào mô phỏng | Diễn đạt | Câu tối nghĩa hoặc trừu tượng ("thay đổi liên tục theo mẫu chọn", "phân loại nhị phân") | Viết lại | Đã sửa |
| 18 | P2 | Mở mục 5 bước | Học thuật | "Tách biệt tín hiệu thật khỏi nhiễu": P-value không làm được việc này | "So chênh lệch với mức nhiễu" | Đã sửa |
| 19 | P3 | Mô phỏng | Diễn đạt | Viết tắt "KTC" | Viết đủ "Khoảng tin cậy" | Đã sửa |

### Đối chiếu liên bài

- Khớp với bài bản đồ các nhóm mô hình và Memo "Kiểm định chẩn đoán" về cách đọc p ≥ 0,05 và ký hiệu H₀.
- Bài Ứng dụng tổng hợp KHDL (mục EDA) còn câu P-value "chỉ là gợi ý phụ", đã được sửa ở chuyên đề EDA vì dễ khiến người đọc coi nhẹ kiểm định. Ngoài phạm vi bài này, chờ người dùng quyết.
- Lập bảng thuật ngữ `kiem-dinh/thuat-ngu-kien-thuc.md`.

- Chưa xác minh: chưa đọc toàn văn Cowles & Davis (1982) và Amrhein và cộng sự (2019).
- Kết luận: **Đạt** sau khi sửa. Đã kiểm lại 4 mục P1 trên trang thật. Giữ nhãn bản nháp tới khi người dùng đồng ý gỡ.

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
