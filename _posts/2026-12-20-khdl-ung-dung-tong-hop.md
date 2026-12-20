---
title: "Khoa học dữ liệu ứng dụng: tổng hợp kiến thức theo quy trình"
excerpt: "Tổng hợp kiến thức môn Khoa học dữ liệu ứng dụng theo mạch quy trình: định vị bài toán, chống rò rỉ dữ liệu, EDA và tiền xử lý, PCA và chọn biến, hồi quy, phân loại, mạng nơ-ron, phân cụm, đánh giá mô hình và chọn ngưỡng theo chi phí."
permalink: /thong-ke-kinh-te/khdl-ung-dung/kien-thuc/
date: 2026-12-20
categories: [Thống kê kinh tế]
tags: [khoa học dữ liệu ứng dụng, quy trình khoa học dữ liệu, CRISP-DM, rò rỉ dữ liệu, Pipeline, EDA, tiền xử lý dữ liệu, chuẩn hóa, PCA, lựa chọn biến, hồi quy tuyến tính, Ridge, Lasso, Logistic Regression, kNN, cây quyết định, Random Forest, Boosting, mạng nơ-ron, MLP, K-means, phân cụm, Silhouette, đánh giá mô hình, ma trận nhầm lẫn, ROC-AUC, xác thực chéo, chọn ngưỡng theo chi phí, đạo đức AI, scikit-learn, pandas, Python]
toc: true
toc_label: "Nội dung"
toc_sticky: true
---

{% raw %}
Đặt đúng câu hỏi, giữ dữ liệu sạch và chọn ngưỡng theo chi phí quan trọng hơn việc chạy thuật toán phức tạp.
{: .notice--primary}

**Bài này giúp bạn:**

* Nhìn trọn môn Khoa học dữ liệu ứng dụng thành một quy trình liền mạch thay vì từng buổi rời rạc.
* Hiểu rõ kỹ thuật nào chuẩn bị, bổ sung hay thay thế cho kỹ thuật nào.
* Tránh các lỗi âm thầm như rò rỉ dữ liệu, chọn sai chỉ tiêu hay nhầm tương quan với nhân quả.
* Ôn tập nhanh bằng bảng so sánh, code Python ngắn và câu hỏi tự kiểm tra.

**Mạch logic:** Bài viết sắp xếp theo vòng đời dự án khoa học dữ liệu (data science) thay vì thứ tự buổi học. Phần 1 giúp bạn định vị bài toán, nắm khung chống rò rỉ và làm chủ công cụ Python.

Phần 2 xử lý, tinh gọn dữ liệu đầu vào rồi dẫn sang hai nhánh mô hình ở Phần 3 và Phần 4. Cuối cùng, Phần 5 gom mọi kết quả về đánh giá kỹ thuật, quy đổi chi phí chọn ngưỡng và kiểm soát đạo đức.

## Bản đồ môn học

| Phần | Câu hỏi phần này trả lời | Kỹ thuật chính | Buổi |
| --- | --- | --- | --- |
| **Phần 1.** Tư duy, quy trình và công cụ | Đặt bài toán thế nào, làm sao chống rò rỉ và dùng công cụ gì? | Dự báo vs. giải thích, CRISP-DM, khung 7 bước & 4 bước, Pipeline, 6 thư viện Python | 1, 2, 3, 4, 5, 6, 7 |
| **Phần 2.** Khám phá, tiền xử lý và chọn biến | Dữ liệu có gì bất thường, làm sạch ra sao và giữ biến nào? | EDA 9 bước, `SimpleImputer`, `StandardScaler`, `OneHotEncoder`, PCA, Filter/Wrapper/Embedded | 1, 3, 4, 5, 6, 7, 8, 9, 10 |
| **Phần 3.** Học có giám sát | Khi đã có nhãn đầu ra, mô hình nào dự báo tốt? | OLS, Ridge, Lasso, Logistic, kNN, Cây quyết định, Random Forest, Boosting, SVM, MLP | 1, 4, 5, 6, 10 |
| **Phần 4.** Học không giám sát | Khi không có nhãn, làm sao gom nhóm và kiểm chứng cụm? | K-means, phân cụm phân cấp, DBSCAN, GMM, Elbow, Silhouette, ARI | 7 |
| **Phần 5.** Đánh giá, quyết định và đạo đức | Mô hình có đáng dùng, cắt ngưỡng ở đâu và có an toàn không? | CV, `GridSearchCV`, ma trận nhầm lẫn, ROC–AUC, ngưỡng chi phí, SHAP, Model Card, Luật 2025 | 1, 4, 5, 6, 9, 10, 11 |

*Lưu ý về đánh số:* Bài viết gọi tên buổi theo tên file (`Buoi 1` đến `Buoi 11`). Riêng tiêu đề trong slide `Buoi 6` ghi là Buổi 5 và `Buoi 10` ghi là Buổi 9.
{: .notice--info}

## Phần 1: Tư duy bài toán, khung quy trình và nền tảng công cụ

### 1.1. Bản chất khoa học dữ liệu và định vị bài toán

**Vì sao cần:** Đặt sai câu hỏi khiến bạn dùng nhầm mô hình và rút ra kết luận vô nghĩa dù chạy code rất chuẩn.
{: .notice--primary}

Khoa học dữ liệu (data science) kết hợp thống kê, trực quan hóa, toán học và học máy (machine learning) để giải bài toán quản lý. Mục tiêu là tìm ra mẫu hình (pattern) có thể hành động. Một mẫu hình đáng tin cần bốn tiêu chí: hợp lệ trên dữ liệu mới, mới mẻ, hữu ích và dễ hiểu.

Để không lẫn khái niệm, hãy phân biệt ba lớp từ rộng đến hẹp:

| Khái niệm | Bản chất cốt lõi | Ví dụ đời thường |
| --- | --- | --- |
| Trí tuệ nhân tạo (artificial intelligence – AI) | Máy mô phỏng nhận thức của con người | Trợ lý trò chuyện hiểu câu hỏi tiếng Việt |
| Học máy (machine learning) | Máy tự học quy luật từ dữ liệu thay vì chờ lập trình sẵn | Lọc thư rác dựa trên hàng nghìn thư mẫu đã gắn nhãn |
| Khoa học dữ liệu (data science) | Dùng AI, học máy và thống kê để ra quyết định kinh doanh | Dự báo khách rời bỏ để kịp chăm sóc trước |

Học máy lật ngược lập trình truyền thống. Với lập trình thường, bạn tự nhập quy tắc để máy tính ra đáp án. Với học máy, bạn đưa dữ liệu kèm đáp án cũ để máy tự tìm quy tắc. Ví dụ, rất khó viết tay mọi quy tắc bắt bình luận xúc phạm, nhưng máy học được từ dữ liệu gán nhãn.

Cần phân biệt khoa học dữ liệu với hai lĩnh vực quen thuộc là báo cáo thông minh kinh doanh (business intelligence – BI) và kinh tế lượng (econometrics). BI chủ yếu tổng hợp chuyện đã xảy ra trong quá khứ. Kinh tế lượng và học máy thì bổ sung cho nhau theo bảng sau:

| Tiêu chí | Kinh tế lượng | Học máy |
| --- | --- | --- |
| Câu hỏi chính | Biến `X` tác động lên `Y` thế nào? | Dự báo `Y` chính xác đến đâu? |
| Trọng tâm | Hệ số hồi quy, kiểm định, ý nghĩa thống kê | Sai số trên dữ liệu mới chưa thấy |
| Điểm mạnh | Diễn giải cơ chế, suy luận nhân quả | Dự báo tốt, xử lý được nhiều biến |
| Đánh giá | `R²` trong mẫu, giả định hồi quy | Hiệu năng ngoài mẫu (out-of-sample) |

Hãy nhớ ví dụ mang ô và cầu mưa: để biết nên mang ô, bạn chỉ cần dự báo trời có mưa hay không. Ngược lại, cầu mưa chỉ có nghĩa nếu hành động đó thực sự gây ra mưa. Tương tự, một mô hình dự báo tốt không bảo đảm hệ số ước lượng đúng hay chỉ ra quan hệ nhân quả (causal inference).

Khi nào dùng cách nào? Nếu chỉ cần theo dõi doanh số tháng trước, hãy dùng BI. Nếu hỏi "tăng lãi suất thêm 1% làm giảm nhu cầu vay bao nhiêu", hãy dùng kinh tế lượng; có thể tham khảo học máy khử chệch kép (double/debiased machine learning). Nếu hỏi "hồ sơ mới này sắp vỡ nợ hay không", hãy dùng học máy dự báo.

Ở bài toán phân loại, mô hình luôn xuất điểm số (score) trước rồi mới so với ngưỡng (threshold) để gán nhãn. Khác với phần mềm kinh tế lượng mặc định cắt ở `0,5`, người làm khoa học dữ liệu được quyền chọn ngưỡng phù hợp.
{: .notice--info}

Mọi bài toán trong môn rơi vào hai nhóm chính dựa trên việc có sẵn nhãn hay không:

| Nhóm học máy | Tác vụ | Đầu ra | Ví dụ quản lý |
| --- | --- | --- | --- |
| Có giám sát (supervised learning) | Hồi quy (regression) | Con số liên tục | Dự báo doanh thu cửa hàng |
| Có giám sát (supervised learning) | Phân loại (classification) | Nhãn nhóm | Nhận diện khách vỡ nợ |
| Không giám sát (unsupervised learning) | Phân cụm (clustering) | Nhóm đối tượng giống nhau | Phân khúc doanh nghiệp theo hành vi |
| Thường không giám sát | Phát hiện bất thường (anomaly detection) | Điểm khác biệt cực đoan | Phát hiện hóa đơn đáng ngờ |

Trong bảng dữ liệu chuẩn, mỗi dòng là một quan sát (observation), mỗi cột là một thuộc tính (attribute) hay biến đầu vào. Cột cần dự báo gọi là nhãn (label) hay biến mục tiêu (target). Cột mã định danh (ID) chỉ dùng để tra cứu, không đưa vào mô hình.

~~~python
import pandas as pd
df = pd.read_csv("vay_von.csv")
# Bỏ mã định danh (ID) và biến mục tiêu khỏi bảng đầu vào
X = df.drop(columns=["ma_vay", "lai_suat"])
y = df["lai_suat"]
~~~

**Lỗi thường gặp:** Nhầm tương quan (correlation) với nhân quả, như dùng lãi suất để dự báo ngược lại điểm tín dụng dù hai số gắn chặt nhau. Đưa cột mã ID vào mô hình khiến máy học vẹt. Dùng mô hình dự báo tốt để khẳng định can thiệp đầu vào sẽ đổi kết quả thực tế.
{: .notice--warning}

*Nguồn: Buổi 1; ghi âm Buổi 5*

**Liên hệ:** Chuẩn bị trực tiếp cho mục 1.2 (chọn đúng khung quy trình), đồng thời định hướng sang 3.1 (hồi quy), 3.2 (phân loại) và 4.1 (phân cụm).

**Từ khóa:** khoa học dữ liệu (data science), học máy (machine learning), kinh tế lượng (econometrics), dự báo (prediction), suy luận nhân quả (causal inference), học có giám sát (supervised learning), học không giám sát (unsupervised learning), biến mục tiêu (target/label).

<details markdown="1">
<summary>Câu hỏi: Dự báo số hồ sơ vay tháng tới thuộc loại bài toán nào, và có đưa mã hồ sơ vào mô hình không?</summary>

Đây là bài toán hồi quy (học có giám sát) vì cần dự báo một con số liên tục từ dữ liệu quá khứ. Không đưa mã hồ sơ vào vì đó chỉ là cột định danh (ID), không có giá trị dự báo cho hồ sơ mới.

</details>

### 1.2. Khung quy trình và nguyên tắc chống rò rỉ dữ liệu

**Vì sao cần:** Một quy trình kỷ luật giúp điểm kiểm tra phản ánh đúng sức mạnh thật khi gặp dữ liệu mới ngoài đời.
{: .notice--primary}

Quy trình chuẩn CRISP-DM gồm sáu bước nối thành vòng lặp: hiểu nghiệp vụ, hiểu dữ liệu, chuẩn bị dữ liệu, mô hình hóa, đánh giá và triển khai. Giáo trình Kotu rút gọn thành năm bước: tri thức nền, chuẩn bị dữ liệu, mô hình hóa, ứng dụng và tri thức mới. Điểm quan trọng là bạn luôn có thể quay lui về bước trước để chỉnh lại bài toán.

Khâu tốn thời gian nhất không phải chạy thuật toán mà là hiểu bài toán và chuẩn bị dữ liệu. Vai trò lớn nhất của nhà quản lý nằm ở đầu và cuối vòng lặp: đặt đúng câu hỏi rồi biến kết quả thành hành động.

Khi đánh giá mô hình, bạn phải chia dữ liệu thành tập huấn luyện (training set) để học và tập kiểm tra (test set) để chấm cuối. Hãy hình dung tập huấn luyện như đề ôn tập, còn tập kiểm tra là đề thi thật đã niêm phong. Nếu xem trước đề thi thật để ôn, điểm cao không chứng minh bạn hiểu bài.

Rò rỉ dữ liệu (data leakage) xảy ra khi thông tin từ phần chấm điểm vô tình lọt vào bước chuẩn bị hoặc huấn luyện. Ví dụ, bạn tính trung vị điền ô thiếu hoặc chuẩn hóa trên toàn bảng trước khi tách train và test. Cách chống rò rỉ là khóa chặt tập kiểm tra từ đầu và đặt mọi bước học tham số vào dây chuyền xử lý (pipeline).

Từ khung chung, môn học cụ thể hóa thành hai bản đồ thực thi tùy có nhãn hay không:

| Bước | Khung 7 bước – Có giám sát | Lệnh `scikit-learn` chính | Khung 4 bước – Phân cụm |
| --- | --- | --- | --- |
| 1 | Đặt bài toán, chọn chỉ tiêu (thêm lớp dương tính nếu phân loại) | `read_csv`, `isna`, `corr` | Chọn biến định nghĩa "giống nhau"; tách và khóa biến đối chiếu |
| 2 | Tách và khóa tập kiểm tra (dùng phân tầng khi phân loại) | `train_test_split`, `stratify=y` | Định nghĩa mốc dữ liệu không có nhóm và thước đo ổn định |
| 3 | Chạy mô hình cơ sở (baseline model) làm mốc sàn | `DummyRegressor`, `DummyClassifier` | Gom biến đổi, chuẩn hóa và thuật toán vào một pipeline |
| 4 | Dựng pipeline tách biệt cho từng mô hình | `ColumnTransformer`, `make_pipeline`, `clone` | Chạy và so sánh trên cùng bảng đã xử lý, xét hồ sơ cụm |
| 5 | So sánh bằng kiểm tra chéo (cross-validation – CV) | `KFold`, `StratifiedKFold`, `cross_validate` | *(gộp vào bước 4)* |
| 6 | Tinh chỉnh siêu tham số và chọn ngưỡng (phân loại) | `GridSearchCV`, dự báo ngoài mẫu | *(gộp vào bước 4)* |
| 7 | Chấm tập kiểm tra đúng một lần và chẩn đoán | `predict`, `r2_score`, chỉ tiêu phân loại | Mở biến đối chiếu đúng một lần; báo cáo giới hạn |

Ở học có giám sát, ta phải đánh đổi: khóa lại `20%` dữ liệu kiểm tra làm giảm mẫu huấn luyện nhưng đảm bảo trung thực. Hơn nữa, một lần chia ngẫu nhiên vẫn có độ may rủi lớn. Thí nghiệm 300 lần tách khác nhau ở Buổi 4 cho thấy `R²` kiểm tra dao động với trung bình `0,730` và độ lệch chuẩn `0,067`.

Vì thế, bạn chỉ đặt hạt giống ngẫu nhiên (`random_state`) một lần trước khi xem kết quả. Khi so sánh nhiều mô hình, hãy dùng kiểm tra chéo (chia dữ liệu học thành `k` phần, lần lượt `k - 1` phần học và 1 phần chấm) trên cùng một bộ chia fold.

Luôn bọc bộ tiền xử lý bằng `clone()` khi gắn vào nhiều pipeline khác nhau. Nếu dùng chung một biến tiền xử lý, mô hình chạy sau sẽ ghi đè tham số của mô hình trước.
{: .notice--success}

~~~python
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LinearRegression
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
pipe = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LinearRegression())
pipe.fit(X_train, y_train)
~~~

**Lỗi thường gặp:** Điền thiếu, chuẩn hóa, chọn biến hoặc lấy mẫu lại trên toàn bộ dữ liệu trước khi tách train/test. Dùng `X_train.fillna(X_train.median())` trước khi chạy CV làm rò rỉ trung vị giữa các fold. Thử nhiều số `random_state` để chọn điểm cao, hoặc mở tập test nhiều lần để sửa mô hình.
{: .notice--warning}

*Nguồn: Buổi 1, 4, 5, 6, 7*

**Liên hệ:** Là khung xương điều phối toàn bộ Phần 2 (tiền xử lý nằm trong pipeline), Phần 3–4 (huấn luyện mô hình) và Phần 5 (đánh giá, chấm test một lần).

**Từ khóa:** quy trình CRISP-DM, rò rỉ dữ liệu (data leakage), tập huấn luyện (training set), tập kiểm tra (test set), dây chuyền xử lý (pipeline), kiểm tra chéo (cross-validation), chia phân tầng (stratified split), mô hình cơ sở (baseline model).

<details markdown="1">
<summary>Câu hỏi: Vì sao không nên dùng lệnh <code>X_train.fillna(X_train.median())</code> trước khi chạy kiểm tra chéo 5 phần?</summary>

Lệnh này tính trung vị trên toàn bộ tập train, bao gồm cả phần đang đóng vai kiểm tra của từng fold. Nó làm thông tin bị rò rỉ giữa các fold. Đặt <code>SimpleImputer</code> vào pipeline giúp mỗi fold chỉ học trung vị từ phần huấn luyện của riêng nó.

</details>

### 1.3. Tư duy lập trình và hệ sinh thái Python

**Vì sao cần:** Chọn đúng công cụ và viết code sạch giúp bạn tự động hóa tác vụ lặp lại, hạn chế lỗi thủ công.
{: .notice--primary}

Không phải việc nào cũng cần viết code dài. Lựa chọn giữa Excel, kịch bản lệnh (script) và lập trình tùy biến phụ thuộc vào tần suất công việc:

| Tình huống công việc | Lựa chọn phù hợp | Ví dụ thực tế |
| --- | --- | --- |
| Tính toán thống kê một lần, dữ liệu đã sạch | Excel hoặc hàm có sẵn | Tính tuổi trung bình của một file khảo sát duy nhất |
| Lặp lại cùng quy tắc trên nhiều file, nhiều kỳ | Quy trình Excel hoặc script gọi hàm | Mỗi tháng xử lý 10 file khảo sát từ 10 địa phương |
| Cần thử nhiều tiêu chí lọc khác nhau trên cùng nguồn | Hàm tự viết có tham số | Xuất riêng báo cáo nhóm 18–65 tuổi và 21–65 tuổi |

Khi chuyển sang viết Python, bạn cần nắm bốn khái niệm nền tảng:

* **Biến (variable) và kiểu dữ liệu:** Biến chỉ là tên trỏ tới một đối tượng dữ liệu, nên đặt theo kiểu `snake_case`. Các kiểu cơ bản gồm số nguyên (`int`), số thực (`float`), chuỗi (`str`, không sửa trực tiếp), logic (`bool`), thiếu (`None`), danh sách (`list`, truy cập từ vị trí `0`) và từ điển (`dict`, tra theo tên khóa).
* **Điều kiện và vòng lặp:** Dùng `if`, `elif`, `else` để biến quy tắc bằng lời thành nhánh xử lý, và `for` để duyệt từng dòng. Cần phân biệt rõ giá trị "hợp lệ" (như tuổi `0–100`) và "đủ điều kiện phân tích" (như tuổi `18–65`).
* **Hàm (function):** Gom quy tắc vào `def` để tái sử dụng. Tham số (parameter) là tên biến lúc định nghĩa, còn đối số (argument) là giá trị truyền khi gọi. Lệnh `return` trả kết quả để dùng tiếp, khác với `print` chỉ hiện lên màn hình.
* **Kiểm tra giá trị biên (boundary value):** Đừng chỉ thử số đẹp. Hãy thử dữ liệu thiếu (`None`), ngoài khoảng (`-5`, `150`), sát biên (`17`, `18`, `65`, `66`) và danh sách rỗng (`[]`).

Trong sổ tay tương tác (notebook) như Google Colab hay Jupyter, code gõ vào chỉ là bản nháp cho đến khi bấm chạy. Mọi biến tạo ra trong hàm chỉ là biến cục bộ (local variable). Riêng với danh sách (`list`), nếu gán `b = a` hoặc sửa trực tiếp bên trong hàm thì danh sách gốc cũng đổi theo.

~~~python
def phan_loai_tuoi(age, min_age=18, max_age=65):
    if age is None:
        return "Thiếu tuổi"
    if age < 0 or age > 100:
        return "Ngoài khoảng hợp lệ"
    return "Đủ điều kiện" if min_age <= age <= max_age else "Không đủ điều kiện"
print(phan_loai_tuoi(None), phan_loai_tuoi(17), phan_loai_tuoi(18))
~~~

Để làm phân tích dữ liệu, sáu thư viện (package) Python xếp chồng và hỗ trợ nhau như sau:

| Thư viện | Cách import quen thuộc | Vai trò chính | Hàm / đối tượng tiêu biểu |
| --- | --- | --- | --- |
| `numpy` | `import numpy as np` | Nền tảng tính số nhanh trên mảng nhiều chiều (`ndarray`) | `np.array`, `np.mean`, `np.std`, `np.where`, `default_rng` |
| `pandas` | `import pandas as pd` | Xử lý dữ liệu bảng (`DataFrame`, `Series`) như trang tính | `read_csv`, `describe`, `groupby`, `pivot_table`, `concat`, `isna` |
| `matplotlib` | `import matplotlib.pyplot as plt` | Vẽ biểu đồ nền tảng theo khung `Figure` và vùng vẽ `Axes` | `subplots`, `hist`, `boxplot`, `scatter`, `show` |
| `seaborn` | `import seaborn as sns` | Vẽ nhanh biểu đồ thống kê từ `DataFrame` (xây trên `matplotlib`) | `heatmap`, `pairplot`, `kdeplot`, `boxplot(hue=...)` |
| `scipy` | `from scipy import stats` | Phân phối xác suất, kiểm định thống kê và tối ưu số | `stats.norm`, `stats.shapiro`, `stats.ttest_ind`, `stats.pearsonr` |
| `scikit-learn` | `import sklearn` | Học máy và tiền xử lý với giao diện thống nhất | `fit`, `predict`, `transform`, `score`, `clone` |

Đọc kiến trúc từ dưới lên: `numpy` làm nền cho tất cả. `seaborn` đứng trên cả `matplotlib` lẫn `pandas`, còn `scikit-learn` tận dụng `scipy` bên dưới. Đánh đổi khi dùng Python thay Excel là tốn công làm quen ban đầu hơn, nhưng đổi lại dễ tái lập kết quả (reproducibility) và tự động hóa bền vững.

Cùng một phép tính nhưng giá trị mặc định giữa hai thư viện có thể khác nhau. Ví dụ, `np.std()` mặc định chia cho `n` (`ddof=0`), còn `.std()` của `pandas` chia cho `n - 1` (`ddof=1`). Hãy kiểm tra kỹ tham số và phiên bản thư viện đang chạy.
{: .notice--success}

**Lỗi thường gặp:** Gặp `NameError` vì quên chạy ô khai báo biến trước. Gặp `TypeError` vì so sánh `None` với số mà không kiểm tra `is None` trước. Đặt `count = 0` trong vòng lặp khiến biến đếm bị xóa mỗi lượt. Dùng `==` thay vì `is` cho `None`, hoặc gõ lệnh cài nhầm giữa tên gói `scikit-learn` và tên nhập `sklearn`.
{: .notice--warning}

*Nguồn: Buổi 2, 3, 4*

**Liên hệ:** Cung cấp kỹ năng lập trình và bộ công cụ Python cho toàn bộ mục 2.1 (khám phá dữ liệu), 2.2–2.4 (tiền xử lý) cũng như Phần 3–5 (xây dựng và đánh giá mô hình).

**Từ khóa:** biến (variable), hàm (function), tham số (parameter), giá trị biên (boundary value), tái lập kết quả (reproducibility), mảng nhiều chiều (ndarray), bảng dữ liệu (DataFrame), thư viện học máy (scikit-learn).

<details markdown="1">
<summary>Câu hỏi: Vì sao phải viết <code>if age is None</code> trước khi kiểm tra <code>if age &lt; 0 or age &gt; 100</code>?</summary>

Trong Python, so sánh trực tiếp <code>None</code> với số bằng toán tử <code>&lt;</code> hoặc <code>&gt;</code> sẽ báo lỗi <code>TypeError</code> và dừng chương trình. Kiểm tra <code>is None</code> trước giúp tách riêng trường hợp thiếu dữ liệu an toàn.

</details>

## Phần 2. Hiểu dữ liệu, tiền xử lý và tinh gọn không gian biến

### 2.1. Khám phá dữ liệu (EDA) theo lộ trình 9 bước

**Vì sao cần:** Chạy mô hình khi chưa nhìn kỹ dữ liệu dễ dẫn đến kết quả méo mó vì ô thiếu, ngoại lai hay biến trùng.
{: .notice--primary}

Khám phá dữ liệu (exploratory data analysis – EDA) là bước khảo sát đặc điểm cơ bản của bảng trước khi mô hình hóa. Hãy ví EDA như việc bác sĩ khám tổng quát và xem phim X-quang trước khi kê đơn thuốc. Ở một số trường hợp đơn giản, chỉ riêng EDA đã đủ gợi ý quyết định quản lý.

EDA kết hợp hai công cụ song song là thống kê mô tả (descriptive statistics) và trực quan hóa (visualization). Thống kê mô tả tóm tắt dữ liệu thành vài con số như trung bình, trung vị, độ lệch chuẩn hay tương quan. Biểu đồ như histogram, hộp (box plot) hay phân tán (scatterplot) giúp mắt thường thấy cụm, xu hướng và ngoại lai (outlier).

Ba vai trò cốt lõi của EDA trong môn học gồm: hiểu phân bố và giá trị cực đoan; chuẩn bị bước làm sạch như phát hiện ô thiếu và biến tương quan cao; đôi khi thay thế một phần bài toán khi biểu đồ đã tách rõ các nhóm.

Không được chỉ tin vào con số tóm tắt. Trên bộ tứ Anscombe, nhiều bộ dữ liệu có chỉ số thống kê giống nhau nhưng hình dạng lại khác hẳn. Tương tự, giá trị `p-value` từ kiểm định thống kê chỉ là gợi ý phụ, không thay thế việc nhìn đồ thị.

Để khỏi bỏ sót bước quan trọng, hãy đi theo lộ trình 9 bước (có thể bỏ bước không cần hoặc đảo thứ tự):

| Bước | Việc chính | Công cụ / Thư viện | Câu hỏi trả lời |
| --- | --- | --- | --- |
| 1 | Tổ chức bảng dữ liệu | `pandas` (`read_csv`, `isna`, kiểm kiểu) | Dữ liệu đã gọn và đúng kiểu chưa? |
| 2 | Điểm trung tâm | `pandas`, `numpy` (trung bình, trung vị, yếu vị) | Giá trị điển hình là gì? |
| 3 | Độ phân tán | `pandas`, `numpy` (độ lệch chuẩn, khoảng) | Dữ liệu rải rộng đến đâu? |
| 4 | Phân phối | `matplotlib`, `seaborn`, `scipy` (histogram, kiểm chuẩn) | Dữ liệu có mấy đỉnh, có lệch không? |
| 5 | Bảng xoay (pivot table) | `pandas` | Các nhóm khác nhau thế nào? |
| 6 | Ngoại lai | `pandas`, `numpy`, `seaborn` (IQR, box plot) | Có điểm cực đoan làm méo số không? |
| 7 | Quan hệ (dạng số) | `pandas`, `seaborn` (ma trận tương quan, heatmap) | Cặp cột nào biến động cùng nhau? |
| 8 | Quan hệ (dạng hình) | `matplotlib`, `seaborn` (scatterplot, scatter matrix) | Quan hệ có đúng như hệ số tương quan gợi ý? |
| 9 | Nhiều chiều | `pandas`, `matplotlib` (trục song song, Andrews curves) | Biến nào tách các lớp tốt nhất? |

Đừng vẽ biểu đồ theo sở thích; hãy chọn loại đồ thị khớp đúng câu hỏi đang cần trả lời:

| Nhóm | Câu hỏi phân tích | Biểu đồ phù hợp |
| --- | --- | --- |
| Một biến | Dữ liệu phân bố ra sao, có mấy đỉnh? | Biểu đồ tần suất (histogram) |
| Một biến | Có điểm ngoại lai không? Các nhóm khác nhau ra sao? | Biểu đồ hộp (box plot) |
| Một biến | Các lớp chồng lấn nhiều hay ít? | Biểu đồ phân phối |
| Nhiều biến | Hai biến số liên hệ thế nào? | Biểu đồ phân tán (scatterplot) |
| Nhiều biến | Một biến so với nhiều biến cùng thang đo? | Scatter multiple |
| Nhiều biến | Muốn quét nhanh mọi cặp biến? | Ma trận phân tán (scatter matrix) |
| Nhiều biến | Thêm một biến số liên tục qua kích thước điểm? | Biểu đồ bong bóng (bubble chart) |
| Nhiều biến | Gộp tối đa bốn chiều (thêm màu nền và màu điểm)? | Biểu đồ mật độ nền (density chart) |

Với `scipy.stats`, các hàm kiểm định và phân phối thường dùng gồm `stats.norm`, `stats.shapiro`, `stats.ttest_ind`, `stats.pearsonr` và `stats.skew`. Về phía `pandas`, bạn nên kiểm tra thêm tần suất nhãn bằng `value_counts()`, so sánh nhóm bằng `groupby().mean()` và đếm dòng trùng bằng `duplicated().sum()`.

*Đánh đổi:* Dành thời gian vẽ biểu đồ giúp phát hiện sớm dữ liệu bẩn nhưng cần dừng đúng mục tiêu. Riêng biểu đồ bong bóng rất khó đọc khi số điểm quá nhiều.

Hãy cẩn thận với con số trung bình gộp chung: chiều dài cánh hoa trung bình của cả bộ Iris là `3,759 cm`, nhưng con số này không đại diện tốt cho loài nào vì dữ liệu trộn nhiều nhóm tách biệt. Giống như tính thu nhập trung bình của một xóm có cả hộ siêu giàu lẫn sinh viên nghèo vậy.
{: .notice--success}

~~~python
import pandas as pd
df = pd.read_csv("du_lieu.csv")
print(df.isna().sum(), "Trùng:", df.duplicated().sum())
print(df.describe().round(2))
bang_nhom = df.groupby("lop").mean(numeric_only=True)
ma_tran_r = df.corr(numeric_only=True)
~~~

**Lỗi thường gặp:** Chỉ đọc bảng thống kê mô tả mà bỏ qua biểu đồ, dễ rơi vào bẫy như bộ tứ Anscombe. Tin tuyệt đối vào `p-value` thay vì kiểm tra phân phối bằng mắt. Quên kiểm tra ô thiếu, dòng trùng (`duplicated().sum()`) hoặc dùng trung bình gộp trên dữ liệu nhiều cụm.
{: .notice--warning}

*Nguồn: Buổi 3, 4*

**Liên hệ:** Cung cấp chẩn đoán đầu vào cho mục 2.2 (cột nào thiếu, lệch, khác đơn vị), mục 2.3 (nhìn tương quan để xét PCA) và mục 2.4 (phát hiện biến trùng lặp).

**Từ khóa:** khám phá dữ liệu (EDA), thống kê mô tả (descriptive statistics), trực quan hóa (visualization), ngoại lai (outlier), biểu đồ hộp (box plot), biểu đồ phân tán (scatterplot), ma trận tương quan (correlation matrix), bộ tứ Anscombe.

<details markdown="1">
<summary>Câu hỏi: Vì sao không thể chỉ xem trung bình và hệ số tương quan mà bỏ qua biểu đồ?</summary>

Những bộ dữ liệu khác hẳn nhau về hình dạng vẫn có thể cho cùng trung bình, độ lệch chuẩn và tương quan (bộ tứ Anscombe). Vẽ biểu đồ giúp phát hiện ngoại lai, nhiều đỉnh, cụm tách biệt hay quan hệ phi tuyến mà con số dễ che giấu.

</details>

### 2.2. Làm sạch, biến đổi và chuẩn hóa trong Pipeline

**Vì sao cần:** Dữ liệu thô thường thiếu ô, lệch thang đo hoặc ở dạng chữ; xử lý sai cách sẽ làm mô hình lệch hoặc gây rò rỉ dữ liệu.
{: .notice--primary}

Sau khi soi dữ liệu ở EDA, bạn cần biến bảng thô thành ma trận số sạch mà thuật toán đọc được. Các thao tác cốt lõi gồm: xử lý ô thiếu (imputation), nén biến lệch bằng logarit, mã hóa biến nhóm (encoding) và chuẩn hóa thang đo (standardization).

Mỗi bước xử lý học tham số (như trung vị hay độ lệch chuẩn) đều cần đặt vào dây chuyền `ColumnTransformer` và `make_pipeline`. Hãy hình dung `ColumnTransformer` như dây chuyền phân loại đồ ở nhà máy: cột số đi nhánh điền trung vị và chuẩn hóa, cột chữ đi nhánh mã hóa rồi gom lại.

Với ô thiếu, bỏ toàn bộ dòng bằng `df.dropna()` rất đơn giản nhưng dễ mất mẫu; một ví dụ `300` dòng bị tụt còn `261` dòng đầy đủ. Điền bằng `SimpleImputer` trong pipeline giúp giữ dòng và chống rò rỉ giữa các fold. Ngược lại, `X_train.fillna(X_train.median())` chỉ nên dùng khi minh họa nhanh vì nó đã tính gộp cả fold kiểm tra.

Với biến nhóm dạng chữ, `pd.get_dummies(..., drop_first=True)` phù hợp khi thao tác bảng nhanh (bản pandas mới trả `True`/`False`, có thể nối `.astype(float)`). Trong pipeline, hãy dùng `OneHotEncoder(drop="first", handle_unknown="ignore")`: tham số `drop="first"` tránh cộng tuyến hoàn hảo, còn `handle_unknown="ignore"` gán toàn số `0` khi gặp nhãn lạ lúc dự báo.

Cách mã hóa ảnh hưởng rất lớn đến chất lượng mô hình. Ở dữ liệu vỡ nợ Buổi 5–9, coi các cột trạng thái `tt_t9` đến `tt_t4` là biến số cho AUC khoảng `0,715`, nhưng đổi sang biến nhóm lại đẩy AUC CV lên khoảng `0,760`.

Với biến số lệch phải mạnh (như chi tiêu, doanh thu), vài khách chi cực lớn sẽ kéo giãn khoảng cách. Phép lấy logarit đổi góc nhìn từ chênh tuyệt đối sang chênh theo tỷ lệ: từ `100` lên `1.000` và từ `10.000` lên `100.000` đều gấp 10 lần nên có khoảng cách bằng nhau sau log. Log tự nhiên yêu cầu dữ liệu dương; nếu có số `0` không âm, cân nhắc `log1p` và ghi rõ lựa chọn.

Nếu bài toán của bạn cần săn đúng nhóm khách chi số tiền lớn nhất theo giá trị tuyệt đối, đừng máy móc lấy log.

Chuẩn hóa điểm z (z-score) theo công thức `z = (giá_trị − trung_bình) / độ_lệch_chuẩn` (lệnh `StandardScaler()`) đưa mọi cột về trung bình `0`, độ lệch chuẩn `1`. Ví dụ, thu nhập trung bình `20` triệu và độ lệch chuẩn `5` triệu thì mức `30` triệu nhận `z = (30 − 20) / 5 = 2`. Nhớ rằng chuẩn hóa chỉ đổi thang đo chứ không làm phân bố bớt lệch.

Không phải thuật toán nào cũng phản ứng giống nhau với việc chuẩn hóa:

| Thuật toán | Có nên chuẩn hóa? | Lý do và bằng chứng từ bài giảng |
| --- | --- | --- |
| kNN | Rất cần | Tránh biến đơn vị lớn át biến nhỏ; cặp `(500; 40.000 USD)` và `(500; 39.800 USD)` có khoảng cách `200` dù thu nhập chỉ lệch `0,5%`. Dữ liệu vỡ nợ (`k = 50`): AUC tăng từ `0,631` lên `0,738`. |
| Hồi quy Logistic / Lasso | Rất cần | Giúp hội tụ ổn định và trừ phạt công bằng; không chuẩn hóa trên dữ liệu vỡ nợ khiến AUC CV tụt còn `0,647` so với `0,711` khi có chuẩn hóa. |
| Mạng neural (MLP) | Bắt buộc | Chênh thang đo làm gradient descent đi khó; MLP 10 nút đạt AUC `0,592` nếu không chuẩn hóa và `0,760` khi chuẩn hóa. |
| PCA | Tùy ý nghĩa đơn vị | Rất nhạy với đơn vị đo: `PC1` của bộ Wine đổi từ `99,8%` xuống `36,2%` sau chuẩn hóa. |
| K-means (phân cụm) | Cân nhắc kỹ | Chuẩn hóa có thể phóng đại biến nhiễu; trên Iris (cùng đơn vị cm), `ARI` giảm từ `0,73` (gốc) xuống `0,62` (chuẩn hóa). |
| Cây quyết định / Rừng | Không cần | Cây chỉ cắt theo ngưỡng từng biến riêng lẻ nên không phụ thuộc thang đo. |

*Đánh đổi:* Dùng chuẩn hóa và log giúp mô hình dựa vào khoảng cách hay gradient học tốt hơn. Đổi lại, bạn khó đọc ngay chênh lệch gốc và có nguy cơ phóng đại nhiễu nếu mọi biến vốn cùng đơn vị.

Ngoài `SimpleImputer`, `StandardScaler` và `OneHotEncoder`, các lệnh `pandas` hỗ trợ làm sạch bảng gồm `pd.concat([X_train, y_train], axis=1)` (ghép cột theo chỉ số), `.reset_index(drop=True)` (đánh lại chỉ số) và `df.loc[..., ...] = np.nan` (gán ô chỉ định).

~~~python
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import make_pipeline
nhanh_so = make_pipeline(SimpleImputer(strategy="median"), StandardScaler())
nhanh_chu = OneHotEncoder(drop="first", handle_unknown="ignore")
tien_xu_ly = ColumnTransformer([("so", nhanh_so, cot_so), ("chu", nhanh_chu, cot_chu)])
~~~

**Lỗi thường gặp:** Gọi `fillna` hay `StandardScaler` trên toàn bảng trước khi tách train/test gây rò rỉ dữ liệu. Quên `handle_unknown="ignore"` khiến mô hình báo lỗi khi gặp nhóm mới. Bỏ sót cột khi khai báo `ColumnTransformer` (cột không liệt kê sẽ bị tự động bỏ). Tưởng chuẩn hóa biến phân bố lệch thành phân bố chuẩn, hoặc lấy log trực tiếp cho cột chứa số `0`.
{: .notice--warning}

*Nguồn: Buổi 4, 5, 6, 7, 8, 9, 10*

**Liên hệ:** Tiếp nhận chẩn đoán từ mục 2.1; là tiền đề kỹ thuật cho mục 2.3 (PCA), 2.4 (chọn biến Lasso/mô hình nhạy thang đo), Phần 3 và Phần 4.

**Từ khóa:** điền giá trị thiếu (imputation), chuẩn hóa (standardization), điểm z (z-score), mã hóa one-hot (one-hot encoding), biến đổi logarit (log transform), biến lệch phải (right-skewed), `ColumnTransformer`, `SimpleImputer`.

<details markdown="1">
<summary>Câu hỏi: Chuẩn hóa bằng <code>StandardScaler</code> có làm biến chi tiêu lệch phải trở nên đối xứng không?</summary>

Không. Chuẩn hóa chỉ trừ trung bình và chia độ lệch chuẩn nên chỉ đổi thang đo; hình dạng phân bố lệch phải vẫn giữ nguyên. Muốn nén phần đuôi dài phải cân nhắc biến đổi logarit trước khi chuẩn hóa.

</details>

### 2.3. Giảm số chiều không giám sát bằng PCA

**Vì sao cần:** Khi bảng có nhiều cột số tương quan nhau, biểu diễn bằng ít trục hơn giúp vẽ bản đồ trực quan và gom gọn biến thiên chung.
{: .notice--primary}

Phân tích thành phần chính (principal component analysis – PCA) là kỹ thuật học không giám sát biến nhiều cột số thành ít biến mới gọi là thành phần chính (principal component – PC). Hãy tưởng tượng bạn chiếu bóng một chiếc ghế 3D lên tường 2D sao cho cái bóng hiện rõ dáng ghế nhất. Cái bóng mất chiều sâu nhưng vẫn giữ được phần lớn thông tin hình dáng.

Vì sao cần giảm chiều? Trên bộ `Wholesale` (`440` khách, `6` khoản chi), xem từng cặp cần tới `15` biểu đồ phân tán. Trong không gian càng nhiều chiều, dữ liệu càng thưa và khoảng cách càng khó diễn giải.

PCA hoạt động bằng cách tìm hướng trải rộng nhất (phương sai lớn nhất) đi qua tâm đám mây điểm. Trục đầu `PC1` tối thiểu hóa tổng bình phương khoảng cách vuông góc từ mọi điểm đến trục. Trục `PC2` buộc phải vuông góc với `PC1` trong phần không gian còn lại, và tiếp tục như vậy.

Trên dữ liệu dùng để fit, các thành phần chính có ba tính chất:

* Tương quan Pearson giữa mọi cặp PC bằng `0` (dù chúng vẫn có thể liên hệ phi tuyến).
* Các PC xếp theo phương sai giảm dần.
* Mỗi PC là tổ hợp tuyến tính có trọng số của toàn bộ biến đầu vào.

Trong `scikit-learn`, PCA tự trừ trung bình mỗi cột trước khi tìm trục. Nếu ghép thêm `StandardScaler` trước PCA, thuật toán sẽ tìm trục từ ma trận tương quan thay vì ma trận hiệp phương sai gốc.

Lấy ví dụ hai cột `Grocery` và `Detergents_Paper` đã log và chuẩn hóa (tương quan `0,796`). Giữ riêng trục `PC1` đã bảo toàn `89,8%` phương sai và chỉ làm mất `10,2%` thông tin.

Khi nào PCA hữu ích, khi nào không?

* **Rất hữu ích:** Nhiều biến tương quan mạnh chia sẻ yếu tố chung, như nhóm `Milk`, `Grocery`, `Detergents_Paper` (tương quan `0,68–0,80` sau log).
* **Ít hữu ích:** Các biến đã chuẩn hóa có tương quan gần `0`, khiến phương sai trải đều và bạn vẫn phải giữ gần đủ số PC.
* **Dễ bị đánh lừa:** Chưa chuẩn hóa khi hai biến không tương quan có phương sai `9` và `1`, `PC1` vẫn giữ `90%` phương sai chỉ vì chạy theo biến có độ lớn áp đảo.

Đổi đơn vị làm xoay hẳn hướng PCA nếu quên chuẩn hóa. Trên dữ liệu `Wholesale`, chia cột `Fresh` cho `1.000` mà giữ nguyên các cột khác khiến `PC1` nhảy sang bám theo `Grocery` và `Milk`.

Để chọn số trục `k`, hãy kết hợp biểu đồ scree (scree plot), tỷ lệ phương sai tích lũy và mục tiêu sử dụng. Quy tắc Kaiser giữ các trục có giá trị riêng (eigenvalue) của ma trận tương quan lớn hơn `1`. Nếu dùng `StandardScaler`, ngưỡng tương đương trên giá trị riêng mà `PCA` trả về là `n / (n − 1)`.

Dưới đây là kết quả PCA trên 6 khoản chi của `Wholesale` sau khi lấy log và chuẩn hóa:

| Thành phần | Giá trị riêng | Tỷ lệ giải thích | Tích lũy |
| --- | --- | --- | --- |
| PC1 | `2,645` | `44,0%` | `44,0%` |
| PC2 | `1,631` | `27,1%` | `71,1%` |
| PC3 | `0,647` | `10,8%` | `81,9%` |
| PC4 | `0,610` | `10,1%` | `92,0%` |
| PC5 | `0,295` | `4,9%` | `96,9%` |
| PC6 | `0,185` | `3,1%` | `100%` |

Hai trục đầu vượt ngưỡng Kaiser và giữ `71,1%` phương sai; cần `3` trục để vượt `80%` và `4` trục để vượt `90%`. Dựa vào hệ số tải (loadings) lớn nhất để đặt tên: `PC1` nghiêng về `Milk`, `Grocery`, `Detergents_Paper`; `PC2` nghiêng về `Fresh`, `Frozen`, `Delicassen`. Tọa độ chiếu của từng khách trên trục mới gọi là điểm thành phần.

Đừng nhầm PCA với phân cụm K-means:

| Tiêu chí | PCA | K-means |
| --- | --- | --- |
| Câu hỏi chính | Mô tả khách bằng ít tọa độ hơn được không? | Gom khách thành các nhóm tương tự ra sao? |
| Mục tiêu | Giữ nhiều phương sai nhất | Giảm tổng bình phương khoảng cách đến tâm cụm |
| Đầu ra | Tọa độ điểm trên các thành phần | Nhãn cụm và các tâm cụm |
| Tham số chính | `k` là số thành phần | `K` là số cụm |

*Đánh đổi:* PCA nén chiều gọn và tránh cộng tuyến nhưng khó đặt tên hơn biến gốc, đồng thời vẫn phải thu thập đủ mọi biến gốc lúc dự báo. Do không dùng biến mục tiêu, hướng phương sai lớn chưa chắc hữu ích cho dự báo; trên dữ liệu vỡ nợ `20` biến, `10` thành phần PCA chỉ đạt AUC `0,707`, thấp hơn `3` biến chọn tiến (`0,714`).

~~~python
import numpy as np
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
X_log = np.log(X_duong)
pipe_pca = make_pipeline(StandardScaler(), PCA(n_components=2))
diem_pc = pipe_pca.fit_transform(X_log)
print(pipe_pca["pca"].explained_variance_ratio_.round(3))
~~~

**Lỗi thường gặp:** Đưa mã nhóm lưu dạng số (như `Channel`, `Region`) vào PCA. Quên chuẩn hóa khi khác đơn vị đo hoặc quên lấy log khi phân phối lệch mạnh. Tưởng hai PC có tương quan Pearson bằng `0` thì hoàn toàn độc lập. Coi phương sai lớn là tín hiệu tốt dù nhiễu đo lường cũng tạo ra phương sai lớn.
{: .notice--warning}

*Nguồn: Buổi 7, 8, 9*

**Liên hệ:** Nhận đầu vào đã xử lý từ mục 2.2; bổ sung cho mục 4.1 (giữ `2` trục PCA để vẽ cụm K-means); đối lập và có thể thay thế bằng mục 2.4 khi cần giữ tên biến gốc.

**Từ khóa:** phân tích thành phần chính (PCA), giảm số chiều (dimensionality reduction), thành phần chính (principal component), phương sai (variance), giá trị riêng (eigenvalue), quy tắc Kaiser, biểu đồ scree (scree plot), hệ số tải (loading).

<details markdown="1">
<summary>Câu hỏi: Vì sao 10 thành phần PCA từ 20 biến nợ thẻ vẫn có AUC thấp hơn chỉ 3 biến chọn tiến?</summary>

PCA là học không giám sát nên chỉ gom hướng có phương sai đầu vào lớn nhất mà không nhìn nhãn vỡ nợ. Hướng biến thiên mạnh nhất có thể không liên quan nhiều đến rủi ro trả nợ, trong khi chọn tiến trực tiếp tối ưu khả năng dự báo nhãn.

</details>

### 2.4. Lựa chọn biến (Feature Selection) có giám sát

**Vì sao cần:** Dùng ít biến gốc nhưng đủ thông tin giúp mô hình gọn nhẹ, dễ giải trình, giảm chi phí lưu trữ và hạn chế rủi ro pháp lý.
{: .notice--primary}

Lựa chọn biến (feature selection) là giữ lại một tập con các biến gốc và bỏ phần còn lại sao cho chất lượng dự báo không giảm đáng kể. Hãy so với PCA qua hình ảnh cuộc thi có một suất duy nhất: chọn biến là cử cá nhân giỏi nhất đi thi, còn PCA là lập cả đội tuyển rồi gửi suất đó.

Dùng hết mọi biến sẵn có không phải ý hay vì năm lý do:

* **Biến trùng lặp:** Ít thêm thông tin mới nhưng gây đa cộng tuyến (multicollinearity), làm hệ số hồi quy bất ổn.
* **Biến vô ích:** Dễ khiến mô hình học vẹt theo nhiễu (quá khớp – overfitting), nhất là khi ít dòng nhiều cột.
* **Chi phí:** Cột nào cũng tốn công thu thập, làm sạch, lưu trữ và kiểm soát chất lượng.
* **Khả năng giải thích:** Mô hình `3` biến dễ trình bày với quản lý hơn mô hình `23` biến.
* **Pháp lý và đạo đức:** Giữ ít thông tin cá nhân hơn giúp giảm trách nhiệm bảo vệ dữ liệu.

So sánh nhanh chọn biến với PCA:

| Tiêu chí | Chọn biến (Feature Selection) | PCA (Mục 2.3) |
| --- | --- | --- |
| Kết quả đầu ra | Một tập con biến gốc | Các biến mới là tổ hợp tuyến tính |
| Dùng biến mục tiêu `y` | Thường có | Không |
| Còn phải thu thập đủ biến gốc? | Không, với biến đã bỏ | Thường có |
| Mức độ dễ giải thích | Dễ, vì giữ tên biến gốc | Khó hơn, phải đặt tên thành phần |

Quy trình chuẩn trên dữ liệu thẻ tín dụng (`10.000` khách, `~22%` vỡ nợ, `23` biến ban đầu) đi qua bốn bước rồi đặt chung lên một bảng so sánh:

1. **Sàng lọc nghiệp vụ:** Trước khi chạy thuật toán, hỏi biến nào được phép và khả dụng; bộ `23` biến được lọc còn `20` biến.
2. **Nhóm lọc (Filter):** Chấm điểm riêng từng biến trước khi huấn luyện (ví dụ thông tin tương hỗ – mutual information). Nhanh nhưng dễ giữ nhiều biến trùng nhau vì không xét các biến cùng lúc.
3. **Nhóm bao bọc (Wrapper):** Thử từng bộ biến bằng chính mô hình (như chọn tiến – forward selection hoặc loại lùi – backward elimination qua `SequentialFeatureSelector`). Cách làm "tham lam" (greedy) chọn bước tốt nhất tại chỗ, nên không bảo đảm tối ưu toàn cục.
4. **Nhóm nhúng (Embedded):** Mô hình tự loại biến khi học, như hồi quy Logistic phạt L1 (Lasso) hay cây quyết định tự chọn biến lúc tách nhánh.

Hãy hình dung một đội bóng: lọc giống chấm bài chạy bền riêng từng người; bao bọc giống cho đá thử từng đội hình xem ai hợp cạ; nhúng giống huấn luyện viên tự cho cầu thủ mờ nhạt dự bị trong lúc tập chiến thuật.

Ví dụ điển hình về lợi thế xét phối hợp của nhóm bao bọc trên dữ liệu vỡ nợ:

| Vòng | Biến thêm vào | Số biến | AUC (CV 5 phần) |
| --- | --- | --- | --- |
| 1 | `tt_t9` | 1 | `0,687` |
| 2 | `han_muc` | 2 | `0,709` |
| 3 | `tt_t7` | 3 | `0,714` |

Cột `han_muc` chỉ đứng hạng `12` khi chấm riêng nhưng lại vào đội hình sớm vì mang thông tin mới mà `tt_t9` chưa có. Ngược lại, `tt_t8` đứng hạng `2` riêng lẻ nhưng bị bỏ qua vì trùng nhiều với `tt_t9`. Sau biến thứ ba, AUC gần đi ngang (`0,714` đến `0,716`), nên ta dừng ở `3` biến theo nguyên tắc đơn giản. Ngưỡng dừng quyết định rất lớn: ví dụ loại lùi trên dữ liệu Boston của Kotu giữ `3` biến nếu chấp nhận giảm `10%` (`R² = 0,678`), nhưng giữ `8` biến nếu chỉ cho giảm `5%` (`R² = 0,812`).

Ở nhóm nhúng Lasso (`LogisticRegression` phạt L1), tham số `C` điều khiển độ phạt: **`C` càng nhỏ, phạt càng nặng và càng ít biến được giữ** (ngược chiều với `alpha` ở Ridge/Lasso thông thường). Phải chuẩn hóa trước để trừ điểm công bằng.

Quy tắc đơn giản do môn học minh họa để chọn `C` là lấy `C` nhỏ nhất mà AUC không tụt quá một độ lệch chuẩn so với đỉnh. Trên dữ liệu vỡ nợ, đỉnh ở `C = 1` (`0,712`, độ lệch chuẩn `0,013`), ngưỡng chấp nhận là `0,699`, nên chọn `C = 0,005` (giữ `5` biến: `tt_t9`, `tt_t7`, `tt_t8`, `han_muc`, `tt_t5`, AUC `0,711`). Vì phạt L1 co nhỏ hệ số, ta có thể ước lượng lại Logistic không phạt trên các biến đã chọn (AUC `0,711`, `4–5` biến tùy fold).

Lưu ý quan trọng: vì `C` và số biến đều được nhìn trên CV tập train, các điểm AUC báo cáo có thể hơi lạc quan so với thực tế.

Để so sánh công bằng các cách chọn biến, phải giữ nguyên mô hình, thước đo và cách chia dữ liệu (`CV 5 phần` trên `8.000` khách train, khóa `2.000` khách test):

| Bộ biến | Số biến | AUC trung bình | Độ lệch chuẩn |
| --- | --- | --- | --- |
| Mốc dưới: chỉ `tt_t9` | 1 | `0,687` | `0,014` |
| Đủ biến gốc | 23 | `0,714` | `0,011` |
| Sau sàng lọc nghiệp vụ | 20 | `0,712` | `0,013` |
| Lọc (mutual information) | 5 | `0,702` | `0,015` |
| Bao bọc (chọn tiến) | 3 | `0,714` | `0,015` |
| Nhúng (Lasso) | 4–5 | `0,711` | `0,012` |

Đừng vội chọn phương pháp chỉ vì nhỉnh vài phần nghìn; hãy xem độ ổn định qua `5` phần CV để tách biến lõi ổn định khỏi biến có thể thay thế:

| Biến | Lọc (5 biến) | Bao bọc (3 biến) | Nhúng (Lasso) |
| --- | --- | --- | --- |
| `han_muc` | `0/5` | `5/5` | `5/5` |
| `tt_t9` | `5/5` | `5/5` | `5/5` |
| `tt_t7` | `5/5` | `5/5` | `5/5` |
| `tt_t8` | `5/5` | `0/5` | `5/5` |

*Khi nào dùng?* Nếu có rất nhiều biến cần sơ lọc nhanh, bắt đầu bằng Lọc. Nếu có vài chục biến cần bộ gọn cho một mô hình cụ thể, chọn Bao bọc. Nếu mô hình có sẵn cơ chế loại biến, ưu tiên Nhúng; bạn cũng có thể nối tiếp cả ba bước sau sàng lọc nghiệp vụ.

*Đánh đổi:* Bao bọc tốn thời gian chạy và gắn chặt với mô hình đã chọn; nhúng chạy gọn nhưng phụ thuộc quy tắc chọn ngưỡng phạt. Còn phương pháp SHAP (dựa trên điểm Shapley từ lý thuyết trò chơi) chỉ giải thích dự báo của mô hình chứ không chỉ ra nhân quả ngoài đời; nếu dùng SHAP gợi ý bỏ biến, bạn vẫn cần huấn luyện lại và đo bằng CV.

~~~python
from sklearn.feature_selection import SequentialFeatureSelector
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
bo_chon = SequentialFeatureSelector(LogisticRegression(max_iter=5000), n_features_to_select=3, direction="forward", scoring="roc_auc", cv=3)
pipe = Pipeline([("chuan", StandardScaler()), ("chon", bo_chon), ("mh", LogisticRegression(max_iter=5000))])
print(cross_val_score(pipe, X_train, y_train, cv=5, scoring="roc_auc").mean())
~~~

**Lỗi thường gặp:** Chọn biến trên toàn bảng trước khi chạy kiểm tra chéo (thử trên dữ liệu toàn nhiễu cho AUC ảo `0,86`, đặt trong pipeline trả về `0,49` trung thực). Quên chuẩn hóa trước Lasso hoặc nhầm chiều tham số `C`. Bỏ sót biến bổ trợ vì chỉ chấm từng biến riêng, hoặc tưởng SHAP chứng minh được nhân quả. Coi nhẹ khâu mã hóa biến ban đầu khi chọn biến.
{: .notice--warning}

*Nguồn: Buổi 4, 5, 8, 9*

**Liên hệ:** Tiếp nối mục 2.2 (chạy trong pipeline đã chuẩn hóa); thay thế mục 2.3 (PCA) khi cần giữ tên biến gốc và bớt chi phí thu thập; bàn giao bộ biến gọn cho Phần 3 và lưu ý SHAP cho mục 5.3.

**Từ khóa:** lựa chọn biến (feature selection), lọc (filter), bao bọc (wrapper), nhúng (embedded), chọn tiến (forward selection), loại lùi (backward elimination), đa cộng tuyến (multicollinearity), điều chuẩn (regularization), thông tin tương hỗ (mutual information), giá trị Shapley (SHAP).

<details markdown="1">
<summary>Câu hỏi: Vì sao một biến chấm riêng điểm thấp vẫn có thể được chọn tiến lấy rất sớm?</summary>

Phương pháp lọc chỉ nhìn sức dự báo riêng lẻ từng biến, còn chọn tiến xem biến đó bổ sung thêm được gì cho các biến đã có. Ví dụ cột <code>han_muc</code> chỉ hạng 12 riêng lẻ nhưng được chọn ngay sau <code>tt_t9</code> vì cung cấp thông tin khác biệt thay vì lặp lại lịch sử trả nợ.

</details>

## Phần 3. Mô hình hóa học có giám sát

### 3.1. Hồi quy và điều chuẩn (OLS, Ridge, Lasso)

**Vì sao cần:** Hồi quy không phạt dễ học thuộc nhiễu khi có nhiều biến hoặc biến tương quan mạnh, làm sai số ngoài mẫu tăng vọt.
{: .notice--primary}

Hồi quy (regression) giải bài toán học có giám sát khi biến mục tiêu `y` là con số liên tục. Mốc tham chiếu đơn giản nhất là hồi quy bình phương tối thiểu thường (ordinary least squares – OLS) qua `LinearRegression()`. Trên tập huấn luyện, OLS có hệ số chặn nên tổng phần dư bằng `0` và `ESS/TSS = 1 − RSS/TSS`.

Những tính chất đẹp đó thường biến mất khi sang tập kiểm tra. Xem ví dụ ba quan sát kiểm tra của Kotu (`TSS = 0,26`) dưới đây:

| Mô hình kiểm tra | `RSS` | `R² = 1 − RSS/TSS` | `r²(y, ŷ)` |
| --- | --- | --- | --- |
| Dự báo của sách | `0,20` | `0,23` | `0,88` |
| Giả định lệch cao đều `0,4` | `0,48` | `−0,85` | `1,00` |

Dù xếp đúng thứ tự tuyệt đối (`r² = 1,00`), mô hình bị lệch vẫn cho `R²` âm. Do đó, bạn phải đánh giá bằng dữ liệu mới chưa dùng để học.

Khi quan hệ giữa biến đầu vào và đầu ra bị cong, ta thêm bình phương và tích chéo bằng `PolynomialFeatures(bac, include_bias=False)`. Tham số `include_bias=False` bỏ cột toàn số `1` vì mô hình tự học hệ số chặn. Với 7 biến gốc, bậc `1`, `2`, `3` tạo ra lần lượt `7`, `35` và `119` cột.

Càng thêm bậc, mô hình càng dễ rơi vào đánh đổi giữa độ chệch (bias) và phương sai (variance). Hãy hình dung học sinh ôn thi: học thuộc lòng từng đáp án cũ giống quá khớp (overfitting), còn học sơ sài không nắm quy luật giống chưa khớp (underfitting).

| Trạng thái mô hình | Điểm huấn luyện | Điểm kiểm tra | Vấn đề chính |
| --- | --- | --- | --- |
| Quá đơn giản (underfit) | Thấp | Thấp, sát điểm huấn luyện | Chệch cao, bỏ sót quy luật |
| Quá phức tạp (overfit) | Cao | Tụt hẳn dưới điểm huấn luyện | Phương sai cao, bám nhiễu |
| Cân bằng | Cao | Sát điểm huấn luyện | Khái quát tốt trên dữ liệu mới |

Cần cẩn thận với từ *bias*: kinh tế lượng gọi đó là độ chệch ước lượng hệ số `β`. Học máy hiểu *bias* là sai số dự báo có hệ thống, và chấp nhận chệch nhẹ nếu giảm sai số ngoài mẫu. Một ước lượng chệch ở mẫu nhỏ vẫn có thể nhất quán (consistency) khi mẫu đủ lớn và mức phạt giảm hợp lý.

Điều chuẩn (regularization) thêm mức phạt vào hàm sai số để giữ mô hình gọn và ổn định hơn. Ví von với ngân sách đội dự án: phạt giống quy định giới hạn quỹ thưởng để không ai nhận phần quá chênh.

* **Ridge (phạt L2):** Phạt theo tổng **bình phương** hệ số qua `Ridge(alpha=10)` (mặc định `alpha = 1.0`). Cách này giữ lại các biến nhưng co nhỏ hệ số, hữu ích khi biến bị đa cộng tuyến (tương quan mạnh).
* **Lasso (phạt L1):** Phạt theo tổng **giá trị tuyệt đối** hệ số qua `Lasso(alpha=1)` (mặc định `alpha = 1.0`). Cách này có thể ép hệ số biến ít hữu ích về đúng `0`, phù hợp khi muốn lọc ra bộ biến tối thiểu.

Tham số `alpha` trong Ridge và Lasso càng lớn thì phạt càng mạnh, hệ số co càng sâu. Điểm này ngược chiều với tham số `C` trong `LogisticRegression` ở mục 3.2.

Khi quan hệ phi tuyến phức tạp, bạn cũng có thể đối chiếu với rừng ngẫu nhiên hồi quy (`RandomForestRegressor`). Mô hình cơ sở luôn là đoán bằng giá trị trung bình của tập huấn luyện.

Giao diện chung của `scikit-learn` gồm `fit`, `predict`, `score` và `clone`. Sau khi fit, lấy hệ số qua `coef_` và hệ số chặn qua `intercept_` (trong pipeline gọi `p[-1].coef_`). Ba chỉ tiêu phổ biến gồm `r2_score`, `mean_absolute_error` (MAE, cùng đơn vị `y`) và `mean_squared_error` (RMSE là căn bậc hai).

*Khi nào dùng và đánh đổi:* Dùng OLS làm mốc dễ giải thích khi ít biến và ít đa cộng tuyến. Chuyển sang Ridge khi nhiều biến tương quan cần giữ đủ, hoặc Lasso khi cần bỏ bớt biến. Đánh đổi là hệ số bị co lại nên không còn diễn giải như hệ số nhân quả không chệch.

Dùng `GridSearchCV` với lưới `alpha` dạng lũy thừa của 10 để dò tham số bằng kiểm tra chéo. Nếu `best_params_` nằm ngay rìa lưới (như `0,01` nhỏ nhất), hãy mở rộng lưới về phía đó.
{: .notice--success}

~~~python
from sklearn.linear_model import Ridge
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import GridSearchCV, KFold
cv = KFold(n_splits=5, shuffle=True, random_state=42)
pipe = make_pipeline(PolynomialFeatures(2, include_bias=False), StandardScaler(), Ridge())
gs = GridSearchCV(pipe, {"ridge__alpha": [0.01, 0.1, 1, 10, 100]}, cv=cv, scoring="r2")
gs.fit(X_train, y_train)
~~~

**Lỗi thường gặp:** Quên chuẩn hóa biến trước Ridge và Lasso làm phạt nặng sai đơn vị. Nhầm `alpha` với `C` (nghĩ `alpha` nhỏ là phạt mạnh). Dùng `r²` tương quan thay cho `R² = 1 − RSS/TSS` hoặc tin `R²` trong mẫu. Quên bọc `clone()` cho tiền xử lý khi ghép nhiều pipeline, khiến mô hình sau ghi đè mô hình trước.
{: .notice--warning}

*Nguồn: Buổi 1, 4, 9; ghi âm Buổi 5*

**Liên hệ:** Mở rộng tư duy dự báo từ mục 1.1; cung cấp nền tảng điều chuẩn trực tiếp cho mục 2.4 (Lasso nhúng), mục 3.2 (Logistic phạt L1/L2) và mục 3.3 (`alpha` ở MLP).

**Từ khóa:** hồi quy tuyến tính (OLS), hồi quy đa thức (polynomial regression), điều chuẩn (regularization), phạt L2 (Ridge), phạt L1 (Lasso), đánh đổi chệch–phương sai (bias–variance tradeoff), quá khớp (overfitting), chưa khớp (underfitting), nhất quán (consistency).

<details markdown="1">
<summary>Câu hỏi: Vì sao một mô hình có tương quan <code>r²(y, ŷ) = 1,00</code> trên tập kiểm tra vẫn có thể cho <code>R²</code> âm?</summary>

Hệ số <code>r²</code> chỉ đo mức độ cùng chiều tuyến tính nên không phạt việc đoán lệch hằng số về một phía. Ngược lại, <code>R² = 1 − RSS/TSS</code> so sai số thực tế với mô hình đoán bằng trung bình; nếu đoán lệch đều khiến <code>RSS</code> lớn hơn <code>TSS</code> thì <code>R²</code> bị âm.

</details>

### 3.2. Phân loại truyền thống và tổ hợp cây

**Vì sao cần:** Dữ liệu kinh doanh thường có nhãn rời rạc (như vỡ nợ hay không), đòi hỏi mô hình xuất điểm rủi ro phù hợp cả độ chính xác lẫn nhu cầu giải trình.
{: .notice--primary}

Mọi mô hình phân loại (classification) trong môn thực hiện theo hai bước cốt lõi trước khi chấm hậu quả. Trước hết, mô hình xuất điểm số (score) như xác suất hay tỷ lệ phiếu bầu. Sau đó, người phân tích so score với ngưỡng (threshold) để gán nhãn dương tính hoặc âm tính.

Khác phần mềm kinh tế lượng mặc định cắt ở `0,5`, người làm khoa học dữ liệu được quyền chỉnh ngưỡng. Ở dữ liệu thẻ tín dụng minh họa (`10.000` khách, `22,12%` vỡ nợ), lớp dương tính được quy ước là "vỡ nợ".

Mô hình cơ sở `DummyClassifier(strategy="prior")` luôn đoán không vỡ nợ vẫn đúng `77,88%` tổng thể (accuracy), nhưng không bắt được ai vỡ nợ (recall `0%`, ROC AUC `0,5`). Vì vậy, mọi mô hình thật cần vượt mốc cơ sở bằng các chỉ tiêu phù hợp thay vì chỉ nhìn accuracy.

Hồi quy Logistic cộng các biến có trọng số rồi đưa qua hàm chữ S để trả xác suất từ `0` đến `1`. Trong `scikit-learn`, `LogisticRegression()` mặc định **có phạt L2 với `C = 1`** (`C` càng nhỏ phạt càng mạnh), nên hệ số khác với logit trong Stata/R. Muốn bỏ phạt hãy đặt `C=np.inf`, phạt L1 dùng `penalty="l1", solver="liblinear"`, hoặc cân lớp hiếm bằng `class_weight="balanced"`.

Thuật toán `k` hàng xóm gần nhất (k-nearest neighbors – kNN) hoạt động theo ý tưởng "ngưu tầm ngưu". Nó tìm `k` khách cũ gần khách mới nhất theo khoảng cách (như Euclid, Manhattan) rồi lấy tỷ lệ phiếu làm score. Ví dụ đời thường là gợi ý sản phẩm trên Shopee bằng cách nhìn nhóm người mua giống bạn nhất.

Vì chỉ lưu bảng dữ liệu mà không học công thức, kNN được gọi là bộ học lười (lazy learner). Nếu quên chuẩn hóa trên dữ liệu vỡ nợ, biến đơn vị lớn áp đảo biến nhỏ; khi chuẩn hóa, AUC của kNN tăng từ `0,631` lên `0,738`. Nên chọn `k` lẻ ở vùng phẳng trên đồ thị kiểm tra chéo (`k = 1` dễ bám nhiễu, `k` quá lớn biến thành đoán số đông).

Cây quyết định (decision tree) đặt chuỗi câu hỏi có/không từ nút gốc qua nút nhánh đến nút lá. Tại mỗi nút, thuật toán tham lam chọn cách cắt giảm độ hỗn loạn (Gini hoặc Entropy) nhiều nhất để nhóm ngày càng thuần (pure). Ví dụ trong sách Kotu, nếu `90%` người trên 40 tuổi đăng ký tập gym thì nhánh đó thuần `90%`.

Cây dễ đọc thành luật "nếu – thì" để giải trình hồ sơ, nhưng rất nhạy với thay đổi nhỏ của dữ liệu. Nếu để mọc tự do, cây ở dữ liệu vỡ nợ đạt AUC `1,000` trên tập học nhưng chỉ `0,610` trên dữ liệu mới. Bạn cần chống quá khớp bằng cắt tỉa trước (giới hạn độ sâu, cỡ lá tối thiểu) hoặc cắt tỉa sau (tỉa ngược từ cây lớn để tránh bỏ sót biến tầng sâu).

Tổ hợp mô hình (ensemble) khắc phục điểm yếu của một cây đơn bằng "hội đồng chuyên gia". Hội đồng chỉ hiệu quả khi từng cây tốt hơn đoán mò (sai dưới `50%`) và các cây đủ đa dạng (sai khác chỗ nhau). Có bốn cách tạo đa dạng: khác thuật toán, đổi siêu tham số, lấy mẫu dòng có hoàn lại (bootstrap) và đổi tập biến.

* **Bagging (bootstrap aggregating):** Rút nhiều mẫu có hoàn lại (mỗi mẫu thường chứa khoảng `63,2%` dòng gốc; phần còn lại là out-of-bag). Mỗi mẫu học một cây sâu độc lập trên toàn bộ biến rồi bỏ phiếu song song để giảm **phương sai cao**. Hạn chế là nếu một biến quá mạnh, mọi cây dễ cắt theo biến đó trước và trở nên na ná nhau.
* **Random Forest (rừng ngẫu nhiên):** Thêm tầng ngẫu nhiên thứ hai vào Bagging: mỗi nút cắt chỉ được xét tập con ngẫu nhiên `D` biến (như căn bậc hai tổng số biến). Cách này giống phép thử độ vững (robustness) trong kinh tế lượng để phá thế độc tôn của biến mạnh. Trên dữ liệu vỡ nợ, AUC tăng nhanh từ `10` cây (`0,743`) lên `50` cây (`0,766`) rồi dần bão hòa ở `200` (`0,769`)–`400` cây (`0,770`).
* **Boosting:** Khác hai cách song song trên, Boosting ghép nối tiếp nhiều **cây nông** sao cho cây sau sửa phần lỗi cây trước còn sót. Ví von như duyệt hồ sơ qua chuyên viên, trưởng phòng rồi giám đốc. Cách này chủ yếu chữa **độ chệch cao**, nhưng chạy tuần tự nên khó song song hóa và nhạy khi nhãn nhiều nhiễu.

Máy vectơ hỗ trợ (support vector machine – SVM, phần tự học trong môn) tìm ranh giới tách hai nhóm sao cho lề rộng nhất. Khi gặp quan hệ cong, SVM dùng hàm nhân (kernel) để uốn ranh giới, nhưng càng khó diễn giải hơn.

Dưới đây là bảng đối chiếu bảy thuật toán phân loại chính trong môn học:

| Thuật toán | Cơ chế | Cần chuẩn hóa? | Ưu điểm | Nhược điểm | Tham số chính | Lớp scikit-learn |
| --- | --- | --- | --- | --- | --- | --- |
| Hồi quy Logistic | Cộng biến có trọng số rồi qua hàm sigmoid ra xác suất | Rất cần | Dễ giải thích dấu hệ số, chạy nhanh, làm mốc tốt | Khó tự bắt phi tuyến nếu không tạo hoặc mã hóa biến | `C`, `penalty`, `class_weight` | `LogisticRegression` |
| kNN | Bỏ phiếu từ `k` khách cũ gần nhất theo khoảng cách | Bắt buộc | Dễ hiểu ý tưởng, tự xử lý phi tuyến cục bộ | Dự đoán chậm trên dữ liệu lớn, nhạy biến vô ích | `n_neighbors` (`k`), khoảng cách | `KNeighborsClassifier` |
| Cây quyết định | Chuỗi câu hỏi có/không để chia thành nhóm thuần hơn | Không | Đọc được thành luật "nếu – thì", tự chọn biến | Nhạy dữ liệu, dễ quá khớp nếu không cắt tỉa | Độ sâu tối đa, số dòng tối thiểu mỗi lá | `DecisionTreeClassifier` |
| Bagging | Nhiều cây sâu học song song trên mẫu bootstrap, đủ biến | Không | Ổn định hơn cây đơn, giảm phương sai | Các cây dễ giống nhau nếu có biến quá mạnh | Số cây, tỷ lệ dòng bootstrap | `BaggingClassifier` |
| Random Forest | Bagging cộng chọn ngẫu nhiên tập con biến ở mỗi nút | Không | Mặc định tin cậy cho dữ liệu bảng, hiếm quá khớp khi tăng cây | Mất quy tắc ngắn gọn, khó giải thích từng hồ sơ | Số cây (`n_estimators`), số biến mỗi nút | `RandomForestClassifier` |
| Boosting | Ghép nối tiếp các cây nông, cây sau sửa lỗi cây trước | Không (dùng cây) | Thường cho độ chính xác cao trên dữ liệu bảng | Tuần tự khó song song, dễ quá khớp nếu quá nhiều vòng | Số vòng, tốc độ học, độ sâu | `GradientBoostingClassifier` |
| SVM (tự học) | Tìm ranh giới lề rộng nhất; dùng kernel cho phi tuyến | Có | Mạnh khi số biến lớn so với số quan sát | Chậm khi dữ liệu rất lớn, khó giải thích với kernel | `C`, `kernel`, `gamma` | `SVC` |

*Khi nào dùng?* Chọn cây nông hoặc Logistic khi bắt buộc giải trình từng quyết định với khách hàng hay cơ quan quản lý. Chọn Random Forest làm mốc mạnh cho dữ liệu bảng, rồi thử Boosting nếu cần đẩy độ chính xác và có thời gian tinh chỉnh. Tránh kNN khi chấm điểm thời gian thực quy mô lớn; thử SVM nhân tuyến tính khi nhiều biến ít dòng.

*Đánh đổi:* Các mô hình tổ hợp dự báo ổn định hơn cây đơn nhưng đánh mất quy tắc rõ ràng ("hội đồng quyết"). Nếu cần xem biến nào ảnh hưởng, hãy dùng độ quan trọng hoán vị (permutation importance — xáo trộn từng cột rồi đo AUC sụt bao nhiêu). Nhớ rằng thước đo này **không có dấu cộng/trừ**, không giải thích từng cá nhân và không chứng minh nhân quả.

~~~python
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
rf = make_pipeline(SimpleImputer(strategy="median"), RandomForestClassifier(n_estimators=200, random_state=42))
auc = cross_val_score(rf, X_train, y_train, cv=cv, scoring="roc_auc")
print("AUC:", round(auc.mean(), 3), "DLC:", round(auc.std(), 3))
~~~

**Lỗi thường gặp:** Quên chuẩn hóa cho kNN, SVM hoặc Logistic. Dùng accuracy khi hai lớp chênh lệch hoặc bám cứng ngưỡng `0,5`. Đọc độ quan trọng biến như hệ số có dấu hay quan hệ nhân quả. Cho rằng tăng số cây luôn tốt bất chấp độ đa dạng, hoặc so sánh mô hình trên khác fold và khác chỉ tiêu.
{: .notice--warning}

*Nguồn: Buổi 5, 6, 10, 11; ghi âm Buổi 5, 6*

**Liên hệ:** Kế thừa nền tảng từ mục 3.1 và tiền xử lý ở 2.2; cung cấp mốc đối chiếu trực tiếp cho mạng neural ở mục 3.3 và cấp điểm số (score) cho mục 5.1–5.2.

**Từ khóa:** hồi quy Logistic (logistic regression), k hàng xóm gần nhất (kNN), cây quyết định (decision tree), cắt tỉa (pruning), lấy mẫu bootstrap, tổ hợp mô hình (ensemble), Bagging, Random Forest, Boosting, máy vectơ hỗ trợ (SVM).

<details markdown="1">
<summary>Câu hỏi: Điểm khác biệt cốt lõi giữa Random Forest và Boosting khi kết hợp nhiều cây là gì?</summary>

Random Forest huấn luyện song song nhiều cây sâu độc lập (trên mẫu bootstrap và tập con biến ngẫu nhiên) rồi bỏ phiếu để giảm phương sai. Boosting huấn luyện nối tiếp nhiều cây nông, trong đó cây sau tập trung sửa lỗi của cây trước để giảm độ chệch.

</details>

### 3.3. Mạng neural truyền thẳng (MLP) và học sâu

**Vì sao cần:** Khi quan hệ giữa các biến bẻ cong mạnh hoặc tương tác phức tạp mà mô hình tuyến tính bỏ sót, mạng nhiều lớp có thể tự tạo đặc trưng mới để bám sát dữ liệu.
{: .notice--primary}

Mạng neural (neural network) là một nhánh của học máy gồm nhiều đơn vị tính toán nhỏ nối nhau. Khi ghép nhiều lớp ẩn (thường hiểu từ khoảng ba lớp trở lên), nó được gọi là học sâu (deep learning). Môn học tập trung vào mạng truyền thẳng nhiều lớp (multilayer perceptron – MLP), tức tín hiệu chỉ đi một chiều.

Hãy xem ví dụ vỡ nợ theo `tt_t9`: tỷ lệ vỡ nợ thực gần đi ngang từ `−2` đến `0` rồi nhảy vọt ở mức `2`. Hồi quy Logistic buộc phải vẽ đường tăng đều nên lệch ở nhiều mức, còn MLP bám sát hình dạng thật hơn.

Viên gạch cơ bản là một nơ-ron (neuron / nút) — chỉ là phép tính số học, không phải mô phỏng não người. Giống một nhân viên thẩm định: nhận thông tin `x`, nhân trọng số `w`, cộng điểm xuất phát `w0` (độ lệch, tức nghĩa thứ ba của chữ *bias*), rồi đi qua hàm kích hoạt `g`. Công thức là `z = w0 + w1·x1 + w2·x2` và `đầu_ra = g(z)`.

Một nơ-ron dùng hàm sigmoid chính là hồi quy logistic. Mạng chỉ gồm lớp đầu vào và lớp đầu ra (không có lớp giữa) gọi là perceptron.

| Hàm kích hoạt | Dạng đầu ra | Ưu điểm | Nhược điểm | Khi nào dùng |
| --- | --- | --- | --- | --- |
| Sigmoid | Đường chữ S, `0` đến `1` | Đọc như xác suất, trơn | Hai đầu gần phẳng nên học chậm | Nút đầu ra phân loại 2 lớp; ít dùng lớp ẩn |
| Tanh | Đường chữ S, `−1` đến `1` | Đối xứng quanh `0`, dễ học hơn sigmoid | Vẫn phẳng ở hai đầu | Lớp ẩn mạng nhỏ khi ReLU kém ổn định |
| ReLU | `max(0, z)` | Tính và học nhanh khi `z` dương | Nút luôn âm ngừng học ("nút chết") | Mặc định ở lớp ẩn (`"relu"` trong `scikit-learn`) |

Lớp ẩn (hidden layer) bắt buộc dùng hàm phi tuyến. Nếu chỉ cộng và nhân tuyến tính, nối bao nhiêu lớp vẫn thu gọn thành một đường thẳng. Gọi là "ẩn" vì dữ liệu không cho biết đáp án đúng của các nút này; mỗi nút tự học một tiêu chí riêng như từng chuyên viên trong hội đồng tín dụng.

Thí nghiệm bài toán XOR cho thấy rõ vai trò lớp ẩn. Không có lớp ẩn, mạng không thể vẽ một đường thẳng tách 4 góc. Thêm một lớp ẩn 2–4 nút giúp ghép hai đường thẳng tách gọn dữ liệu. Đáng chú ý, nếu ta tự tạo thêm biến tích `x1·x2`, mạng không lớp ẩn vẫn giải đúng — nghĩa là tạo biến tốt đôi khi thay được mạng phức tạp.

Để đổi loại bài toán, bạn chỉ đổi lớp đầu ra. Phân loại nhiều nhóm dùng hàm `softmax` để đổi điểm thành các xác suất cộng bằng `100%` qua `MLPClassifier`. Dự báo con số liên tục bỏ sigmoid ở nút đầu ra và dùng `MLPRegressor`.

Mạng "học" bằng cách tự tìm bộ trọng số qua vòng lặp sáu bước:

1. Khởi tạo các trọng số ngẫu nhiên.
2. Truyền xuôi (forward pass) tính dự báo tạm.
3. Đo sai số so với nhãn thật.
4. Lan truyền ngược (backpropagation) để chia trách nhiệm sai số về từng nút ẩn (thư viện tự tính đạo hàm dây chuyền).
5. Cập nhật trọng số theo hướng giảm sai số.
6. Lặp lại từ bước 2 cho đến khi hội tụ hoặc chạm `max_iter`.

Máy không sửa trọng số sau từng khách lẻ hay chờ đọc cả bảng. Nó đọc từng nhóm nhỏ (`mini-batch`, mặc định tối đa `200` dòng ở `scikit-learn`) rồi mới chỉnh. Một lượt quét hết toàn bộ dữ liệu học gọi là một epoch; thuật toán mặc định `adam` là dạng gradient descent tự chỉnh bước học cho từng trọng số.

Các siêu tham số quan trọng của `MLPClassifier` và `MLPRegressor`:

| Siêu tham số | Ý nghĩa | Mặc định |
| --- | --- | --- |
| `hidden_layer_sizes` | Số nút mỗi lớp ẩn (nhiều lớp ghi nhiều số) | `(100,)` |
| `activation` | Hàm kích hoạt ở các lớp ẩn | `"relu"` |
| `alpha` | Mức phạt L2 lên trọng số lớn (giống Ridge) | `0,0001` |
| `learning_rate_init` | Tốc độ học ban đầu | `0,001` |
| `max_iter` | Số epoch tối đa | `200` |
| `random_state` | Hạt giống khởi tạo ngẫu nhiên | Không cố định |

Mạng càng lớn càng chứa nhiều tham số và dễ học thuộc lòng. Với `20` biến đầu vào, Logistic có `21` tham số, MLP một lớp 10 nút có `221`, còn hai lớp `(100, 100)` vọt lên `12.301` — vượt cả `8.000` khách huấn luyện. Vì vậy phải chỉnh kích thước mạng cùng lúc với `alpha`.

Thực nghiệm trên dữ liệu vỡ nợ `20` biến (`8.000` khách train, CV 5 phần) cho ba bài học lớn:

* **Chuẩn hóa bắt buộc:** Không chuẩn hóa, MLP 10 nút chỉ đạt AUC `0,592`; đặt `StandardScaler` trong pipeline kéo lên `0,760` (so với Dummy `0,500` và Logistic `0,712`). MLP thắng Logistic trên cả 5 fold, hơn từ `0,039` đến `0,062`.
* **To hơn chưa chắc tốt hơn:** Trên dự báo ngoài mẫu Buổi 11, AUC tăng từ 2 nút (`0,733`), 5 nút (`0,738`), 10 nút (`0,759`) lên 20 nút (`0,761`), rồi giảm ở 50 nút (`0,753`) và 100 nút (`0,752`). Mức thay đổi không tỷ lệ thuận cũng không đơn điệu.
* **Hiểu dữ liệu đáng giá ngang thuật toán:** Khi đổi 6 biến trạng thái `tt_*` từ số sang mã hóa nhóm (one-hot), Logistic tăng từ `0,712` lên `0,756`, nhỉnh nhẹ hơn cả MLP (`0,753`) mà vẫn dễ giải thích.

| Cách xử lý 6 biến `tt_*` | Logistic (AUC CV) | MLP 10 nút (AUC CV) |
| --- | --- | --- |
| Coi là biến số | `0,712` | `0,760` |
| Mã hóa biến nhóm (one-hot) | `0,756` | `0,753` |

*Khi nào dùng và đánh đổi:* Nghiên cứu trên 45 bộ dữ liệu bảng cỡ khoảng `10.000` dòng (Grinsztajn và cộng sự, 2022) cho thấy mô hình cây như Random Forest và Boosting thường vẫn dẫn trước học sâu. Hãy cân nhắc mạng neural khi dữ liệu lớn, phi tuyến mạnh, hoặc là dữ liệu phi cấu trúc (ảnh, âm thanh, văn bản) và bạn có đội ngũ theo dõi. Ngược lại, hạn chế của MLP là khó giải thích ("hộp đen"), nhạy chuẩn hóa, dao động theo `random_state` và huấn luyện lâu hơn.

Ngoài phạm vi `scikit-learn`, bạn nên biết tên ba kiến trúc học sâu chuyên dụng (cần dữ liệu và phần cứng lớn):

| Kiến trúc | Dữ liệu phù hợp | Ví dụ quản lý |
| --- | --- | --- |
| Mạng tích chập (CNN) | Hình ảnh | Kiểm tra lỗi sản phẩm, đọc chứng từ |
| Mạng hồi quy (RNN) | Chuỗi thời gian | Chuỗi giao dịch, dữ liệu cảm biến |
| Transformer (nền tảng LLM) | Văn bản và đa loại dữ liệu | Tóm tắt phản hồi khách hàng, trợ lý hỏi đáp |

Trước khi thêm lớp ẩn và nút cho MLP, hãy luôn thử mã hóa lại biến nhóm và đối chiếu với mô hình cây. Đôi khi MLP hữu ích nhất ở vai trò "còi báo" cho biết dữ liệu có quy luật phi tuyến đáng khai thác.
{: .notice--success}

~~~python
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
mlp = make_pipeline(StandardScaler(), MLPClassifier(hidden_layer_sizes=(10,), alpha=0.0001, max_iter=500, random_state=42))
auc = cross_val_score(mlp, X_train, y_train, cv=cv, scoring="roc_auc")
print("AUC:", round(auc.mean(), 3), "DLC:", round(auc.std(), 3))
~~~

**Lỗi thường gặp:** Quên chuẩn hóa đầu vào trong pipeline khiến AUC tụt sâu (như xuống `0,592`). Dùng hàm kích hoạt tuyến tính cho lớp ẩn. Chọn mạng quá to so với cỡ mẫu mà quên tăng `alpha`. Không cố định `random_state`, hoặc vội chọn mạng neural cho dữ liệu bảng mà bỏ qua Logistic mã hóa đúng và mô hình cây.
{: .notice--warning}

*Nguồn: Buổi 10, 11; ghi âm 16/12*

**Liên hệ:** Mở rộng trực tiếp từ nơ-ron logistic ở mục 3.2 và điều chuẩn L2 ở mục 3.1; bàn giao điểm rủi ro sang mục 5.1–5.2 để chọn ngưỡng theo chi phí và giới hạn nguồn lực.

**Từ khóa:** mạng neural (neural network), mạng truyền thẳng nhiều lớp (MLP), học sâu (deep learning), nơ-ron (neuron), độ lệch (bias), hàm kích hoạt (activation function), ReLU, lan truyền ngược (backpropagation), epoch, `adam`.

<details markdown="1">
<summary>Câu hỏi: Vì sao một mạng có 2 lớp ẩn nhưng dùng hàm kích hoạt tuyến tính vẫn không giải được bài toán XOR?</summary>

Tổ hợp nhiều phép cộng và nhân tuyến tính liên tiếp vẫn rút gọn thành một đường thẳng duy nhất. Mạng cần phần "bẻ cong" của hàm kích hoạt phi tuyến (như ReLU hay Tanh) ở lớp ẩn thì mới ghép được ranh giới cong để tách các góc XOR.

</details>

## Phần 4. Mô hình hóa học không giám sát

### 4.1. Phân cụm K-means và các họ phân cụm

**Vì sao cần:** Khi dữ liệu không có nhãn kết quả, phân cụm giúp bạn tự khám phá các nhóm giống nhau để hiểu cấu trúc khách hàng.
{: .notice--primary}

Học không giám sát (unsupervised learning) tìm cấu trúc trong bảng chỉ gồm đặc điểm `X`, không có cột mục tiêu `y`. Phân cụm (clustering) gom các dòng giống nhau, còn giảm số chiều ở mục 2.3 tóm lược các cột. Tuy gọi là "không giám sát", bạn vẫn phải chọn biến, thước đo và cách đọc kết quả.

Hãy ví việc này như xếp một kệ sách chưa có nhãn thể loại. Bạn có thể xếp theo độ dày, màu bìa hay chủ đề — không có cách nào tự sẵn trong sách. Tương tự, khái niệm "giống nhau" đến từ ba lựa chọn: biến nào, khoảng cách nào và thuật toán hiểu nhóm ra sao.

Cần phân biệt rõ học không giám sát với học có giám sát trước khi bắt tay làm:

| Tiêu chí | Có giám sát (Phần 3) | Không giám sát – Phân cụm |
| --- | --- | --- |
| Dữ liệu | Có đầu vào `X` và kết quả `y` | Chỉ có đặc điểm `X` |
| Câu hỏi | Đối tượng mới có `y` bằng bao nhiêu? | Chia đối tượng thành các nhóm nào? |
| Kết quả | Mô hình dự báo | Mã cụm, hồ sơ cụm hoặc cây phân cấp |
| Chuẩn đối chiếu | Giá trị thật của `y` | Không có đáp án chuẩn |
| Việc của bạn | Định nghĩa mục tiêu và chi phí lỗi | Định nghĩa "giống nhau" và xét ý nghĩa cụm |
| Chia train/test | Bắt buộc để chấm dự báo | Không bắt buộc nếu chỉ mô tả; ưu tiên kiểm tra ổn định |

Mã cụm (`0, 1, 2`) chỉ là tên tạm, không có thứ bậc cao thấp. Chạy lại thuật toán, nhóm mang số `0` có thể đổi sang số `2` dù thành viên y nguyên. Khi so hai kết quả, luôn đối chiếu thành viên trong nhóm thay vì so con số.

*Khi nào dùng:* Chọn phân cụm khi chưa có cách phân loại sẵn hoặc muốn kiểm tra lại phân nhóm cũ. Đừng phân cụm khi chính sách đã quy định sẵn (như hạng thành viên theo doanh số), hãy áp thẳng quy tắc. Nếu muốn dự báo ai sẽ rời bỏ và đã có dữ liệu quá khứ, hãy dùng phân loại.

K-means chia dữ liệu thành `K` cụm bằng vòng lặp gán–cập nhật tâm cụm (centroid). Trước tiên, máy đặt `K` tâm ban đầu (mặc định dùng `k-means++`). Tiếp đó, máy gán mỗi điểm vào tâm gần nhất, rồi tính lại tâm bằng trung bình nhóm và lặp cho tới khi ổn định.

Mục tiêu của K-means là thu nhỏ `SSE` (tổng bình phương khoảng cách từ điểm đến tâm cụm), lưu ở thuộc tính `inertia_`. Trong `scikit-learn`, các tham số chính của `KMeans` cần chỉnh cẩn thận:

| Tham số | Ý nghĩa | Khuyến nghị thực hành |
| --- | --- | --- |
| `n_clusters` | Số cụm `K` (mặc định `8`) | Luôn tự đặt; `8` chỉ là mặc định kỹ thuật |
| `n_init` | Số lần khởi tạo giữ `inertia_` nhỏ nhất | Đặt rõ (ví dụ `10`+) vì `"auto"` chỉ chạy `1` lần với `k-means++` |
| `random_state` | Hạt giống tái lập kết quả | Nên đặt nhưng vẫn phải thử nhiều hạt giống khác nhau |
| `init` | Cách chọn tâm đầu (`"k-means++"`) | Thường giữ nguyên mặc định |

Lưu ý: sách VanderPlas cũ mô tả `scikit-learn` mặc định chạy nhiều lần khởi tạo, nhưng điều này không còn đúng với `"auto"` hiện nay.

Với `KMeans`, `fit` học tâm cụm, `fit_predict` học rồi trả mã cụm (`labels_`), còn `predict` gán đối tượng mới về tâm gần nhất. Luôn cho dữ liệu mới đi qua đúng pipeline đã học trước khi gọi `predict`. Nếu đã chuẩn hóa, `cluster_centers_` và `inertia_` nằm trên thang chuẩn hóa; hãy tính trung bình hoặc trung vị theo nhóm trên bảng gốc để dễ đọc.

Bạn có thể kết hợp phân cụm với học có giám sát bằng cách lấy mã cụm làm biến đầu vào. Khi đó, bước phân cụm phải đặt trong pipeline và chỉ học trên tập train để tránh rò rỉ dữ liệu.

Do nhạy với khoảng cách, K-means hợp nhất với cụm tròn gọn và bị kéo lệch khi có ngoại lai. Khi dữ liệu khác dạng, cân nhắc các họ phân cụm bổ sung hoặc thay thế sau:

| Thuật toán | Ý tưởng chính | Điểm mạnh / hạn chế |
| --- | --- | --- |
| `k-medoids` | Tâm là một quan sát thật | Bớt nhạy ngoại lai, đa thước đo nhưng chậm hơn |
| `k-medians` | Tâm là trung vị từng biến | Hạn chế bị điểm cực đoan kéo lệch |
| `MiniBatchKMeans` | Cập nhật tâm theo mẻ nhỏ | Chạy nhanh hơn, chất lượng chỉ giảm nhẹ |
| `BisectingKMeans` | Chia đôi dần từ trên xuống | Tạo cấu trúc phân cấp dễ theo dõi |
| Phân cấp (`AgglomerativeClustering`) | Gộp cụm dần thành cây phân cấp theo `linkage` | Không có lệnh `predict` nên không đặt thẳng vào pipeline dự báo |
| DBSCAN *(tự đọc)* | Gom theo vùng điểm dày đặc | Bắt tốt cụm uốn cong và tách nhiễu |
| GMM *(tự đọc)* | Mô hình hỗn hợp phân phối chuẩn | Cho phép cụm hình elip và gán xác suất mềm |

*Đánh đổi về chuẩn hóa:* Với các biến khác đơn vị, bạn cần chuẩn hóa trước K-means. Ngược lại, nếu mọi biến đã cùng đơn vị đo (như bộ hoa Iris), chuẩn hóa có thể phóng đại biến nhiễu và kéo giảm chất lượng cụm (ví dụ `ARI` giảm từ `0,73` xuống `0,62`).

~~~python
from sklearn.cluster import KMeans
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
pipe_km = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), KMeans(n_clusters=3, n_init=10, random_state=42))
nhan_cum = pipe_km.fit_predict(X_cum)
ho_so = X_goc.assign(cum=nhan_cum).groupby("cum").median()
print(ho_so)
~~~

**Lỗi thường gặp:** Tưởng mã cụm `0, 1, 2` có thứ tự lớn nhỏ. Giữ nguyên `n_clusters=8` mặc định hoặc quên đặt rõ `n_init`. Phân cụm trên toàn bảng trước khi chia train/test khi dùng mã cụm để dự báo. Cố dùng `AgglomerativeClustering` trong pipeline dự báo khách mới dù lớp này thiếu lệnh `predict`.
{: .notice--warning}

*Nguồn: Buổi 7*

**Liên hệ:** Kết hợp với mục 2.3 (giảm còn `2` trục PCA để vẽ cụm) và chuẩn bị mã cụm tùy chọn cho Phần 3; chuyển trực tiếp sang mục 4.2 để kiểm chứng cụm không có nhãn.

**Từ khóa:** học không giám sát (unsupervised learning), phân cụm (clustering), K-means, tâm cụm (centroid), `inertia_`, `k-means++`, `MiniBatchKMeans`, phân cụm phân cấp (hierarchical clustering), DBSCAN, GMM.

<details markdown="1">
<summary>Câu hỏi: Vì sao không thể đưa trực tiếp <code>AgglomerativeClustering</code> vào pipeline dự báo khách hàng mới?</summary>

Lớp <code>AgglomerativeClustering</code> trong <code>scikit-learn</code> không có lệnh <code>predict</code> để gán một quan sát mới vào cụm đã học, khác với <code>KMeans</code> vốn gán theo tâm cụm gần nhất.

</details>

### 4.2. Đánh giá phân cụm bằng 4 lớp bằng chứng

**Vì sao cần:** Không có đáp án chuẩn để chấm đúng sai, nên tin vào một chỉ số nội tại duy nhất rất dễ khiến bạn hành động theo cụm giả.
{: .notice--primary}

Ở học có giám sát, bạn giấu tập test để chấm sai số dự báo so với nhãn thật `y`. Ở phân cụm, dù cất riêng một phần dữ liệu, bạn vẫn không có nhãn đúng để chấm. Vì thế, đừng bao giờ nói "cách chia này chính xác 90%"; hãy nói "kết quả có các bằng chứng sau và hạn chế sau".

Hãy ví việc này như chia sách thành nhóm khi chưa có danh mục thể loại. Để thuyết phục, bạn xem sách cùng kệ có giống nhau không, người khác chia lại có giống thế không, tên kệ có dễ hiểu không và có khớp đánh giá ngoài không.

Khung 4 bước khi phân cụm chuyển hóa tinh thần chống rò rỉ từ khung 7 bước:

1. **Chọn biến, tách và khóa:** Xác định đơn vị, biến tạo sự "giống nhau"; cất riêng biến đối chiếu (không dùng để phân cụm).
2. **Định nghĩa thước đo trung thực:** Dùng chỉ số nội tại và độ ổn định khi lấy mẫu lại; đặt mốc là dữ liệu không có nhóm (hoặc cách chia hiện hành).
3. **Đóng gói pipeline:** Gom biến đổi, chuẩn hóa và thuật toán vào một pipeline để chạy lại trọn gói trên từng mẫu.
4. **So sánh, kiểm tra và báo cáo:** So các `k` hoặc `linkage` trên cùng bảng, kiểm tra hồ sơ cụm; mở biến đối chiếu đúng một lần và ghi rõ giới hạn.

Thay cho câu hỏi "đoán đúng đến đâu", bạn gom bốn lớp bằng chứng rồi cân nhắc chung:

| Lớp bằng chứng | Câu hỏi kiểm tra | Công cụ / hàm `scikit-learn` | Giới hạn cần nhớ |
| --- | --- | --- | --- |
| Nội tại (internal) | Cụm có gọn và tách nhau không? | `SSE`/Elbow, `silhouette_score`, `davies_bouldin_score`, `calinski_harabasz_score` | Chỉ phản ánh dữ liệu và khoảng cách đã chọn |
| Ổn định (stability) | Đổi mẫu hay hạt giống, cụm còn đó không? | Lấy lại mẫu, đổi seed, đo trùng khớp thành viên bằng `adjusted_rand_score` (`ARI`) | Ổn định chưa chắc có ý nghĩa quản lý |
| Diễn giải và hành động | Có đặt tên và hành động khác nhau không? | Hồ sơ cụm (`groupby`, `agg`, `value_counts`), góp ý chuyên môn | Có tính chủ quan; người ta dễ tự kể chuyện cho mọi cách chia |
| Bên ngoài (external) | Có liên hệ với thông tin độc lập không? | Biến đối chiếu giữ riêng, nhãn tham chiếu nếu có | Thường không có đáp án đúng |

Nếu học có giám sát đo dao động bằng điểm số qua từng fold, phân cụm thay bằng cách lấy lại mẫu và chạy lại trọn pipeline. Lưu ý đừng so máy móc hai con số nội tại khác bối cảnh: một thử nghiệm có điểm `0,79` so với `0,29` chỉ vì cách đầu tách riêng `6` khách lẻ khỏi `434` khách còn lại.

Luôn soi kèm kích thước cụm và bốn câu hỏi giá trị quản lý:

* Mỗi cụm có đủ lớn để đáng phục vụ riêng không?
* Có nhận ra khách mới thuộc cụm nào bằng dữ liệu sẵn có lúc ra quyết định không?
* Có hành động khác biệt và khả thi cho từng cụm không?
* Chuyên gia nghiệp vụ có thấy hợp lý và soi được điểm bất thường không?

*Mẹo đặt tên:* Gọi tên cụm theo đặc điểm đo được, như "chi nhiều cho hàng tạp hóa". Tránh gán động cơ hay phẩm chất dữ liệu không đo, như "khách trung thành". Nếu vẫn phải chia nhóm để vận hành dù ranh giới mờ, hãy nêu rõ đó chỉ là cách chia quy ước.
{: .notice--success}

*Đánh đổi:* Một cách chia có điểm nội tại trung bình nhưng rõ hành động thường hữu ích hơn cách điểm cao mà không dùng được. Dù vậy, ý kiến chuyên môn cũng không thay thế được phép thử độ ổn định.

~~~python
from sklearn.base import clone
from sklearn.metrics import silhouette_score, davies_bouldin_score, calinski_harabasz_score, adjusted_rand_score
X_xl = pipe_km[:-1].transform(X_cum)
nhan_b = make_pipeline(clone(pipe_km[:-1]), KMeans(n_clusters=3, n_init=10, random_state=99)).fit_predict(X_cum)
print("Sil:", round(silhouette_score(X_xl, nhan_cum), 3))
print("DB:", round(davies_bouldin_score(X_xl, nhan_cum), 3), "CH:", round(calinski_harabasz_score(X_xl, nhan_cum), 1))
print("ARI:", round(adjusted_rand_score(nhan_cum, nhan_b), 3))
~~~

**Lỗi thường gặp:** Tin vào điểm nội tại cao mà quên xem kích thước cụm (như tách `6` điểm lẻ khỏi `434` điểm). Chạy kiểm định `p-value` trên chính các biến đã dùng để tạo cụm — cách này luôn tạo khác biệt giả vì thuật toán vốn tối ưu tách chúng. Chỉ thử một `random_state` rồi coi kết quả vững, hoặc mở biến đối chiếu nhiều lần để chọn `k`.
{: .notice--warning}

*Nguồn: Buổi 7*

**Liên hệ:** Đánh giá đầu ra từ mục 4.1 theo khung 4 bước ở mục 1.2; đóng vai trò song hành với mục 5.1 khi bài toán không có nhãn `y`.

**Từ khóa:** đánh giá nội tại (internal validation), độ ổn định (stability), phương pháp khuỷu tay (Elbow), hệ số Silhouette (`silhouette_score`), Davies–Bouldin, Calinski–Harabasz, `ARI` (`adjusted_rand_score`), hồ sơ cụm (cluster profile), biến đối chiếu giữ riêng.

<details markdown="1">
<summary>Câu hỏi: Vì sao một cách chia cụm đạt điểm nội tại tới 0,79 vẫn có thể vô dụng hơn cách chia đạt 0,29?</summary>

Điểm cao đôi khi đến từ việc tách vài điểm ngoại lai thành một cụm siêu nhỏ (ví dụ tách 6 khách khỏi 434 khách). Phải xem kèm kích thước cụm, độ ổn định và khả năng hành động quản lý mới biết cách chia có dùng được hay không.

</details>

## Phần 5. Đánh giá, ra quyết định quản lý và đạo đức triển khai

### 5.1. Đánh giá kỹ thuật, kiểm định chéo và chống quá khớp

**Vì sao cần:** Chọn nhầm chỉ tiêu hoặc đánh giá trên chính dữ liệu đã học dễ khiến bạn chọn phải mô hình học vẹt, vô dụng khi gặp khách mới.
{: .notice--primary}

Ở bài toán hồi quy (mục 3.1), ba thước đo nền tảng trong `sklearn.metrics` là `r2_score(y_that, y_dubao)` (thứ tự đối số quan trọng, có thể âm ngoài mẫu), `mean_absolute_error` (MAE, cùng đơn vị `y`) và `mean_squared_error` (RMSE là căn bậc hai). Mọi mô hình phải vượt mốc `DummyRegressor(strategy="mean")`.

Sang bài toán phân loại, độ chính xác tổng thể (`accuracy_score`) dễ đánh lừa khi hai lớp mất cân bằng. Trên dữ liệu thẻ tín dụng (`10.000` khách, `22,12%` vỡ nợ), mô hình `DummyClassifier` luôn đoán "không vỡ nợ" vẫn đúng `77,88%`. Tuy nhiên, nó bỏ lọt toàn bộ khách vỡ nợ (recall `0%`, ROC AUC `0,5`).

Mọi thước đo phân loại xuất phát từ 4 ô của ma trận nhầm lẫn (confusion matrix). Ví dụ chiếc chuông báo cháy (hoặc que test nhanh Covid) giúp nhớ nhanh:

* **Dương tính thật (TP):** Có cháy và chuông kêu (bắt đúng khách vỡ nợ).
* **Âm tính giả (FN):** Có cháy nhưng chuông im (bỏ sót khách vỡ nợ, gây mất vốn vay).
* **Dương tính giả (FP):** Không cháy nhưng chuông kêu (báo nhầm khách tốt, gây mất doanh thu và làm phiền khách).
* **Âm tính thật (TN):** Không cháy và chuông im (cho qua đúng khách tốt).

Từ 4 ô trên, các chỉ tiêu cốt lõi trả lời từng câu hỏi khác nhau:

| Chỉ tiêu | Công thức Unicode | Câu hỏi trả lời | Khi nào ưu tiên |
| --- | --- | --- | --- |
| Precision | `TP / (TP + FP)` | Khi chuông kêu, bao nhiêu phần là thật? | Khi báo nhầm (FP) đắt hơn |
| Recall (độ phủ) | `TP / (TP + FN)` | Trong các ca thật, bắt được bao nhiêu? | Khi bỏ sót (FN) đắt hơn |
| Specificity | `TN / (TN + FP)` | Khi không cháy, im đúng bao nhiêu? | Cần kiểm soát tỷ lệ báo nhầm |
| F1-score | `2 × P × R / (P + R)` | Cân bằng điều hòa giữa P và R | Khi hai lỗi quan trọng ngang nhau |
| ROC–AUC | Diện tích dưới đường ROC | Khả năng xếp hạng trên mọi ngưỡng | So sánh tổng thể thứ hạng điểm số |

Khi đọc đường cong ROC (trục dọc là tỷ lệ phát hiện Recall, trục ngang là tỷ lệ báo nhầm), đường nằm cao hơn sẽ tốt hơn. Nếu hai đường cắt nhau, AUC vẫn gom được một con số chung. Song nếu bạn đặt trần báo nhầm hoặc mức Recall tối thiểu, phải nhìn trực tiếp đường ROC vì AUC không chỉ ra mô hình nào thắng ở đoạn đó.

Khi lớp dương tính rất hiếm (như gian lận dưới `1%`), hãy xem thêm đường precision–recall. Với bài toán nhiều hơn hai lớp, hãy gộp theo `macro` (mọi lớp ngang nhau, hợp khi lớp hiếm quan trọng), `weighted` (theo cỡ lớp) hoặc `micro` (gộp tổng số đếm).

Khi hiệu năng kém, hãy xem biểu đồ kiểm định (validation curve) để biết lỗi nằm ở đâu rồi sửa đúng hướng:

* **Chưa khớp (underfit / chệch cao):** Điểm train và test đều thấp — thử mô hình phức tạp hơn hoặc thêm biến hữu ích.
* **Quá khớp (overfit / phương sai cao):** Điểm train rất cao nhưng test tụt xa — giảm độ phức tạp, tăng điều chuẩn hoặc lấy thêm mẫu.

Một lần chia ngẫu nhiên có dao động lớn: qua `300` lần tách ở Buổi 4, `R²` test dao động trung bình `0,730`, độ lệch chuẩn `0,067`. Vì vậy, hãy so sánh mô hình trên cùng bộ fold kiểm tra chéo (cross-validation – CV) và chỉ kết luận khi mức chênh lớn hơn độ dao động giữa các fold.

| Công cụ chia fold | Vai trò | Lưu ý kỹ thuật |
| --- | --- | --- |
| `KFold` | Chia đều `k` phần (hồi quy) | `random_state` chỉ hoạt động khi `shuffle=True`, nếu không báo `ValueError` |
| `StratifiedKFold` | Giữ tỷ lệ lớp ở mọi fold (phân loại) | Bắt buộc dùng khi phân loại để giữ tỷ lệ `~22%` |
| `RepeatedKFold` | Lặp lại KFold nhiều lần khác cách xáo | Giảm may rủi của một lần chia (ví dụ `5 × 5 = 25` điểm) |
| `GroupKFold` | Không để cùng nhóm nằm cả train và test | Phải truyền `groups=...` khi gọi |
| Leave-One-Out | Trường hợp đặc biệt mỗi lần giữ `1` dòng | Tốn thời gian khi dữ liệu lớn |

Để xử lý mất cân bằng lớp, có năm cách phối hợp: (1) chọn đúng chỉ tiêu thay vì accuracy; (2) chia phân tầng; (3) gắn trọng số lớp; (4) lấy mẫu lại như SMOTE (chỉ nằm trong phần train của từng fold); và (5) đổi ngưỡng ở mục 5.2.

Cuối cùng, dùng `GridSearchCV` (mở rộng lưới nếu `best_params_` chạm rìa) để tinh chỉnh siêu tham số, rồi huấn luyện lại bằng `clone()` trên toàn bộ tập train. Chỉ mở và chấm tập test khóa sẵn đúng một lần duy nhất, kèm lưu ý về độ bất định do cỡ mẫu test.

~~~python
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score, roc_auc_score
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
xs_oof = cross_val_predict(pipe, X_train, y_train, cv=cv, method="predict_proba")[:, 1]
nhan_oof = (xs_oof >= 0.5).astype(int)
print(confusion_matrix(y_train, nhan_oof))
print("P:", round(precision_score(y_train, nhan_oof), 3), "R:", round(recall_score(y_train, nhan_oof), 3))
print("F1:", round(f1_score(y_train, nhan_oof), 3), "AUC:", round(roc_auc_score(y_train, xs_oof), 3))
~~~

**Lỗi thường gặp:** Nhìn accuracy khi lớp thiểu số hiếm. Đưa SMOTE hay chuẩn hóa ra ngoài pipeline gây rò rỉ dữ liệu. Quên bật `shuffle=True` khi đặt `random_state` ở `KFold`. Chọn mô hình bằng một lần tách duy nhất, tưởng AUC đã chọn sẵn ngưỡng hoặc tự tin xác suất đầu ra đã chuẩn. Mở tập test nhiều lần để chỉnh tham số.
{: .notice--warning}

*Nguồn: Buổi 1, 4, 5, 6, 10, 11; ghi âm Buổi 5 & 16/12*

**Liên hệ:** Đánh giá đầu ra từ toàn bộ Phần 3 (mục 3.1–3.3), song hành với mục 4.2 (khi không có nhãn); chuyển điểm số ngoài mẫu (`out-of-fold`) và đường ROC sang mục 5.2.

**Từ khóa:** ma trận nhầm lẫn (confusion matrix), Precision, Recall, Specificity, F1-score, đường cong ROC, diện tích AUC, kiểm tra chéo phân tầng (`StratifiedKFold`), `GridSearchCV`, mất cân bằng lớp (class imbalance).

<details markdown="1">
<summary>Câu hỏi: Hai mô hình có đường ROC cắt nhau thì có nên chỉ dựa vào AUC để chọn không?</summary>

Không đủ nếu doanh nghiệp có ràng buộc cụ thể (như giới hạn tỷ lệ báo nhầm hoặc cần Recall tối thiểu). AUC chỉ tóm tắt chung; phải soi trực tiếp đường ROC để xem mô hình nào vượt trội đúng tại vùng vận hành mong muốn.

</details>

### 5.2. Chọn ngưỡng theo chi phí và giới hạn nguồn lực

**Vì sao cần:** AUC chỉ cho biết mô hình xếp hạng khách tốt đến đâu; chính ngưỡng cắt và chi phí hai loại sai mới quyết định dự án có đáng tiền hay không.
{: .notice--primary}

Hãy hình dung cổng soi hành lý ở sân bay: máy luôn trả về mức độ nghi ngờ từ thấp đến cao. Nếu vặn chuông quá nhạy, bảo vệ dừng mọi hành khách (tốn công FP); vặn quá trễ lại lọt vật nguy hiểm (nguy hại FN). Chọn ngưỡng (threshold) là quyết định quản lý cân hai loại rủi ro đó.

Trong thực tế, chênh lệch AUC rất nhỏ vẫn có thể làm chi phí chênh lớn tại ngưỡng vận hành. Ngược lại, chọn sai ngưỡng có thể xóa sạch toàn bộ lợi thế của mô hình tốt hơn.

Ngưỡng mặc định `0,5` chỉ hợp lý khi hai loại sai tốn bằng nhau (tỷ lệ `1:1`). Khi bỏ sót (FN) tốn hơn báo nhầm (FP), bạn phải hạ ngưỡng xuống thấp hơn. Ví dụ, nếu bỏ sót tốn gấp `5` lần (`5 × FN + 1 × FP`), ngưỡng lý thuyết theo tỷ lệ chi phí là `1 / (5 + 1) ≈ 0,17`.

Kết quả trên tập kiểm tra `2.000` khách vỡ nợ (giả định chi phí `5 × FN + 1 × FP`) minh họa rõ điều này:

| Chính sách quyết định | Tổng chi phí minh họa | Ý nghĩa quản lý |
| --- | --- | --- |
| Ngưỡng mặc định `0,50` | `1.767` | Tốn hơn cả cảnh báo tất cả vì bỏ sót quá nhiều ca vỡ nợ |
| Mốc "cảnh báo tất cả" | `1.558` | Chỉ dùng làm mốc so sánh chi phí, không phải khuyến nghị |
| Chọn ngưỡng theo chi phí | `1.325` | Thấp nhất — lúc này mô hình mới thật sự tạo giá trị |

*Cẩn trọng với xác suất chưa hiệu chỉnh:* Công thức lý thuyết `C_FP / (C_FN + C_FP)` chỉ khớp tốt khi xác suất dự báo sát tỷ lệ vỡ nợ thật. Lưu ý là AUC không kiểm tra độ khớp xác suất này. Vì vậy, trong thực hành cần vẽ đồ thị ngưỡng–chi phí trên dự báo ngoài mẫu (`out-of-fold`) của tập train (hoặc dùng công cụ như `TunedThresholdClassifierCV` của `scikit-learn` bản mới) để dò ngưỡng thực nghiệm thay vì chép mù số lý thuyết.

Khi triển khai thực tế, có hai cách chọn ngưỡng chính tùy bài toán:

* **Biết rõ tỷ lệ chi phí hai loại sai:** Quét lưới ngưỡng trên tập dự báo ngoài mẫu (`out-of-fold`) của train để tối thiểu hóa hàm chi phí, rồi khóa ngưỡng đó trước khi chấm tập test.
* **Nguồn lực bị giới hạn:** Khi bộ phận chăm sóc chỉ đủ sức gọi `top 10–30%` khách rủi ro cao nhất, bạn không cắt theo xác suất cố định mà xếp hạng điểm số rồi lấy đúng nhóm trên cùng theo công suất.

Trước khi ký duyệt một báo cáo mô hình, nhà quản lý nên hỏi bốn câu kiểm tra sau:

1. Tỷ lệ khách vỡ nợ là bao nhiêu — accuracy có bị đánh lừa không?
2. Kết quả đo trên dữ liệu mô hình chưa từng thấy hay chưa?
3. Đang dùng ngưỡng nào, giả định chi phí nào và ai xác nhận?
4. Tại ngưỡng đó, bắt được bao nhiêu ca vỡ nợ và báo nhầm bao nhiêu khách tốt?

*Đánh đổi:* Hạ ngưỡng giúp bắt nhiều ca xấu hơn (tăng Recall) nhưng làm tăng cảnh báo nhầm (FP). Do chi phí kinh doanh có thể đổi theo mùa vụ hoặc chính sách, cần thử thêm nhiều kịch bản tỷ lệ chi phí thay vì chỉ bám một giả định.

~~~python
import numpy as np
from sklearn.metrics import confusion_matrix
luoi_nguong = np.linspace(0.05, 0.95, 19)
chi_phi = []
for t in luoi_nguong:
    tn, fp, fn, tp = confusion_matrix(y_train, xs_oof >= t).ravel()
    chi_phi.append(5 * fn + 1 * fp)
print("Nguong toi uu:", round(luoi_nguong[np.argmin(chi_phi)], 2), "Chi phi:", min(chi_phi))
~~~

**Lỗi thường gặp:** Giữ cứng ngưỡng `0,5` khi FN và FP lệch chi phí. Dò ngưỡng tối ưu ngay trên tập test thay vì dự báo ngoài mẫu của tập train. Áp công thức `1 / (1 + r)` mà quên kiểm tra độ khớp xác suất. Báo cáo AUC cho lãnh đạo như quyết định kinh doanh, hoặc bỏ qua giới hạn nhân sự khi hành động.
{: .notice--warning}

*Nguồn: Buổi 5, 6, 10, 11; ghi âm Buổi 5 & 16/12*

**Liên hệ:** Biến điểm số và đường ROC từ mục 5.1 thành quyết định kinh doanh cụ thể; chuyển danh sách hồ sơ bị gắn cờ/từ chối sang mục 5.3 để kiểm tra công bằng và đạo đức.

**Từ khóa:** ngưỡng quyết định (threshold), chi phí sai lầm (misclassification cost), tỷ lệ chi phí FN/FP, dự báo ngoài mẫu (out-of-fold), độ khớp xác suất (calibration), đồ thị ngưỡng–chi phí, giới hạn nguồn lực, `TunedThresholdClassifierCV`.

<details markdown="1">
<summary>Câu hỏi: Vì sao ở tỷ lệ chi phí 5:1, ngưỡng mặc định 0,50 có thể tốn kém hơn cả việc gắn cờ toàn bộ khách hàng?</summary>

Ngưỡng 0,50 coi hai loại sai đắt ngang nhau nên bỏ sót rất nhiều ca vỡ nợ (FN) với mức phạt gấp 5 lần báo nhầm (FP). Trong dữ liệu minh họa 2.000 khách, tổng chi phí tại 0,50 vọt lên 1.767, cao hơn mức 1.558 khi gắn cờ tất cả.

</details>

### 5.3. Triển khai, giải thích, đạo đức và pháp lý

**Vì sao cần:** Một mô hình dự báo chính xác vẫn có thể gây bất công, vi phạm pháp luật hoặc âm thầm sai lệch theo thời gian nếu thiếu giám sát và trách nhiệm.
{: .notice--primary}

Bước triển khai khép kín vòng lặp CRISP-DM. Tùy nghiệp vụ, mô hình chạy theo lô (ví dụ chấm điểm định kỳ mỗi tháng) hoặc tức thời lúc nộp hồ sơ (ưu tiên cây/tổ hợp nhanh, tránh kNN chậm). Sau khi chạy, cần phân công người giám sát, lên lịch làm mới mô hình và chuẩn bị sẵn phương án dừng hoặc quay lại quy trình cũ.

Khi quyết định ảnh hưởng đến con người (cấp tín dụng, tuyển dụng, phân bổ hỗ trợ, thanh tra), đạo đức là việc của người quản lý. Việc chọn biến mục tiêu `y` đã là một lựa chọn đạo đức: hãy luôn tự hỏi liệu con số đang dự báo có đúng là thứ tổ chức thật sự quan tâm.

Khả năng giải thích (explainability) quyết định niềm tin của khách hàng, lãnh đạo và cơ quan quản lý. Mô hình cây nông hay Logistic cho quy tắc và dấu hệ số đọc được, còn tổ hợp cây và MLP hy sinh độ rõ ràng để tăng ổn định hoặc dự báo.

*Lưu ý về công cụ giải thích sau huấn luyện:* Độ quan trọng hoán vị (permutation importance) không có dấu cộng/trừ và không giải thích từng cá nhân (bản mặc định theo độ giảm bất thuần còn thiên về biến nhiều giá trị). Tương tự, `SHAP` giải thích mô hình dựa vào đâu chứ không chứng minh nhân quả ngoài đời; nếu bỏ biến theo gợi ý của `SHAP`, vẫn phải huấn luyện lại và kiểm tra CV.

Đừng tưởng xóa giới tính, tuổi hay hôn nhân khỏi bảng là đủ công bằng. Những biến khác như khu vực hay hành vi chi tiêu có thể đóng vai biến đại diện (proxy variable) và "nói thay" cho nhóm nhạy cảm. Giống như trường học cấm hỏi thu nhập phụ huynh nhưng vẫn dùng tuyến xe buýt riêng để đoán đúng khu nhà giàu vậy.

Vì vậy, cần đo sai lệch tỷ lệ lỗi theo từng nhóm khách hàng. Trên thế giới, khảo sát `84` bộ hướng dẫn đạo đức AI cho thấy mức hội tụ cao nhất là minh bạch (`73/84`), công bằng (`68/84`), không gây hại (`60/84`), trách nhiệm (`60/84`), quyền riêng tư (`47/84`) và nhân ái (`41/84`), nhưng không nguyên tắc nào có mặt ở cả `84` văn bản.

Môn học chọn khung năm nguyên tắc hội tụ (Floridi và Cowls, 2019) làm kim chỉ nam thực hành:

| Nguyên tắc | Câu hỏi kiểm tra thực tế |
| --- | --- |
| Làm điều tốt (beneficence) | Mô hình mang lại lợi ích rõ ràng cho ai? |
| Không gây hại (non-maleficence) | Ai chịu thiệt nếu mô hình sai? Dữ liệu riêng tư có an toàn? |
| Tôn trọng quyền tự quyết (autonomy) | Con người còn giữ quyền quyết định cuối cùng không? |
| Công bằng (justice) | Sai số có dồn nặng hơn vào một nhóm cụ thể nào không? |
| Giải thích được (explicability) | Có giải thích được quyết định cho người bị ảnh hưởng không? |

Ngoài khung trên, tùy mục đích có thể đối chiếu Belmont (1979), ACM (2018), EU HLEG (2019), ASA (2022) hoặc OECD (2019, sửa đổi 2024). Hãy rà soát đạo đức xuyên suốt năm khâu vòng đời dự án:

1. **Thu thập:** Người có dữ liệu đã đồng ý chưa, mẫu có bị thiên lệch lúc thu thập không?
2. **Lưu trữ:** Dữ liệu có bảo mật không và có xóa được khi người dân yêu cầu không?
3. **Phân tích:** Có nhóm nào đang bị thiếu hoặc đại diện sai trong bảng không?
4. **Mô hình:** Có biến đại diện gây phân biệt hay sai lệch giữa các nhóm không?
5. **Triển khai:** Ai giám sát mô hình sau khi chạy, khi nào dừng hoặc quay lui?

Để lưu vết minh bạch, bạn nên đính kèm hồ sơ dữ liệu (Datasheet) và thẻ mô hình (Model Card) ghi rõ phạm vi, giả định và giới hạn — kể cả các kết quả trái kỳ vọng. Nhớ rằng việc bỏ ba biến nhân khẩu ở Buổi 9 chỉ là chính sách thảo luận của lớp, không phải kết luận pháp lý chung.

Tại Việt Nam, hai đạo luật nền tảng trong tài liệu môn học đều đã có hiệu lực từ năm 2026:

* **Luật Bảo vệ dữ liệu cá nhân** số `91/2025/QH15` (ban hành `26/6/2025`, hiệu lực `01/01/2026`).
* **Luật Trí tuệ nhân tạo** số `134/2025/QH15` (ban hành `10/12/2025`, hiệu lực `01/03/2026`).

*Đánh đổi:* Tăng công bằng nhóm, bảo mật dữ liệu hay giữ quyền giải trình đôi khi làm giảm nhẹ điểm dự báo hoặc tăng chi phí vận hành. Tuy nhiên, đó là rào chắn cần thiết để dự án tồn tại hợp pháp và bền vững.

~~~python
import pandas as pd
from sklearn.metrics import recall_score
kiem_tra = pd.DataFrame({"nhom": nhom_test, "that": y_test, "du_bao": y_du_bao})
for ten, bang in kiem_tra.groupby("nhom"):
    fn_r = 1 - recall_score(bang["that"], bang["du_bao"], zero_division=0)
    print(ten, "ty le bo sot:", round(fn_r, 3), "so mau:", len(bang))
~~~

**Lỗi thường gặp:** Tin rằng cứ xóa cột giới tính, tuổi là mô hình hết thiên lệch. Đọc kết quả `SHAP` hoặc độ quan trọng biến như quan hệ nhân quả. Chạy mô hình tự động mà không đặt người chịu trách nhiệm giám sát hay phương án quay lui. Giấu kết quả xấu hoặc bỏ quên nghĩa vụ bảo vệ dữ liệu cá nhân.
{: .notice--warning}

*Nguồn: Buổi 1, 9, 10, 11*

**Liên hệ:** Khép vòng lặp CRISP-DM về lại mục 1.1–1.2 khi cần định nghĩa lại bài toán hoặc cập nhật dữ liệu; kiểm soát tác động của biến đã chọn (mục 2.4) và ngưỡng quyết định (mục 5.2).

**Từ khóa:** triển khai mô hình (deployment), giám sát (monitoring), giải thích được (explainability), biến đại diện (proxy variable), công bằng (fairness), `SHAP`, Datasheet, Model Card, đạo đức AI (AI ethics), Luật Bảo vệ dữ liệu cá nhân.

<details markdown="1">
<summary>Câu hỏi: Vì sao loại bỏ cột giới tính và tuổi khỏi dữ liệu đầu vào vẫn chưa chắc bảo đảm mô hình công bằng?</summary>

Các biến còn lại (như khu vực sống, nghề nghiệp hay hành vi chi tiêu) có thể đóng vai biến đại diện và mang thông tin tương đương giới tính hoặc tuổi. Vì vậy, vẫn cần đo và so sánh tỷ lệ sai số giữa các nhóm sau khi mô hình dự báo.

</details>

## Bảng tra cứu nhanh scikit-learn

| Bước trong quy trình | Lớp / hàm | Dùng để làm gì | Mục trong bài |
| --- | --- | --- | --- |
| Tách và khóa dữ liệu | `train_test_split(..., stratify=y)` | Chia train/test, giữ nguyên tỷ lệ lớp | 1.2, 5.1 |
| Mô hình cơ sở | `DummyRegressor`, `DummyClassifier` | Tạo mốc sàn "không biết gì" để mọi mô hình vượt qua | 1.2, 3.1, 3.2, 5.1 |
| Đóng gói chống rò rỉ | `ColumnTransformer`, `make_pipeline`, `Pipeline`, `clone` | Nối tiền xử lý với mô hình; sao chép tránh ghi đè | 1.2, 2.2, 3.1, 4.1 |
| Làm sạch & biến đổi | `SimpleImputer`, `FunctionTransformer`, `StandardScaler`, `OneHotEncoder` | Điền thiếu, biến đổi hàm, chuẩn hóa z-score, mã hóa nhóm | 2.2, 4.1 |
| Tạo đặc trưng đa thức | `PolynomialFeatures` | Thêm bình phương và tích chéo cho quan hệ cong | 3.1 |
| Giảm chiều & chọn biến | `PCA`, `SelectKBest`, `SequentialFeatureSelector` | Nén biến không giám sát hoặc lọc/bao bọc biến có giám sát | 2.3, 2.4 |
| Hồi quy & điều chuẩn | `LinearRegression`, `Ridge`, `Lasso` | Hồi quy OLS, phạt L2 (co hệ số) và phạt L1 (ép về `0`) | 3.1, 2.4 |
| Phân loại tuyến tính & kNN | `LogisticRegression`, `KNeighborsClassifier`, `SVC` | Logistic (phạt L1/L2 theo `C`), hàng xóm gần nhất, SVM | 3.2 |
| Cây & tổ hợp mô hình | `DecisionTreeClassifier`, `BaggingClassifier`, `RandomForestClassifier`, `RandomForestRegressor`, `GradientBoostingClassifier` | Học luật "nếu–thì", gom song song giảm phương sai hoặc nối tiếp giảm chệch | 3.1, 3.2 |
| Mạng neural | `MLPClassifier`, `MLPRegressor` | Mạng truyền thẳng nhiều lớp với kích hoạt phi tuyến | 3.3 |
| Phân cụm | `KMeans`, `MiniBatchKMeans`, `BisectingKMeans`, `AgglomerativeClustering` | Gom nhóm không giám sát (lưu ý `AgglomerativeClustering` không có `predict`) | 4.1 |
| Kiểm tra chéo & tinh chỉnh | `KFold`, `StratifiedKFold`, `RepeatedKFold`, `GroupKFold`, `cross_val_score`, `cross_val_predict`, `GridSearchCV` | Đánh giá công bằng cùng fold, dự báo ngoài mẫu, dò lưới siêu tham số | 1.2, 3.1, 5.1 |
| Chỉ tiêu hồi quy | `r2_score`, `mean_absolute_error`, `mean_squared_error` | Đo `R²`, MAE và MSE (lấy căn ra RMSE) ngoài mẫu | 3.1, 5.1 |
| Chỉ tiêu phân loại | `accuracy_score`, `confusion_matrix`, `precision_score`, `recall_score`, `f1_score`, `roc_auc_score` | Chấm ma trận nhầm lẫn và khả năng xếp hạng lệch lớp | 5.1, 5.2, 5.3 |
| Chỉ tiêu phân cụm | `silhouette_score`, `silhouette_samples`, `davies_bouldin_score`, `calinski_harabasz_score`, `adjusted_rand_score` | Đo độ gọn/tách nội tại và độ ổn định thành viên `ARI` | 4.2 |

## Chỗ các buổi nhắc lại hoặc lệch nhau

**Nội dung trùng lặp (đã gộp theo mạch quy trình):**

* **Đánh giá phân loại và chi phí `5:1`:** Lặp lại ở Buổi 5, 6, 10 và 11 trên cùng bộ dữ liệu vỡ nợ `10.000` khách; đã gom trọn về mục 5.1–5.2.
* **Chống rò rỉ dữ liệu và dùng pipeline trong CV:** Nhắc lại ở Buổi 4, 5, 6, 7, 9 và 10; đã hợp nhất thành khung xương tại mục 1.2 và 2.2.
* **So sánh Chọn biến với PCA:** Có ở cả Buổi 8 lẫn Buổi 9; đã đối chiếu song song ở mục 2.3–2.4.
* **Kinh tế lượng vs. Học máy và Dự báo vs. Nhân quả:** Giảng ở Buổi 1, nhắc lại ở Buổi 5, 6 và 9; đã chốt ở mục 1.1 và lưu ý lại khi diễn giải SHAP (mục 5.3).

**Chỗ lệch nhau cần để ý khi ôn bài:**

* **Lệch số buổi giữa tên file và tiêu đề slide:** File `Buoi 6` ghi tiêu đề bên trong là *"Buổi 5. Bài toán phân loại"*. File `Buoi 10` ghi bên trong là *"Buổi 9"* (khớp đề cương gốc), còn file `Buoi 9` thực tế là chuyên đề Chọn biến.
* **Lệch số biến đầu vào trên dữ liệu vỡ nợ:** Buổi 5–6 dùng `23` biến (có nhánh mã hóa `tt_*` thành biến nhóm). Buổi 9 (lõi), 10 và 11 bỏ `3` biến nhân khẩu còn `20` biến và coi `tt_*` là số, nên AUC của Logistic xê dịch nhẹ giữa các buổi.
* **Lệch ngưỡng tối ưu ở tỷ lệ chi phí `5:1`:** Buổi 5 thấy công thức lý thuyết `1/6 ≈ 0,167` không khớp do xác suất chưa hiệu chỉnh nên chọn ngưỡng `0,25` (trên `2.000` khách test). Sang Buổi 10–11 lại lấy mốc `~0,17` để đối chiếu, rồi cuối Buổi 11 dò riêng ngưỡng MLP ra `0,14`.
* **Khác nghĩa từ *bias* và chiều tham số điều chuẩn:** *Bias* mang ba nghĩa — độ chệch hệ số `β` (kinh tế lượng, Buổi 1), sai số dự báo có hệ thống (học máy, Buổi 1) và hệ số chặn `w0` của nơ-ron (Buổi 10). Độ phạt ở Ridge/Lasso/MLP là `alpha` (càng lớn phạt càng mạnh), còn ở `LogisticRegression` là `C` (càng nhỏ phạt càng mạnh).
* **Khác biệt khi chuẩn hóa dữ liệu:** Rất cần cho kNN, Logistic, Lasso, MLP và PCA khác đơn vị; không cần cho mô hình cây; nhưng phải cân nhắc ở K-means vì dữ liệu cùng đơn vị (như Iris) có thể giảm chất lượng do phóng đại nhiễu.

## Tóm lại

1. Đặt đúng bài toán (dự báo, nhân quả hay gom nhóm) và khóa chặt tập kiểm tra trước khi chạm vào mô hình.
2. Mọi bước học tham số từ dữ liệu (điền thiếu, chuẩn hóa, chọn biến, lấy mẫu lại, phân cụm làm biến) phải nằm trọn trong `Pipeline`.
3. Mô hình phức tạp hơn không mặc nhiên thắng; hiểu dữ liệu và mã hóa đúng đôi khi đáng giá ngang đổi sang mạng neural.
4. AUC chỉ đo khả năng xếp hạng; chọn ngưỡng theo chi phí sai lầm hoặc giới hạn nguồn lực mới tạo ra giá trị quản lý thật.
5. Báo cáo trung thực giới hạn, kiểm tra biến đại diện gây thiên lệch và tuân thủ khung đạo đức cùng luật dữ liệu, AI năm 2025.
{: .notice--success}
{% endraw %}
