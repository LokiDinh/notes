# Bảng thuật ngữ KHDL

> Dùng chung cho mọi bài chuyên đề KHDL (KIEM-DINH mục 9). Lập lần đầu 21/12/2026 khi kiểm định bài 1; bổ sung khi kiểm định bài 2. Dán các dòng liên quan vào Prompt 1 khi viết bài mới.

| Tiếng Việt dùng trên trang | Tiếng Anh | Giải nghĩa một câu cho người đọc mục tiêu | Ký hiệu | Ghi chú |
| --- | --- | --- | --- | --- |
| khám phá dữ liệu | exploratory data analysis (EDA) | Xem số và vẽ hình để biết dữ liệu chứa gì trước khi dựng mô hình | | Phát hiện, đặt giả thuyết; không thay kiểm định hay kết luận nhân quả |
| trung bình | mean | Tổng chia số quan sát, như chia đều cho tất cả | $\bar{x}$, $\mu$ | Bị ngoại lai và đuôi dài kéo lệch |
| trung vị | median | Giá trị đứng giữa khi xếp từ nhỏ tới lớn | | Ít bị ngoại lai kéo |
| yếu vị | mode | Giá trị xuất hiện nhiều lần nhất | | Có thể có nhiều yếu vị |
| phương sai | variance | Trung bình của bình phương khoảng cách tới trung bình; càng lớn dữ liệu càng trải rộng | $s^2$, $\sigma^2$ | Đơn vị là bình phương đơn vị gốc |
| độ lệch chuẩn | standard deviation | Căn bậc hai của phương sai, đo độ trải rộng theo đúng đơn vị gốc | $s$, $\sigma$ | numpy chia n, pandas chia n − 1 |
| độ lệch (phân phối) | skewness | Mức đuôi phân phối kéo dài về một phía | | Lệch phải: trung bình > trung vị |
| độ nhọn | kurtosis | Mức đuôi dày, nhiều giá trị cực đoan | | |
| tứ phân vị | quartiles (Q1, Q3) | Các mốc chia dữ liệu đã xếp thành bốn phần bằng nhau | Q1, Q3 | |
| khoảng tứ phân vị | interquartile range (IQR) | Độ rộng của nửa giữa dữ liệu, bằng Q3 − Q1 | IQR | |
| quy tắc 1,5 × IQR | Tukey's fences | Điểm cách mép hộp hơn 1,5 lần IQR được đánh dấu là ngoại lai | | Mặc định của matplotlib, seaborn |
| điểm ngoại lai | outlier | Quan sát nằm tách xa phần lớn dữ liệu | | Có thể là lỗi nhập hoặc trường hợp thật |
| điểm đòn bẩy | leverage point | Điểm có x nằm rất xa các điểm khác nên kéo mạnh đường hồi quy | $h_i$ | |
| hệ số tương quan Pearson | Pearson correlation | Mức hai biến cùng tăng giảm theo một đường thẳng, từ −1 tới +1 | $r$ | Không đo quan hệ cong; không suy ra nhân quả |
| đa cộng tuyến | multicollinearity | Hai hay nhiều biến đầu vào mang gần như cùng thông tin nên khó tách tác động riêng | | |
| chuẩn hóa (nghĩa chung) | feature scaling | Đưa các biến về cùng một thước đo để con số lớn không lấn át con số nhỏ | | Tên chung; z-score, Min-Max, Robust là các cách cụ thể |
| chuẩn hóa z-score | standardization (`StandardScaler`) | Trừ trung bình, chia độ lệch chuẩn: giá trị cách trung bình bao nhiêu bước lệch chuẩn | $z$ | Không biến phân phối lệch thành hình chuông; scikit-learn chia n |
| chuẩn hóa Min-Max | min-max scaling (`MinMaxScaler`) | Ép mọi giá trị vào đoạn [0, 1] theo min và max | | Rất nhạy với ngoại lai |
| biến đổi log | log transformation | Lấy logarit để nén đuôi phải, đổi chênh lệch tuyệt đối thành chênh lệch theo tỷ lệ | $\ln$ | Chỉ khi mọi giá trị dương; có số 0 thì dùng `log1p`; log trước, chuẩn hóa sau |
| khoảng cách Euclid | Euclidean distance | Bình phương chênh lệch từng biến, cộng lại rồi lấy căn | $d(x, y)$ | |
| hàm mất mát | loss function | Thước đo mức sai của mô hình mà thuật toán tìm cách giảm | | |
| gradient descent | gradient descent | Đi từng bước nhỏ theo hướng làm hàm mất mát giảm nhanh nhất | | Giữ tên tiếng Anh |
| AUC | area under the ROC curve | Khả năng mô hình xếp ca dương tính lên trên ca âm tính; 0,5 là đoán mò, 1 là hoàn hảo | | |
| ARI | adjusted Rand index | Độ khớp giữa cách chia cụm và nhãn thật; 0 là như ngẫu nhiên, 1 là khớp hoàn toàn | | |
| tập huấn luyện | training set | Phần dữ liệu mô hình được học | | |
| tập validation | validation set | Phần dữ liệu dùng để chọn mô hình, chọn tham số | | Giữ chữ "validation" |
| tập kiểm tra | test set | Phần dữ liệu khóa lại, chỉ dùng một lần để đánh giá cuối | | |
| xác thực chéo | cross-validation (CV) | Chia dữ liệu thành k phần, lần lượt giữ một phần để chấm điểm | k | Không dùng "kiểm tra chéo", "kiểm định chéo" |
| rò rỉ dữ liệu | data leakage | Thông tin của phần dùng để chấm điểm lọt vào lúc học, làm điểm đẹp giả | | |
| Pipeline | Pipeline (scikit-learn) | Chuỗi các bước xử lý và mô hình gói làm một, mỗi lần học chỉ nhìn phần train | | |
| điền khuyết | imputation | Điền ô thiếu bằng một giá trị ước lượng | | Phải học giá trị điền trong Pipeline |
| siêu tham số | hyperparameter | Nút vặn do người làm chọn trước khi học, ví dụ k, α | | |
| quá khớp | overfitting | Mô hình học cả nhiễu của dữ liệu cũ nên đoán kém dữ liệu mới | | |
| thiếu khớp | underfitting | Mô hình quá đơn giản, lệch đều ngay cả trên dữ liệu cũ | | |
| mức phạt (Ridge, Lasso) | regularization strength | Mức "hãm" làm hệ số nhỏ lại | α | α tăng = phạt mạnh; trong `LogisticRegression` dùng C = 1/α, C giảm = phạt mạnh |
| phân tích thành phần chính | principal component analysis (PCA) | Gộp các biến trùng thông tin thành ít trục mới giữ nhiều biến động nhất | PC1, PC2 | Cần chuẩn hóa trước |
| p-value | p-value | Nếu thật sự không có quan hệ, khả năng thấy kết quả mạnh cỡ này là bao nhiêu | $p$ | Không đo độ lớn tác động |
