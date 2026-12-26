# Bảng thuật ngữ: kiến thức học thuật tự tìm hiểu

> Dùng cho các bài ở mục "Kiến thức học thuật tự tìm hiểu" (KIEM-DINH mục 9). Lập 26/12/2026 khi kiểm định bài P-value. Thuật ngữ về dữ liệu và học máy xem `thuat-ngu-khdl.md`.

| Tiếng Việt dùng trên trang | Tiếng Anh | Giải nghĩa một câu cho người đọc mục tiêu | Ký hiệu | Ghi chú |
| --- | --- | --- | --- | --- |
| P-value | p-value | Nếu thật ra không có khác biệt, khả năng thấy kết quả lệch ít nhất cỡ này là bao nhiêu | $p$ | Không phải xác suất $H_0$ đúng; không đo độ lớn hiệu ứng |
| giả thuyết không | null hypothesis | Giả định xuất phát rằng không có khác biệt thật | $H_0$ | Kiểm định ADF đặt ngược: $H_0$ là chuỗi không dừng |
| thống kê kiểm định | test statistic | Chênh lệch quan sát lớn gấp mấy lần mức nhiễu | $z$, $t$ | |
| sai số chuẩn | standard error | Mức dao động của một ước lượng nếu lặp lại việc chọn mẫu | $SE$ | Khác độ lệch chuẩn của dữ liệu |
| mức ý nghĩa | significance level | Mức báo động giả chấp nhận được, chốt trước khi xem số | $\alpha$ | 0,05 là quy ước; trong Ridge/Lasso, α là mức phạt |
| có ý nghĩa thống kê | statistically significant | P-value nhỏ hơn ngưỡng đã chốt | | Không đồng nghĩa với quan trọng |
| độ lớn hiệu ứng | effect size | Khác biệt lớn cỡ nào theo đơn vị có nghĩa | | |
| khoảng tin cậy | confidence interval | Khoảng tạo bằng cách làm mà khi lặp lại nhiều lần thì khoảng 95% số khoảng chứa giá trị thật | | Không viết "95% khả năng giá trị thật nằm trong khoảng này" |
| sai lầm loại I (báo động giả) | type I error | Kết luận có khác biệt khi thật ra không có | $\alpha$ | |
| sai lầm loại II (bỏ sót) | type II error | Không phát hiện một khác biệt có thật | $\beta$ | Phụ thuộc độ lớn khác biệt và cỡ mẫu |
| lực kiểm định | power | Khả năng phát hiện một khác biệt có thật | $1-\beta$ | |
| kiểm định bội | multiple testing | Kiểm định nhiều giả thuyết cùng lúc, làm tăng báo động giả | | Hiệu chỉnh Bonferroni, Holm |
| p-hacking | p-hacking | Xoay xở dữ liệu hoặc cách phân tích cho tới khi P-value đủ nhỏ | | Giữ tên tiếng Anh |
