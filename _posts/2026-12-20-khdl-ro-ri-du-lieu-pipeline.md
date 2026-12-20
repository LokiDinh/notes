---
title: "Chuyên đề 5 · Rò rỉ dữ liệu và Pipeline"
excerpt: "Rò rỉ dữ liệu là gì và vì sao nó làm điểm kiểm định đẹp giả tạo, kể cả trên dữ liệu toàn nhiễu; các dạng rò rỉ khi tiền xử lý, rò rỉ mục tiêu và rò rỉ theo thời gian; cách Pipeline và cross_val_score chặn rò rỉ trong từng fold. Kèm mô phỏng tương tác."
permalink: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/ro-ri-du-lieu-pipeline/
tags:
  - chuyên đề KHDL
  - Khoa học dữ liệu ứng dụng
  - rò rỉ dữ liệu
  - data leakage
  - Pipeline
  - cross_val_score
  - xác thực chéo
  - chuẩn hóa
  - chọn biến
  - điền khuyết
  - SMOTE
  - rò rỉ mục tiêu
  - rò rỉ theo thời gian
  - ROC-AUC
  - scikit-learn
chuyen_de_stt: 5
ban_nhap: true
mathjax: true
toc: true
toc_label: "Trong bài"
toc_sticky: true
---

[‹ Khoa học dữ liệu ứng dụng](/notes/thong-ke-kinh-te/khdl-ung-dung/)

**Bản nháp:** bài do AI soạn từ tài liệu bài giảng môn Khoa học dữ liệu ứng dụng, chưa được duyệt. Chuyên đề 5/22, chặng 1 (nền tảng và chống bẫy), liên quan Buổi 4, 5, 6, 9.
{: .notice--warning}

{% raw %}
Một mô hình phân loại đạt ROC-AUC lên tới $0{,}86$ khi kiểm định trên máy tính nhưng lập tức tụt xuống ngang mức tung đồng xu ($0{,}50$) khi đưa vào vận hành thực tế là kịch bản không hề hiếm gặp trong khoa học dữ liệu. Nguyên nhân thường không nằm ở lỗi cú pháp lập trình hay thuật toán kém, mà bắt nguồn từ một sai lầm phương pháp luận âm thầm nhưng tai hại: **rò rỉ dữ liệu (data leakage)**.

Hãy hình dung tập huấn luyện giống như bộ đề ôn tập, còn tập kiểm tra là đề thi thật đã được niêm phong. Nếu thí sinh vô tình nhìn thấy một phần đáp án của đề thi thật trong lúc ôn bài, điểm thi cuối cùng chắc chắn sẽ rất cao — nhưng con số đó không hề chứng minh năng lực làm bài trên một đề thi mới hoàn toàn. Trong học máy, mọi quy trình đánh giá chỉ có ý nghĩa khi nó mô phỏng trung thực hoàn cảnh ra quyết định ngoài đời thực, nơi ta tuyệt đối chưa biết kết quả của đối tượng mới.

Rò rỉ dữ liệu là lỗi nguy hiểm nhất trong đánh giá mô hình vì nó không làm chương trình báo lỗi. Mã nguồn vẫn chạy mượt, chỉ số đánh giá trông rất đẹp, khiến người phân tích và nhà quản lý đặt niềm tin vào một mô hình hoàn toàn vô dụng khi triển khai.
{: .notice--info}

## Rò rỉ dữ liệu là gì?

**Rò rỉ dữ liệu (data leakage)** xảy ra khi thông tin không tồn tại tại thời điểm dự báo thực tế, hoặc thông tin từ phần dữ liệu dùng để chấm điểm (tập kiểm định, tập kiểm tra), vô tình lọt vào quá trình chuẩn bị dữ liệu hoặc huấn luyện mô hình. Khi sự xâm nhập này diễn ra, mô hình học được những "manh mối gian lận" chỉ có trong tập dữ liệu quá khứ mà không thể có khi gặp hồ sơ mới.

Để hiểu rõ bản chất của rò rỉ dữ liệu, cần phân biệt nó với **quá khớp (overfitting)**. Cả hai đều khiến mô hình thất bại khi triển khai, nhưng biểu hiện trên bảng điểm đánh giá lại hoàn toàn khác nhau:

* **Quá khớp:** Mô hình học thuộc nhiễu của tập huấn luyện, nên điểm trên tập huấn luyện rất cao nhưng điểm trên tập kiểm định hoặc tập kiểm tra lại tụt mạnh. Khoảng cách lớn giữa hai điểm số giúp bạn dễ dàng phát hiện bệnh.
* **Rò rỉ dữ liệu:** Vì chính tập kiểm định hoặc tập kiểm tra đã bị "nhiễm bẩn" thông tin trong quá trình xử lý, nên **cả điểm huấn luyện lẫn điểm kiểm tra đều đẹp giả tạo**. Mô hình vượt qua mọi vòng kiểm tra nội bộ một cách thuyết phục, rồi chỉ bộc lộ sự sụp đổ khi áp dụng lên dữ liệu mới ngoài thực tế.

## Các dạng rò rỉ dữ liệu thường gặp

Trong thực hành khoa học dữ liệu ứng dụng, rò rỉ dữ liệu thường len lỏi vào quy trình qua ba con đường chính: tiền xử lý sai thứ tự, sử dụng biến hậu kiểm và phá vỡ cấu trúc thời gian.

![Chia ngẫu nhiên và chia theo thời gian trên trục thời gian](/notes/assets/img/khdl/ro-ri-du-lieu-pipeline-thoi-gian.svg)
*Hình 1. Chia ngẫu nhiên để dữ liệu tương lai lọt vào train; chia theo thời gian giữ train ở quá khứ, test ở tương lai.*
{: .text-center}


### 1. Rò rỉ từ tiền xử lý trên toàn bộ dữ liệu trước khi chia

Nhiều bước tiền xử lý không chỉ biến đổi từng dòng độc lập mà phải **học tham số** từ tập dữ liệu. Nếu bạn thực hiện các bước này trên toàn bộ bảng dữ liệu trước khi tách tập huấn luyện và tập kiểm tra — hoặc thực hiện trên toàn bộ `X_train` trước khi chạy kiểm tra chéo (cross-validation) — thông tin của phần chấm điểm sẽ tràn sang phần huấn luyện. Bốn lỗi phổ biến nhất gồm:

* **Chuẩn hóa dữ liệu (`StandardScaler`, `MinMaxScaler`):** Khi tính trung bình $\bar{x}$ và độ lệch chuẩn $s$ (hoặc giá trị cực đại, cực tiểu) trên toàn bộ dữ liệu rồi mới chia, thang đo của tập huấn luyện đã chứa thông tin phân phối của tập kiểm tra.
* **Điền giá trị thiếu (`SimpleImputer`):** Lệnh quen thuộc như `X_train.fillna(X_train.median())` chạy trước kiểm tra chéo 5 phần khiến trung vị dùng để điền cho 4 phần huấn luyện lại được tính bằng cách gộp cả phần thứ 5 đang đóng vai kiểm định.
* **Lựa chọn biến có giám sát (`SelectKBest`, Filter, Wrapper, Embedded):** Nếu bạn dùng biến mục tiêu $y$ của toàn bộ tập dữ liệu để xếp hạng và chọn ra $k$ biến mạnh nhất trước khi chia fold, tập kiểm định đã gián tiếp "góp ý" vào việc giữ biến nào. Đây là dạng rò rỉ tiền xử lý gây ảo giác điểm số nặng nề nhất.
* **Cân bằng lớp bằng sinh mẫu (`SMOTE`, oversampling):** Khi xử lý dữ liệu mất cân bằng lớp, kỹ thuật SMOTE tạo ra các điểm dữ liệu nhân tạo của lớp hiếm bằng cách nội suy giữa các điểm thật lân cận. Nếu chạy SMOTE trên toàn bộ dữ liệu trước khi tách, các điểm nhân tạo nằm trong tập huấn luyện có thể được sinh ra từ chính những điểm thật rơi vào tập kiểm định. Mô hình khi đó chỉ cần nhận diện các bản sao gần giống nhau giữa hai tập là đủ đạt điểm rất cao.

### 2. Rò rỉ mục tiêu và biến chỉ biết sau kết quả

Dạng rò rỉ này xuất phát từ tư duy nghiệp vụ hơn là kỹ thuật lập trình. Nó xảy ra khi bảng dữ liệu đầu vào chứa các cột thực chất chỉ xuất hiện **sau khi sự kiện mục tiêu đã xảy ra**, hoặc là hệ quả trực tiếp của biến mục tiêu $Y$. Thuật toán học máy không có kiến thức đời thực; nó chỉ thấy mối liên hệ thống kê chặt chẽ giữa cột đó với $Y$ và lập tức xếp nó là biến quan trọng nhất.

Một ví dụ kinh điển trong bài giảng (Buổi 9) là bài toán dự báo khách hàng có đồng ý mua tiền gửi có kỳ hạn qua chiến dịch gọi điện thoại hay không. Trong bảng dữ liệu lịch sử có cột **thời lượng cuộc gọi**. Biến này tương quan cực mạnh với quyết định đồng ý, bởi những khách hàng quan tâm thường nói chuyện lâu hơn để hỏi thủ tục, còn người từ chối thường cúp máy sau vài giây. Nếu đưa biến này vào mô hình, điểm AUC tăng vọt. Thế nhưng ở thời điểm ngân hàng cần chọn danh sách khách để gọi, cuộc gọi chưa hề diễn ra nên giá trị thời lượng bằng không. Tương tự, trong bài toán dự báo vỡ nợ tín dụng tháng tới, việc đưa vào cột *số ngày trễ hạn của chính tháng đang dự báo* hoặc *số lần nhân viên thu hồi nợ gọi điện* đều là rò rỉ hậu kiểm khiến mô hình vô nghĩa khi vận hành.

### 3. Rò rỉ theo thời gian

Phần lớn dữ liệu kinh doanh (doanh thu, hành vi mua sắm, rủi ro tín dụng) đều phát sinh theo dòng thời gian. Khi dự báo ngoài đời thực, ta luôn dùng quá khứ để đoán tương lai. Tuy nhiên, nếu dùng `train_test_split` hoặc `KFold(shuffle=True)` xáo trộn ngẫu nhiên các dòng, mô hình có thể học quy luật từ tháng 12 để dự báo ngược lại cho tháng 10.

Sự vi phạm trật tự thời gian này tạo ra lợi thế bất hợp pháp: mô hình nắm được các cú sốc kinh tế, xu hướng mùa vụ hoặc thông tin tương lai vốn không thể biết ở quá khứ. Ngoài việc chia ngẫu nhiên, rò rỉ thời gian còn xảy ra khi bạn tính các biến tổng hợp (như chi tiêu trung bình năm) bằng cách gộp cả các giao dịch phát sinh sau thời điểm cần dự báo. Với dữ liệu có yếu tố thời gian, bắt buộc phải tách tập kiểm tra theo mốc thời gian và dùng `TimeSeriesSplit` trong kiểm tra chéo.

| Dạng rò rỉ | Sai lầm điển hình | Hậu quả trực tiếp | Cách phòng tránh chuẩn |
| --- | --- | --- | --- |
| **Tiền xử lý trước khi chia** | Chuẩn hóa, điền khuyết, chọn biến, chạy SMOTE trên toàn bảng rồi mới chia | Phân phối và nhãn của tập kiểm định lọt vào bước học tham số | Khóa tập test từ đầu; đặt mọi bước học tham số vào `Pipeline` |
| **Biến hậu kiểm / mục tiêu** | Dùng thời lượng cuộc gọi để chọn người gọi; dùng thông tin sau sự kiện | Mô hình bám vào hệ quả của $Y$, điểm thử cực cao nhưng vô dụng | Sàng lọc nghiệp vụ trước: loại mọi biến chưa biết lúc ra quyết định |
| **Rò rỉ theo thời gian** | Xáo trộn ngẫu nhiên chuỗi thời gian bằng `KFold(shuffle=True)` | Dùng thông tin tương lai để dự báo quá khứ | Tách theo mốc thời gian; dùng `TimeSeriesSplit` |

## Vì sao rò rỉ làm AUC đẹp giả tạo, kể cả trên dữ liệu toàn nhiễu?

Để thấy mức độ đánh lừa nghiêm trọng của rò rỉ dữ liệu, hãy xét chỉ số ROC-AUC. Về bản chất xác suất, AUC đo khả năng xếp hạng của mô hình: chọn ngẫu nhiên một quan sát dương tính ($Y_+ = 1$) và một quan sát âm tính ($Y_- = 0$), AUC là xác suất mô hình chấm điểm rủi ro cho người dương tính cao hơn:

$$\text{AUC} = P\left(\hat{s}_+ > \hat{s}_- \ \vert \ Y_+ = 1,\ Y_- = 0\right)$$

![Biểu đồ cột AUC: chọn biến trước khi chia khoảng 0,85, chọn biến trong Pipeline khoảng 0,50](/notes/assets/img/khdl/ro-ri-du-lieu-pipeline-auc-gia.svg)
*Hình 2. Trên dữ liệu toàn nhiễu, chọn biến trước khi chia cho AUC ảo khoảng 0,85; làm trong Pipeline thì về mức đoán ngẫu nhiên 0,5.*
{: .text-center}


Nếu toàn bộ các biến đầu vào $X$ được sinh ra từ nhiễu ngẫu nhiên thuần túy, hoàn toàn độc lập với nhãn $Y$, thì không một mô hình trung thực nào có thể xếp hạng tốt hơn đoán mò. Về lý thuyết, AUC phải xoay quanh mốc $0{,}50$.

Vậy vì sao khi làm sai thứ tự chọn biến trên **dữ liệu toàn nhiễu**, thí nghiệm ở Buổi 9 lại ghi nhận AUC vọt lên tới **$0{,}86$**? Câu trả lời nằm ở hiệu ứng tìm kiếm trên không gian lớn:

1. Giả sử bạn có $200$ quan sát nhưng có tới $2.000$ cột biến nhiễu ngẫu nhiên độc lập với $Y$. Dù kỳ vọng tương quan thật của mỗi cột với $Y$ bằng $0$, nhưng do biến động mẫu ngẫu nhiên trên $200$ dòng, chắc chắn sẽ có vài chục cột vô tình khớp khá sát với dãy nhãn $Y$ (tương quan mẫu $\vert r \vert$ cao một cách ngẫu nhiên).
2. Nếu bạn chạy `SelectKBest` trên toàn bộ $200$ dòng **trước khi** chia kiểm tra chéo để giữ lại $20$ cột có tương quan mạnh nhất với $Y$, bạn đang vô tình chọn đúng những cột nhiễu khớp với nhãn của **cả phần huấn luyện lẫn phần kiểm định**.
3. Sau đó, khi kiểm tra chéo chia dữ liệu thành 5 phần, mô hình hồi quy Logistic học trên 4 phần và chấm điểm trên phần thứ 5. Vì $20$ cột này đã được tuyển chọn sẵn dựa trên việc chúng khớp với nhãn của chính phần thứ 5 đó, mô hình dễ dàng xếp hạng đúng và đẩy AUC lên mức $0{,}85\text{–}0{,}90$.

Ngược lại, khi bước chọn biến được đặt đúng vào bên trong từng vòng kiểm tra chéo, thuật toán chỉ được phép tìm $20$ cột nhiễu "ăn may" trên 4 phần huấn luyện. Những cột ăn may trên 4 phần này hoàn toàn không có liên hệ gì với nhãn của phần thứ 5 chưa từng nhìn thấy. Kết quả là AUC lập tức trở về mức trung thực gần $0{,}50$ (thí nghiệm Buổi 9 ghi nhận $0{,}49$).

Một điểm AUC rất cao không tự nó chứng minh dữ liệu có tín hiệu thật. Nếu bước chọn biến hoặc cân bằng mẫu nằm ngoài vòng lặp kiểm tra chéo, ngay cả dữ liệu vô nghĩa hoàn toàn cũng có thể tạo ra kết quả trông như một bước đột phá.
{: .notice--info}

## Pipeline và `cross_val_score` chặn rò rỉ thế nào?

Nguyên tắc kỹ thuật cốt lõi để chống rò rỉ trong `scikit-learn` là tách bạch tuyệt đối hai thao tác: **`.fit()`** (học tham số từ dữ liệu huấn luyện) và **`.transform()`** (áp dụng đúng các tham số đã học để biến đổi dữ liệu mới). Nếu làm thủ công bằng tay qua từng vòng lặp, bạn rất dễ gọi nhầm `.fit_transform()` lên tập kiểm định hoặc quên lưu riêng tham số cho từng fold.

![Pipeline gồm Scaler, Chọn biến, Mô hình được fit lại trong từng fold của 5-fold CV](/notes/assets/img/khdl/ro-ri-du-lieu-pipeline-kfold.svg)
*Hình 3. Trong mỗi fold, Pipeline fit cả ba bước chỉ trên 4 phần train rồi mới chấm phần validation.*
{: .text-center}


Đối tượng `Pipeline` (hoặc `make_pipeline`) giải quyết triệt để rủi ro này bằng cách đóng gói toàn bộ các bước tiền xử lý (điền khuyết, chuẩn hóa, mã hóa, chọn biến) nối tiếp với mô hình học máy thành **một đối tượng ước lượng duy nhất**. Khi bạn truyền `Pipeline` này vào hàm `cross_val_score(pipe, X_train, y_train, cv=cv, scoring="roc_auc")`, thư viện tự động thực thi quy trình cách ly nghiêm ngặt ở từng fold $i$:

1. **Nhân bản sạch:** Ở mỗi vòng lặp, `cross_val_score` tạo một bản sao hoàn toàn mới của `Pipeline` để đảm bảo không có tham số nào từ fold trước sót lại.
2. **Học kín trên phần huấn luyện:** Hàm gọi `pipe.fit(X_train_fold, y_train_fold)`. Lúc này, `SimpleImputer` chỉ tính trung vị trên $k - 1$ phần huấn luyện; `StandardScaler` chỉ học $\bar{x}$ và $s$ trên $k - 1$ phần đó; `SelectKBest` chỉ dùng $y$ của $k - 1$ phần đó để chốt danh sách cột; cuối cùng mô hình mới học trọng số.
3. **Biến đổi đóng băng trên phần kiểm định:** Khi chấm điểm trên fold thứ $i$, hàm chỉ gọi `.transform(X_val_fold)` cho mọi bộ tiền xử lý (dùng đúng trung vị, $\bar{x}$, $s$ và danh sách cột đã chốt ở bước 2) rồi dự báo bằng mô hình. Không một thông tin nào từ `X_val_fold` hay `y_val_fold` được phép tác động ngược lại vào quá trình học.

Khi triển khai thực tế với `Pipeline`, cần ghi nhớ hai chi tiết kỹ thuật quan trọng từ môn học:

* **Luôn dùng `clone()` khi tái sử dụng bộ tiền xử lý:** Nếu bạn xây dựng một `ColumnTransformer` xử lý chung cho cả cột số và cột chữ rồi gắn trực tiếp biến đó vào nhiều `Pipeline` khác nhau (ví dụ Logistic, kNN, Ridge), việc huấn luyện mô hình sau sẽ ghi đè tham số đã học của mô hình trước. Bọc bộ tiền xử lý bằng `clone(tien_xu_ly)` giúp mỗi dây chuyền sở hữu bản sao độc lập.
* **Dùng đúng `Pipeline` khi có SMOTE:** Lớp `Pipeline` mặc định của `scikit-learn` chỉ hỗ trợ các bộ biến đổi giữ nguyên số dòng dữ liệu. Nếu cần áp dụng SMOTE để xử lý mất cân bằng lớp, bạn phải dùng `Pipeline` của thư viện `imblearn` (`from imblearn.pipeline import Pipeline`) để bước sinh mẫu chỉ chạy trong lúc `.fit()` trên phần huấn luyện của từng fold và tự động bỏ qua khi dự báo trên phần kiểm định.

## Quy trình chống rò rỉ dữ liệu

Để đảm bảo tính trung thực từ lúc nhận bảng dữ liệu đến khi báo cáo kết quả, hãy tuân thủ kỷ luật sáu bước sau (gắn liền với khung 7 bước của môn học):

1. **Sàng lọc nghiệp vụ trước khi tính toán:** Rà soát từng cột cùng người hiểu nghiệp vụ bằng câu hỏi cốt lõi: *"Tại đúng thời điểm phải ra quyết định, tôi đã có giá trị của biến này chưa?"*. Loại bỏ ngay mọi biến hậu kiểm, cột mã định danh (ID) và rà soát các biến nhạy cảm.
2. **Tách và niêm phong tập kiểm tra ngay từ đầu:** Chia dữ liệu thành tập huấn luyện và tập kiểm tra (thường theo tỷ lệ 80/20). Dùng `stratify=y` cho bài toán phân loại để giữ nguyên tỷ lệ lớp, hoặc tách theo mốc thời gian nếu dữ liệu có trật tự thời gian. Từ bước này, khóa chặt `X_test` và `y_test`.
3. **Phân biệt phép biến đổi cố định theo dòng và phép học tham số:** Các phép tính cố định trên từng quan sát độc lập (như tính tỷ số `nợ / thu nhập` của cùng một khách hàng hay lấy `np.log1p`) không học thông tin từ các dòng khác nên không gây rò rỉ giữa train và test. Ngược lại, mọi phép tính dùng thống kê của nhiều dòng (điền khuyết, chuẩn hóa, mã hóa tần suất, PCA, chọn biến, SMOTE) đều phải đưa vào bước 4.
4. **Đóng gói toàn bộ bước học tham số vào `Pipeline`:** Dùng `ColumnTransformer` kết hợp `make_pipeline` (và `clone()` khi so sánh nhiều thuật toán) để bảo đảm mọi bước tiền xử lý chỉ được `.fit()` bên trong phần huấn luyện của từng fold.
5. **So sánh, tinh chỉnh và chọn ngưỡng hoàn toàn trên tập huấn luyện:** Sử dụng cùng một bộ chia `cv` phù hợp (`StratifiedKFold`, `TimeSeriesSplit`, hoặc `GroupKFold` nếu một khách hàng có nhiều dòng) với `cross_val_score` và `GridSearchCV`. Với bài toán phân loại nhạy cảm chi phí, chọn ngưỡng quyết định trên dự báo ngoài mẫu (out-of-fold) của tập huấn luyện, tuyệt đối không dò ngưỡng trên tập test.
6. **Chấm tập kiểm tra đúng một lần sau cùng:** Sau khi đã chốt toàn bộ dây chuyền xử lý, siêu tham số và ngưỡng, huấn luyện lại `Pipeline` đã chọn trên toàn bộ `X_train` rồi chấm trên `X_test` đúng một lần duy nhất. Không quay lại chỉnh sửa mô hình chỉ vì điểm test thấp hơn kỳ vọng.

![Lược đồ so sánh quy trình sai và quy trình đúng](/notes/assets/img/khdl/ro-ri-du-lieu-pipeline-quy-trinh.svg)
*Hình 4. Quy trình sai để thông tin của test lọt vào bước tiền xử lý; quy trình đúng chia trước rồi mới fit trên train.*
{: .text-center}


## Đoạn code mẫu

Đoạn mã dưới đây tái hiện thí nghiệm trên dữ liệu **hoàn toàn là nhiễu ngẫu nhiên**: $200$ quan sát, $2.000$ đặc trưng phân phối chuẩn độc lập với nhãn nhị phân $y$. Ta so sánh trực tiếp hai cách làm bằng cùng một bộ chia `StratifiedKFold` 5 phần: cách làm sai (chuẩn hóa và chọn 20 biến mạnh nhất trên toàn bộ dữ liệu trước khi chia) và cách làm đúng (đặt cả chuẩn hóa lẫn chọn biến vào `Pipeline`).

~~~python
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

# 1. Tạo dữ liệu toàn nhiễu ngẫu nhiên (X hoàn toàn độc lập với y)
rng = np.random.default_rng(42)
X = rng.normal(loc=0.0, scale=1.0, size=(200, 2000))
y = rng.integers(low=0, high=2, size=200)

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

# 2. CÁCH LÀM SAI: chuẩn hóa và chọn biến trên toàn bộ dữ liệu trước khi CV
X_scaled_all = StandardScaler().fit_transform(X)
X_selected_all = SelectKBest(score_func=f_classif, k=20).fit_transform(X_scaled_all, y)

auc_sai = cross_val_score(
    LogisticRegression(max_iter=1000),
    X_selected_all,
    y,
    cv=cv,
    scoring="roc_auc",
)

# 3. CÁCH LÀM ĐÚNG: đặt chuẩn hóa và chọn biến vào bên trong Pipeline
pipe_dung = Pipeline([
    ("chuan_hoa", StandardScaler()),
    ("chon_bien", SelectKBest(score_func=f_classif, k=20)),
    ("mo_hinh", LogisticRegression(max_iter=1000)),
])

auc_dung = cross_val_score(
    pipe_dung,
    X,
    y,
    cv=cv,
    scoring="roc_auc",
)

print(f"Làm sai (rò rỉ dữ liệu)   — ROC-AUC: {auc_sai.mean():.3f} ± {auc_sai.std():.3f}")
print(f"Làm đúng (trong Pipeline) — ROC-AUC: {auc_dung.mean():.3f} ± {auc_dung.std():.3f}")
~~~

Khi chạy đoạn mã trên, cách làm sai sẽ cho ROC-AUC vọt lên quanh mức $0{,}85\text{–}0{,}90$, tạo ảo giác rằng mô hình phát hiện được quy luật mạnh mẽ. Trong khi đó, cách làm đúng với `Pipeline` trả về ROC-AUC xấp xỉ $0{,}50$, phản ánh trung thực sự thật rằng dữ liệu không hề chứa thông tin dự báo nào.

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/ro-ri-du-lieu-pipeline/mo-phong/" title="Mô phỏng rò rỉ dữ liệu và Pipeline" loading="lazy" style="width:100%;height:1000px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/ro-ri-du-lieu-pipeline/mo-phong/){: target="_blank"}
{% raw %}

## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Vì sao lệnh `X_train = X_train.fillna(X_train.median())` trước khi chạy kiểm tra chéo 5 phần vẫn gây rò rỉ dữ liệu dù bạn đã tách và khóa riêng tập test?</summary>

Dù tập test đã được khóa an toàn, lệnh này vẫn gây **rò rỉ giữa các fold bên trong kiểm tra chéo**. Giá trị trung vị được tính trên toàn bộ `X_train`, nghĩa là đã bao gồm cả dữ liệu của phần đóng vai tập kiểm định trong từng vòng lặp.

Cách làm đúng là không điền khuyết thủ công trước, mà đưa `SimpleImputer(strategy="median")` vào trong `Pipeline` để mỗi vòng kiểm tra chéo tự học trung vị riêng từ 4 phần huấn luyện rồi mới điền cho phần thứ 5.

</details>

<details markdown="1">
<summary>Câu hỏi: Khi phân tích dữ liệu dự báo khách hàng đồng ý vay vốn qua điện thoại, bạn thấy biến "thời lượng cuộc gọi" giúp ROC-AUC tăng từ 0,72 lên 0,91. Có nên giữ lại biến này không?</summary>

Không nên giữ. Đây là dạng **rò rỉ biến chỉ biết sau kết quả (biến hậu kiểm)**.

Thời lượng cuộc gọi chỉ có sau khi nhân viên đã gọi xong và khách hàng đã phản hồi; tại thời điểm cần mô hình dự báo để quyết định nên gọi cho ai, giá trị này chưa hề tồn tại. Giữ lại biến này sẽ khiến mô hình đạt điểm cực đẹp trên giấy tờ nhưng hoàn toàn không thể dùng được khi triển khai thực tế.

</details>

<details markdown="1">
<summary>Câu hỏi: Điều gì xảy ra nếu bạn áp dụng kỹ thuật SMOTE để cân bằng lớp thiểu số trên toàn bộ bảng dữ liệu trước khi gọi `train_test_split`?</summary>

SMOTE tạo ra các quan sát nhân tạo bằng cách nội suy giữa các điểm thật của lớp hiếm nằm gần nhau. Nếu chạy SMOTE trước khi chia, các điểm nhân tạo nằm trong tập huấn luyện có thể được sinh ra trực tiếp từ những điểm thật sau đó rơi vào tập kiểm tra.

Khi đó, tập kiểm tra không còn là dữ liệu "chưa từng thấy" nữa mà chứa những điểm gần như trùng khớp với tập huấn luyện, khiến điểm đánh giá bị thổi phồng giả tạo. SMOTE bắt buộc phải đặt bên trong `Pipeline` (của `imblearn`) để chỉ sinh mẫu trong phần huấn luyện của từng fold.

</details>

## Tóm lại

1. **Bản chất của rò rỉ dữ liệu:** Là việc thông tin từ tương lai, từ kết quả hậu kiểm hoặc từ phần chấm điểm lọt vào quá trình huấn luyện, làm cả điểm kiểm định lẫn điểm kiểm tra đều đẹp giả tạo.
2. **Ba nguồn rò rỉ chính:** Tiền xử lý học tham số trước khi chia (chuẩn hóa, điền khuyết, chọn biến, SMOTE), đưa vào biến chỉ biết sau kết quả, và xáo trộn ngẫu nhiên dữ liệu có trật tự thời gian.
3. **Ảo giác trên dữ liệu nhiễu:** Chọn biến trước khi kiểm tra chéo cho phép tập kiểm định gián tiếp chọn cột ăn may, đẩy ROC-AUC vọt lên quanh $0{,}85\text{–}0{,}90$ ngay cả khi dữ liệu không có chút tín hiệu nào.
4. **Lá chắn kỹ thuật và quy trình:** Sàng lọc nghiệp vụ trước để loại biến hậu kiểm, khóa chặt tập test từ đầu, đóng gói mọi bước học tham số vào `Pipeline` (kèm `clone()` khi so nhiều mô hình) để `cross_val_score` học kín trong từng fold, và chỉ chấm tập test đúng một lần sau cùng.
{% endraw %}
