# Phiếu kiểm định: Bản đồ các nhóm mô hình trong Kinh tế và Thống kê kinh tế

Bài: `_posts/2026-12-20-cac-nhom-mo-hinh.md` · Trang: https://lokidinh.github.io/notes/thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/

## Vòng 2: Bổ sung hình và mô phỏng, 24/12/2026

- Lý do: vòng 1 bỏ sót việc bài chỉ có một hình; người dùng hỏi và duyệt phương án 4 hình, 2 mô phỏng.
- Hình (Claude vẽ bằng Python, dữ liệu mô phỏng có seed, `assets/img/nhom-mo-hinh/`): `noi-sinh` (2.1), `pooled-fe` (2.3), `hoi-quy-gia-mao` (2.4), `did` (2.5).
- Mô phỏng (`thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/mo-phong/`):
  - `noi-sinh`: Gemini soạn; Claude sửa vạch trục làm tròn sai, chữ đè tiêu đề, nhãn "Tuần thường", nhận xét khi mẫu nhỏ.
  - `hoi-quy-gia-mao`: Claude viết. Gemini từ chối lần đầu (có thể do chữ "giả mạo"), lần hai kẹt ở 13.171 ký tự và cuộc trò chuyện không được lưu.
- Test phá thử (node, numpy, Chrome không giao diện):
  - Nội sinh, 2.000 lần, n = 100: ước lượng bỏ sót 1,998 / 2,605 / 2,932 / 3,009 với g = 0 / 1 / 2 / 3, lý thuyết 2 + 6g/(g² + 9) = 2,000 / 2,600 / 2,923 / 3,000. Có kiểm soát: 2,009; khoảng tin cậy 95% phủ giá trị thật 94,8%.
  - Hồi quy giả mạo, 20.000 lần: báo động giả 67,7% / 76,5% / 83,3% / 89,5% với T = 50 / 100 / 200 / 500 (numpy 67,3 / 76,2 / 82,8 / 89,4); sau sai phân 4,9–5,7%.
  - 0 lỗi console, 0 chữ đè hoặc tràn, không cuộn ngang ở bề rộng 375–1.100px.
- Thêm link sang chuyên đề KHDL về logistic, bias–variance, xác thực chéo, rò rỉ dữ liệu, OLS/Ridge/Lasso thay vì làm lại mô phỏng.
- Kết luận: **Đạt**.

## Vòng 1: Kiểm định đầy đủ, 24/12/2026

- Phiên bản bài: commit `f3ad699` (trước khi sửa), `f6e3fa3` (sau khi sửa P2). Chưa có phiếu nào trước đó cho bài này.
- Điểm ban đầu: **Học thuật 1/3**, **Diễn đạt 1/3**, Hình: **Cần sửa** (bài không có mô phỏng). Không có lỗi P0.
- Điểm sau sửa: **Học thuật 3/3**, **Diễn đạt 2/3** (bài dài, mật độ thuật ngữ cao), Hình: **Đạt**
- Nguồn đã đối chiếu:
  - scikit-learn User Guide, "Common pitfalls" (chỉ `fit` trên train, `transform` cho test, Pipeline trong xác thực chéo)
  - MathWorks Econometrics Toolbox, "Identifying Single Cointegrating Relations" (Engle-Granger nhận nhiều biến nhưng chỉ tìm một quan hệ)
  - Phillips (1986), tóm tắt; bản tổng quan của Ventosa-Santaulària (hồi quy giả mạo xảy ra cả với bước ngẫu nhiên không có xu hướng)
  - Kaiser (1974), tóm tắt (bài về index of factorial simplicity, không phải KMO); tài liệu gói `psych` của R (KMO, thang đánh giá)
  - Dijkstra & Henseler (2015), MIS Quarterly (PLS thường không vững với thang đo reflective; PLSc sửa điểm này)
  - Hollmann et al. (2025), Nature (TabPFN trên bảng tới 10.000 dòng)
  - OpenAlex: đủ 75/75 DOI có thật, khớp tác giả; năm lệch 1 ở vài bài là do bản đăng trực tuyến trước. Riêng nhãn "Breusch (1978) & Godfrey (1978)" chỉ dẫn tới bài của Godfrey
- Người kiểm định: Claude. Viết lại: lỗi P2 và các chỗ ngắn do Claude; 15 đoạn thuộc lỗi P1 do Gemini soạn, Claude duyệt và chỉnh 5 đoạn (mở 1.2, hồi quy giả mạo, TabPFN, ví dụ ATT, bao lồi).

| ID | Mức | Vị trí | Loại | Vấn đề | Hướng sửa | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | P1 | Mục 1.2, hộp ý chính; Tóm lại ý 2 | Học thuật | Viết như mọi giả định đều kiểm định được. Giả định quan trọng nhất (ngoại sinh, loại trừ của IV, không nhiễu ẩn) không kiểm định trực tiếp được; mục 2.5 mới nói. Người đọc Phần 1 dễ hiểu "qua hết kiểm định = mô hình đúng" | Thêm vào 1.2: kiểm định chỉ kiểm được một phần giả định; phần còn lại dựa vào thiết kế và lập luận | Đã sửa (ee31aca) |
| 2 | P1 | Mục 2.4 mở đầu; câu tổng hợp 8 | Học thuật | Hồi quy giả mạo bị mô tả là do hai chuỗi "cùng xu hướng tăng". Hai bước ngẫu nhiên độc lập, không có xu hướng, vẫn gây ra | Viết: "hai chuỗi không dừng, dù độc lập và không cùng xu hướng" | Đã sửa (ee31aca) |
| 3 | P1 | Mục 2.6 (Ridge/LASSO, rò rỉ, k-fold); câu tổng hợp 12 | Học thuật | "Chuẩn hóa trên tập train trước" rồi mới k-fold vẫn rò rỉ giữa các fold; "làm riêng trên train" không nói phải áp thông số đó cho validation và test | Viết: học thông số trên phần train của từng fold, áp lại cho phần còn lại, dùng Pipeline; lấy mẫu lại chỉ trên train. Trỏ sang chuyên đề KHDL 5 | Đã sửa (ee31aca) |
| 4 | P1 | Mục 2.9 mở đầu và PLS-SEM; câu tổng hợp 14 | Học thuật | Đoạn mở ngầm nói SEM nào cũng khử sai số đo. PLS-SEM thường vẫn bị chệch suy giảm với thang đo reflective; "mẫu nhỏ" là điểm gây tranh cãi | Nêu: CB-SEM hoặc PLSc mới hiệu chỉnh sai số đo; mẫu nhỏ không phải lý do đủ để chọn PLS | Đã sửa (ee31aca) |
| 5 | P1 | Mục 2.10; bảng ngộ nhận dòng cuối | Học thuật | "XGBoost thường thắng học sâu trên bảng nhỏ" thiếu điều kiện: TabPFN (Nature 2025) báo cáo thắng cây tăng cường trên bảng tới 10.000 dòng | Giới hạn câu này ở mạng nơ-ron tự huấn luyện từ đầu; thêm một câu về mô hình nền tảng cho dữ liệu dạng bảng | Đã sửa (ee31aca) |
| 6 | P1 | Hình cây quyết định | Hình | Nhánh `β̂` không có đường tới chuỗi thời gian, dù bài dạy VAR, VECM, ARDL để giải thích quan hệ; người đọc có chuỗi lãi suất–lạm phát sẽ bị dẫn vào OLS | Thêm dòng "Chuỗi thời gian: VAR, VECM, ARDL · 2.4" vào ô "Hồi quy theo kiểu Y và dữ liệu" | Đã sửa (bb49e49) |
| 7 | P1 | 2.6, 2.10, Phần 3, Phần 4, hình | Diễn đạt | "Dữ liệu bảng" (panel) và "dữ liệu dạng bảng" (tabular) gần như trùng tên; mục 2.10 còn viết "dữ liệu bảng nhỏ" theo nghĩa tabular | Panel: "dữ liệu bảng (panel)"; tabular: "dữ liệu dòng–cột (tabular)"; thêm câu phân biệt ở 1.4 | Đã sửa (ee31aca, bb49e49) |
| 8 | P1 | Mục 1.3 (2 chỗ) | Liên bài | "Kiểm định chéo" trái bảng thuật ngữ, lại dễ nhầm vì đoạn này nói nó không phải kiểm định | Đổi thành "xác thực chéo" | Đã sửa (ee31aca) |
| 9 | P1 | Mục 2.6, Ridge/LASSO | Liên bài | `λ` là mức phạt, `α` là tỉ lệ trộn; các chuyên đề KHDL dùng `α` cho mức phạt (theo scikit-learn) | Ghi chú: "`λ` ở đây là `alpha` trong scikit-learn; tỉ lệ trộn là `l1_ratio`" | Đã sửa (ee31aca) |
| 10 | P1 | Mục 2.1–2.5, 2.7 | Diễn đạt | Nhiều thuật ngữ không giải nghĩa lần đầu: WLS, FGLS, bootstrap (dùng ở 2.1, giải nghĩa ở 2.6), HAC, ACF/PACF, `I(0)`/`I(1)`/`I(2)`, Cholesky, LATE, bandwidth, IPW, doubly robust, RMSPE, TAM. Công thức ATT ở 2.5 đứng trước ví dụ và không được đọc bằng lời | Giải nghĩa ngắn tại chỗ; ở 2.5 đưa ví dụ hoàn tiền lên trước công thức | Đã sửa (ee31aca) |
| 11 | P2 | Toàn bài | Liên kết | 21 link DOI có dấu ngoặc bị thừa `\` (thành `%5C`), doi.org không tìm thấy bài | Mã hóa ngoặc thành `%28`, `%29` | Đã sửa (f6e3fa3) |
| 12 | P2 | 2.8, tài liệu tham khảo | Học thuật | KMO dẫn nhầm Kaiser (1974); ngưỡng 0,5 viết là "chấp nhận được" trong khi 0,5–0,6 bị xếp là rất yếu | Dẫn Kaiser (1970), viết lại ngưỡng | Đã sửa (f6e3fa3) |
| 13 | P2 | 2.1, tài liệu tham khảo | Học thuật | Breusch (1978) và Godfrey (1978) là hai bài ở hai tạp chí nhưng dùng chung một DOI | Tách thành hai mục | Đã sửa (f6e3fa3) |
| 14 | P2 | 2.4 | Học thuật | "Engle-Granger: 2 biến"; ECT luôn âm; điều kiện nghiệm VAR thiếu quy ước | Thêm điều kiện cho từng ý | Đã sửa (f6e3fa3) |
| 15 | P2 | 2.6 | Học thuật | Thiếu "bình phương" độ chệch; "giảm đa cộng tuyến"; k = 5 hoặc 10 không ghi là quy ước | Viết lại | Đã sửa (f6e3fa3) |
| 16 | P2 | 1.2, 1.3, 1.4, 2.7, 2.8 | Học thuật | Mọi tính chất tốt "chỉ tồn tại khi giả định đúng"; ADF là ngoại lệ duy nhất; XGBoost có "hệ số"; Double ML thiếu biến thể với IV, DiD; không bác bỏ Bartlett = "không có nhân tố chung" | Thêm điều kiện | Đã sửa (f6e3fa3) |
| 17 | P2 | Toàn bài | Diễn đạt | 33 câu trên 30 từ (script); câu "gây chệch ngắn" tối nghĩa | Tách câu | Đã sửa (f6e3fa3, ee31aca): còn khoảng 14 câu dài 31–33 từ, giữ nguyên |
| 18 | P2 | Tóm lại | Diễn đạt | Chưa gom bẫy cần tránh | Thêm ý 6 | Đã sửa (f6e3fa3) |
| 19 | P3 | Hình | Hình | Dấu mũ của β̂ hơi lệch tùy phông chữ | Sửa cùng mục 6 | Đã sửa (bb49e49): bỏ β̂ khỏi hình |

Đạt, không cần sửa: phân rã ATT + sai lệch chọn; Gauss-Markov; chia đôi p-value khi `α = 0`; Vuong không hợp cho zero-inflated; Nickell bias bậc `1/T`; logic AR(1)/AR(2); two-way FE khi can thiệp lệch thời điểm; ba bước Double ML; ngưỡng HTMT, AVE, `f²`; kết quả M4, M5. Các ý này soát theo kiến thức giáo trình, chưa mở từng nguồn ở vòng này.

- Chưa xác minh: chưa mở toàn văn các bài báo gốc, mới đối chiếu thông tin thư mục qua OpenAlex.
- Kết luận: **Đạt** sau khi sửa. Người dùng duyệt sửa 10 lỗi P1 ngày 24/12/2026; đã kiểm lại các mục bị gắn cờ trên trang thật.
