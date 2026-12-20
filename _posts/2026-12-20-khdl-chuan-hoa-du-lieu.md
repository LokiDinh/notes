---
title: "Chuyên đề 2 · Chuẩn hóa dữ liệu và biến đổi log"
excerpt: "Vì sao thang đo quyết định kết quả của kNN, K-means, PCA và mạng nơ-ron; StandardScaler, MinMaxScaler, RobustScaler khác nhau thế nào; biến đổi log khác chuẩn hóa ở đâu; và vì sao phải fit bộ chuẩn hóa trong Pipeline. Kèm mô phỏng tương tác."
permalink: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/chuan-hoa-du-lieu/
tags:
  - chuyên đề KHDL
  - Khoa học dữ liệu ứng dụng
  - chuẩn hóa dữ liệu
  - StandardScaler
  - MinMaxScaler
  - RobustScaler
  - biến đổi log
  - thang đo
  - khoảng cách Euclid
  - kNN
  - K-means
  - PCA
  - Pipeline
  - rò rỉ dữ liệu
  - scikit-learn
chuyen_de_stt: 2
ban_nhap: true
mathjax: true
toc: true
toc_label: "Trong bài"
toc_sticky: true
---

[‹ Khoa học dữ liệu ứng dụng](/notes/thong-ke-kinh-te/khdl-ung-dung/)

**Bản nháp:** bài do AI soạn từ slide bài giảng môn Khoa học dữ liệu ứng dụng, chưa được duyệt. Chuyên đề 2/22, chặng 1 (nền tảng và chống bẫy), liên quan Buổi 4, 6, 7, 8, 10.
{: .notice--warning}

{% raw %}
Máy tính không hiểu "triệu đồng", "điểm tín dụng" hay "số tháng trễ nợ" có ý nghĩa gì ngoài đời. Nó chỉ nhìn thấy các con số trần trụi. Nếu một cột mang giá trị hàng chục nghìn còn cột khác chỉ dao động từ 0 đến 5, nhiều thuật toán học máy sẽ mặc nhiên coi cột số lớn là quan trọng hơn.

Chuẩn hóa dữ liệu (feature scaling) và biến đổi log (log transformation) là hai công cụ tiền xử lý nền tảng giúp bạn đưa dữ liệu về đúng hình dạng trước khi mô hình học. Hai kỹ thuật này thường đi cùng nhau, nhưng giải quyết hai vấn đề hoàn toàn khác biệt. Hiểu rõ *vì sao* cần chúng sẽ giúp bạn tránh được cả hai sai lầm: quên chuẩn hóa khi thuật toán đòi hỏi, hoặc chuẩn hóa máy móc khi không nên làm.

## Vì sao thang đo lại quan trọng

Mỗi họ thuật toán "nhìn" dữ liệu theo một cơ chế toán học riêng. Thang đo (scale) của biến đầu vào sẽ tác động trực tiếp đến kết quả thông qua bốn cơ chế chính sau.

### 1. Thuật toán dựa trên khoảng cách

Các thuật toán như kNN hay phân cụm K-means đo sự "giống nhau" giữa hai đối tượng bằng khoảng cách hình học, phổ biến nhất là khoảng cách Euclid giữa hai điểm $x$ và $y$ có $p$ biến:

$$d(x, y) = \sqrt{\sum_{j=1}^{p} (x_j - y_j)^2}$$

Hãy xét ví dụ hai cặp khách hàng được mô tả bằng *(điểm tín dụng, thu nhập)*:

* Cặp 1 gồm $(500; 40.000\text{ USD})$ và $(600; 40.000\text{ USD})$. Họ chênh nhau 100 điểm tín dụng nhưng cùng thu nhập. Khoảng cách Euclid là $100$.
* Cặp 2 gồm $(500; 40.000\text{ USD})$ và $(500; 39.800\text{ USD})$. Họ cùng điểm tín dụng và chỉ chênh 200 USD thu nhập (tức $0{,}5\%$). Khoảng cách Euclid là $200$.

Bằng mắt thường, Cặp 2 giống nhau hơn hẳn. Thế nhưng thuật toán lại tính khoảng cách của Cặp 2 lớn gấp đôi Cặp 1. Nguyên nhân là biến thu nhập có đơn vị lớn đã lấn át hoàn toàn biến điểm tín dụng. Tương tự trong phân cụm K-means, chỉ cần đổi đơn vị thu nhập từ triệu đồng sang chục triệu đồng (chia cho 10), người "gần khách A nhất" có thể lập tức đổi từ khách B sang khách C dù dữ liệu thực tế không hề thay đổi.

Trên dữ liệu vỡ nợ thẻ tín dụng (cùng $k = 50$), kNN không chuẩn hóa chỉ đạt AUC $0{,}631$. Chỉ cần đưa các biến về cùng thang đo, AUC vọt lên $0{,}738$.

### 2. Thuật toán dựa trên phương sai

Phân tích thành phần chính (PCA) tìm các trục mới theo hướng có phương sai lớn nhất. Phương sai phụ thuộc trực tiếp vào bình phương đơn vị đo. Nếu một biến có biên độ số lớn hơn hẳn các biến khác, trục chính đầu tiên (PC1) sẽ bị kéo xoay hẳn về phía biến đó.

Trên bộ dữ liệu Wholesale, nếu đổi đơn vị cột chi tiêu `Fresh` bằng cách chia cho $1.000$ và giữ nguyên các cột còn lại, PC1 lập tức đổi hướng từ chủ yếu theo `Fresh` sang chủ yếu theo `Grocery` và `Milk`. Trên bộ dữ liệu Wine, trước khi chuẩn hóa, một biến có đơn vị lớn kéo PC1 chiếm tới $99{,}8\%$ tổng phương sai; sau khi chuẩn hóa, tỷ lệ này trở về mức thực chất là $36{,}2\%$.

### 3. Thuật toán tối ưu bằng gradient

Mạng nơ-ron truyền thẳng (MLP) và hồi quy Logistic học trọng số bằng cách đi từng bước nhỏ theo độ dốc (gradient descent) để giảm hàm mất mát. Khi một biến như hạn mức tín dụng lên tới hàng trăm nghìn còn trạng thái trễ nợ chỉ vài đơn vị, bề mặt hàm mất mát sẽ bị kéo dẹt và méo mó.

Trong tình huống đó, thuật toán tối ưu rất khó dò đường đi xuống đáy và dễ bị kẹt hoặc không hội tụ. Thực nghiệm trên dữ liệu vỡ nợ cho thấy mạng MLP 10 nút không chuẩn hóa chỉ đạt AUC kiểm định $0{,}592$. Khi thêm bước chuẩn hóa đầu vào, AUC tăng mạnh lên $0{,}760$. Với hồi quy Logistic, chuẩn hóa cũng kéo AUC kiểm định chéo từ $0{,}647$ lên $0{,}711$.

### 4. Thuật toán có phạt điều chuẩn

Hồi quy Ridge (phạt L2 theo $\sum \beta_j^2$), Lasso (phạt L1 theo $\sum \vert \beta_j \vert$) và Logistic có điều chuẩn đều cộng thêm mức phạt lên độ lớn của hệ số $\beta_j$. Nếu biến $X_1$ đo bằng triệu đồng còn $X_2$ đo bằng đồng, hệ số của $X_2$ tự nhiên sẽ nhỏ hơn một triệu lần dù tác động thực tế như nhau. Không chuẩn hóa trước sẽ khiến mức phạt đánh nặng một cách bất công lên các biến có đơn vị lớn.

Máy không biết biến nào quan trọng hơn; nó chỉ thấy độ lớn của con số. Chuẩn hóa giúp các biến đứng trên cùng một vạch xuất phát trước khi thuật toán tính khoảng cách, phương sai, độ dốc hay mức phạt.
{: .notice--info}

## Các cách chuẩn hóa

Có nhiều cách đưa các biến số về cùng thang đo. Hai cách phổ biến nhất trong môn học là chuẩn hóa z-score (`StandardScaler`) và chuẩn hóa Min-Max (`MinMaxScaler`). Ngoài ra, trong thực hành khi dữ liệu có ngoại lai rất mạnh, bạn có thể gặp thêm `RobustScaler`.

### 1. Chuẩn hóa z-score (`StandardScaler`)

Đây là lựa chọn mặc định trong hầu hết các bài toán hồi quy, phân loại, phân cụm và PCA. Với từng biến $x$, ta lấy giá trị trừ đi trung bình mẫu $\bar{x}$ rồi chia cho độ lệch chuẩn $s$:

$$z = \frac{x - \bar{x}}{s}$$

Ví dụ, thu nhập trung bình là 20 triệu đồng và độ lệch chuẩn là 5 triệu đồng. Một khách hàng có thu nhập 30 triệu đồng sẽ nhận giá trị:

$$z = \frac{30 - 20}{5} = 2$$

Con số $2$ có nghĩa trực quan là khách hàng này cao hơn mức trung bình đúng 2 độ lệch chuẩn. Sau khi chuẩn hóa bằng `StandardScaler`, mọi cột đều có trung bình bằng $0$ và độ lệch chuẩn bằng $1$. Khi đó, việc bạn ghi thu nhập bằng triệu đồng hay chục triệu đồng không còn làm thay đổi kết quả nữa.

### 2. Chuẩn hóa Min-Max (`MinMaxScaler`)

Cách này nén toàn bộ giá trị của biến vào một đoạn cố định, thường là $[0, 1]$:

$$x_{\text{scaled}} = \frac{x - x_{\min}}{x_{\max} - x_{\min}}$$

Sau biến đổi, giá trị nhỏ nhất thành $0$ và giá trị lớn nhất thành $1$. Cách này dễ hình dung khi bạn cần mọi biến nằm gọn trong một khoảng chặn cụ thể. Tuy nhiên, nó rất nhạy với ngoại lai: chỉ cần một điểm dữ liệu lớn bất thường (làm $x_{\max}$ tăng vọt), toàn bộ các điểm bình thường còn lại sẽ bị ép dí sát về gần $0$.

### 3. Chuẩn hóa bền vững (`RobustScaler` – mở rộng)

Vì cả trung bình, độ lệch chuẩn lẫn giá trị cực đại đều dễ bị ngoại lai kéo lệch, `scikit-learn` cung cấp thêm `RobustScaler`. Phương pháp này trừ đi trung vị ($Q_2$) và chia cho khoảng tứ phân vị ($\text{IQR} = Q_3 - Q_1$):

$$x_{\text{robust}} = \frac{x - Q_2}{Q_3 - Q_1}$$

| Phương pháp | Công thức cốt lõi | Thang đo sau xử lý | Điểm yếu chính | Khi nào nên dùng |
| --- | --- | --- | --- | --- |
| `StandardScaler` | Trừ trung bình, chia độ lệch chuẩn | Trung bình $0$, độ lệch chuẩn $1$ | Chịu ảnh hưởng nếu có ngoại lai cực đoan | Mặc định cho Ridge, Lasso, Logistic, kNN, MLP, PCA, K-means |
| `MinMaxScaler` | Trừ min, chia khoảng $(\max - \min)$ | Đoạn $[0, 1]$ | Rất nhạy với một điểm cực đại/cực tiểu | Khi cần giá trị nằm chặt trong $[0, 1]$ và dữ liệu ít ngoại lai |
| `RobustScaler` | Trừ trung vị, chia IQR | Tâm ở $0$, thang theo IQR | Không chặn đầu cuối cố định | Khi dữ liệu còn nhiều ngoại lai thật không thể loại bỏ |

## Biến đổi log: khác gì chuẩn hóa

Nhiều người mới học hay nhầm lẫn rằng chuẩn hóa `StandardScaler` sẽ làm dữ liệu "đẹp hơn" hoặc "chuẩn hơn" (gần phân phối chuẩn hình chuông hơn). Điều này không đúng.

Chuẩn hóa chỉ là phép biến đổi tuyến tính: nó dịch chuyển gốc tọa độ và co giãn thước đo, nhưng **không làm thay đổi hình dạng phân phối**. Một biến chi tiêu bị lệch phải mạnh thì sau khi chuẩn hóa z-score vẫn lệch phải y nguyên như cũ.
{: .notice--info}

Trong dữ liệu kinh doanh (như doanh thu, chi tiêu, thu nhập, hạn mức), phân phối thường lệch phải rất mạnh: đa số khách hàng có giá trị nhỏ, còn một vài khách chi cực lớn. Nếu chỉ chuẩn hóa, vài khách chi cực lớn đó vẫn nằm rất xa phần còn lại và tiếp tục kéo lệch tâm cụm K-means hoặc kéo xoay trục chính PCA.

Lúc này ta cần **biến đổi logarit** (thường là log tự nhiên $\ln$):

$$x_{\text{log}} = \ln(x)$$

Biến đổi log là một phép biến đổi phi tuyến. Nó nén mạnh phần đuôi dài bên phải và chuyển trọng tâm của thuật toán từ **chênh lệch tuyệt đối** sang **chênh lệch theo tỷ lệ**. Hãy xem ví dụ:

* Từ $100$ lên $1.000$ chênh nhau $900$ đơn vị.
* Từ $10.000$ lên $100.000$ chênh nhau $90.000$ đơn vị.

Trên thang gốc, khoảng cách thứ hai lớn gấp 100 lần khoảng cách thứ nhất. Nhưng cả hai đều là mức tăng **gấp 10 lần**. Sau khi lấy logarit, hai khoảng cách này trở nên bằng nhau ($\ln(1.000) - \ln(100) = \ln(100.000) - \ln(10.000) = \ln(10)$).

### Những lưu ý thực hành khi dùng log

1. **Điều kiện giá trị dương:** Hàm $\ln(x)$ chỉ xác định khi $x > 0$ (như bộ dữ liệu Wholesale có giá trị nhỏ nhất là $3$). Nếu dữ liệu không âm nhưng có chứa số $0$, bạn có thể dùng `np.log1p` tính theo công thức $\ln(1 + x)$ và ghi rõ lựa chọn này trong báo cáo.
2. **Thứ tự thực hiện:** Luôn **lấy log trước, chuẩn hóa sau**. Vì log thay đổi hình dạng phân phối và nén ngoại lai, còn `StandardScaler` sau đó mới đưa các biến đã nén về cùng trung bình $0$, độ lệch chuẩn $1$. (Lưu ý: không bao giờ lấy log sau `StandardScaler` vì z-score có giá trị âm).
3. **Câu hỏi nghiệp vụ:** Trước khi lấy log, hãy hỏi xem với quyết định quản lý hiện tại, khác biệt *"gấp mấy lần"* hay *"hơn bao nhiêu tiền"* quan trọng hơn. Nếu mục tiêu của bạn chính là phát hiện nhóm khách VIP chi tiêu khổng lồ, việc lấy log có thể vô tình làm mờ đi sự nổi bật của họ.
4. **Diễn giải kết quả:** Sau khi phân cụm xong trên dữ liệu đã log và chuẩn hóa, đừng báo cáo con số z-score hay log cho người quản lý. Hãy lập bảng hồ sơ cụm bằng trung bình và trung vị tính trên **đơn vị gốc** để dễ đọc.

## Thuật toán nào cần và không cần chuẩn hóa

Không phải mô hình nào cũng nhạy với thang đo. Sự khác biệt nằm ở cách thuật toán sử dụng con số đầu vào.

| Nhóm thuật toán | Thuật toán tiêu biểu | Cần chuẩn hóa? | Lý do cốt lõi |
| --- | --- | --- | --- |
| Dựa trên khoảng cách | kNN, K-means, Phân cụm phân cấp | **Có** (cân nhắc khi cùng đơn vị) | Khoảng cách Euclid bị biến có đơn vị lớn lấn át |
| Dựa trên phương sai | PCA | **Có** (khi khác đơn vị) | Trục chính ưu tiên biến có phương sai lớn nhất |
| Tuyến tính có điều chuẩn & SVM | Ridge, Lasso, Logistic (`C`), SVM | **Bắt buộc** | Mức phạt hệ số và lề phân tách phụ thuộc thang đo biến |
| Mạng nơ-ron | MLP (`MLPClassifier`, `MLPRegressor`) | **Bắt buộc** | Gradient descent khó hội tụ khi thang đo lệch nhau |
| Dựa trên cây | Cây quyết định, Random Forest, Boosting | **Không cần** | Chỉ so sánh thứ tự từng biến một ($x_j \le t$) để cắt nhánh |

### Vì sao mô hình cây không cần chuẩn hóa?

Tại mỗi nút, cây quyết định chỉ hỏi một câu độc lập trên từng biến, chẳng hạn: *"Thu nhập có lớn hơn 20 triệu không?"*. Dù bạn đổi thu nhập sang 20.000 nghìn đồng hay lấy z-score thành $0{,}5$, thứ tự lớn bé giữa các khách hàng không hề đổi. Cây vẫn cắt ra đúng hai nhóm khách hàng y hệt như cũ. Vì Random Forest và Boosting (dùng cây) đều ghép từ các cây quyết định, chúng cũng bất biến với các phép biến đổi đơn điệu như chuẩn hóa hay lấy log.

### Chuẩn hóa là một lựa chọn có hệ quả

Với kNN, Ridge, Lasso hay MLP, chuẩn hóa gần như là bắt buộc. Nhưng với **K-means và PCA**, bạn cần suy nghĩ kỹ nếu các biến đã **cùng một đơn vị đo**.

Chuẩn hóa ngầm giả định rằng chênh lệch 1 độ lệch chuẩn ở biến nào cũng quan trọng ngang nhau. Nếu một biến thực tế ít biến thiên và chủ yếu chứa nhiễu, việc chia cho độ lệch chuẩn nhỏ của nó sẽ vô tình phóng đại nhiễu lên ngang hàng với biến tách nhóm tốt.

Minh chứng rõ ràng nằm ở bộ dữ liệu hoa Iris (4 số đo kích thước cánh và đài hoa đều cùng đơn vị cm). Khi chạy K-means 3 cụm, độ khớp với tên loài thật đo bằng chỉ số ARI đạt $0{,}73$ nếu để nguyên dữ liệu gốc, nhưng lại giảm xuống $0{,}62$ sau khi chuẩn hóa. Điều này không có nghĩa là bạn nên bỏ chuẩn hóa, mà nhắc bạn phải quyết định dựa trên ý nghĩa biến, thử so sánh kết quả và ghi rõ lựa chọn vào báo cáo.

## Chuẩn hóa đúng chỗ: fit trên tập train, đặt trong Pipeline để tránh rò rỉ

Một trong những lỗi âm thầm và phổ biến nhất của người mới học là gọi `StandardScaler().fit_transform(X)` trên toàn bộ bảng dữ liệu **trước khi** tách tập huấn luyện (train) và tập kiểm tra (test).

Làm như vậy gây ra **rò rỉ dữ liệu (data leakage)**. Lý do là trung bình $\bar{x}$ và độ lệch chuẩn $s$ lúc này đã chứa thông tin của tập test — phần dữ liệu lẽ ra phải được niêm phong như đề thi thật. Tương tự, nếu bạn chuẩn hóa trên toàn bộ `X_train` trước khi chạy kiểm tra chéo (cross-validation), thông tin từ fold dùng để chấm điểm đã lọt vào bước chuẩn hóa của các fold dùng để học.

Quy tắc bất biến để chống rò rỉ là:

1. Tách và khóa chặt tập test ngay từ đầu.
2. Chỉ gọi `fit` (học $\bar{x}$ và $s$) trên tập huấn luyện, sau đó dùng chính $\bar{x}$ và $s$ đã học đó để `transform` cho tập validation và tập test.
3. Đóng gói toàn bộ các bước tiền xử lý (biến đổi log, điền khuyết, chuẩn hóa) cùng với mô hình vào một `Pipeline`. Khi chạy kiểm tra chéo, `scikit-learn` sẽ tự động `fit` lại bộ chuẩn hóa riêng biệt bên trong phần train của từng fold.

Luôn đặt `StandardScaler` vào bên trong `Pipeline`. Ngoài ra, nếu bạn gắn cùng một bộ tiền xử lý vào nhiều mô hình khác nhau để so sánh, hãy bọc nó bằng hàm `clone()` để tránh việc mô hình chạy sau ghi đè tham số đã học của mô hình chạy trước.
{: .notice--info}

## Đoạn code mẫu scikit-learn

Đoạn mã dưới đây minh họa cách ghép biến đổi log (`np.log1p`), điền dữ liệu thiếu (`SimpleImputer`), chuẩn hóa z-score (`StandardScaler`) và mô hình phân loại vào một `Pipeline` hoàn chỉnh, sau đó đánh giá bằng kiểm tra chéo phân tầng để chống rò rỉ tuyệt đối.

~~~python
import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import FunctionTransformer, StandardScaler

# Giả sử X_train, y_train đã được tách riêng và tập test đã khóa lại
# X_train chứa các biến số không âm bị lệch phải và khác đơn vị đo

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

pipe_knn = make_pipeline(
    SimpleImputer(strategy="median"),
    FunctionTransformer(np.log1p, feature_names_out="one-to-one"),
    StandardScaler(),
    KNeighborsClassifier(n_neighbors=25),
)

# Trong mỗi fold, imputer và scaler chỉ fit trên 4 phần train rồi transform phần còn lại
auc_scores = cross_val_score(pipe_knn, X_train, y_train, cv=cv, scoring="roc_auc")
print("AUC trung bình:", round(auc_scores.mean(), 3))
print("Độ lệch chuẩn:", round(auc_scores.std(), 3))
~~~

Lưu ý thứ tự trong `Pipeline`: điền khuyết trước, rồi mới lấy `log1p`, sau cùng mới đến `StandardScaler` và mô hình. Nếu dữ liệu có cả cột số cần log, cột số có giá trị âm (không log được) và cột phân loại cần mã hóa `OneHotEncoder`, bạn chỉ cần gom chúng bằng `ColumnTransformer` rồi đặt vào bước đầu của `Pipeline`.

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/chuan-hoa-du-lieu/mo-phong/" title="Mô phỏng chuẩn hóa dữ liệu" loading="lazy" style="width:100%;height:700px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/chuan-hoa-du-lieu/mo-phong/){: target="_blank"}
{% raw %}
## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Sau khi chuẩn hóa một biến chi tiêu bị lệch phải bằng `StandardScaler`, phân phối của biến này có trở thành phân phối chuẩn hình chuông không?</summary>

Không. `StandardScaler` chỉ là phép biến đổi tuyến tính giúp đưa trung bình về $0$ và độ lệch chuẩn về $1$, hoàn toàn không làm thay đổi hình dạng phân phối. Biến lệch phải vẫn giữ nguyên độ lệch phải; muốn nén đuôi dài bên phải, bạn cần dùng phép biến đổi phi tuyến như lấy logarit trước khi chuẩn hóa.

</details>

<details markdown="1">
<summary>Câu hỏi: Vì sao thuật toán kNN và mạng nơ-ron MLP bắt buộc phải chuẩn hóa đầu vào, còn Random Forest thì không cần?</summary>

kNN tính khoảng cách Euclid giữa các điểm nên biến có đơn vị lớn sẽ lấn át biến có đơn vị nhỏ, còn MLP tối ưu trọng số bằng gradient descent nên thang đo lệch nhau làm thuật toán rất khó hội tụ. Ngược lại, Random Forest gồm các cây quyết định chỉ cắt nhánh theo thứ tự lớn bé trên từng biến riêng lẻ, nên việc đổi đơn vị hay chuẩn hóa không làm thay đổi cách chia dữ liệu.

</details>

<details markdown="1">
<summary>Câu hỏi: Điều gì sai nếu bạn chạy `StandardScaler().fit_transform(X_train)` trước rồi mới đưa dữ liệu đó vào hàm `cross_val_score`?</summary>

Cách làm này gây rò rỉ dữ liệu giữa các fold trong kiểm tra chéo. Trung bình và độ lệch chuẩn đã được tính từ toàn bộ `X_train`, bao gồm cả phần đang đóng vai trò tập kiểm định của từng fold. Cách đúng là đặt `StandardScaler()` vào bên trong `Pipeline` để mỗi fold chỉ học tham số chuẩn hóa từ phần huấn luyện của riêng nó.

</details>

## Tóm lại

1. **Thang đo quyết định kết quả** với mọi thuật toán dùng khoảng cách (kNN, K-means), phương sai (PCA), gradient (MLP) hay phạt hệ số (Ridge, Lasso, Logistic); riêng mô hình cây (Cây quyết định, Random Forest, Boosting) không cần chuẩn hóa.
2. **Chuẩn hóa đổi thước đo, log đổi hình dạng:** `StandardScaler` đưa biến về trung bình $0$, độ lệch chuẩn $1$ nhưng giữ nguyên độ lệch; biến đổi log ($\ln(x)$ hoặc $\ln(1 + x)$) nén đuôi phải và chuyển chênh lệch tuyệt đối thành tỷ lệ.
3. **Luôn lấy log trước, chuẩn hóa sau** và kiểm tra xem bài toán nghiệp vụ cần so sánh theo tỷ lệ hay theo chênh lệch tuyệt đối; cân nhắc kỹ khi chuẩn hóa các biến đã cùng đơn vị đo trong K-means hoặc PCA.
4. **Chống rò rỉ tuyệt đối** bằng cách khóa tập test từ đầu và đặt mọi bước biến đổi, điền khuyết, chuẩn hóa vào bên trong `Pipeline`.
{% endraw %}
