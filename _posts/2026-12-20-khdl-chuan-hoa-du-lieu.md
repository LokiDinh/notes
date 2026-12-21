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
Máy tính không hiểu "triệu đồng", "điểm tín dụng" hay "số tháng trễ nợ" có ý nghĩa gì ngoài đời. Nó chỉ nhìn thấy các con số trần trụi. Giả sử một cột mang giá trị hàng chục nghìn, còn cột khác chỉ dao động từ 0 đến 5. Khi đó nhiều thuật toán học máy sẽ mặc nhiên coi cột số lớn là quan trọng hơn.

Bài này nói về hai công cụ tiền xử lý nền tảng. Thứ nhất là **chuẩn hóa** (feature scaling): đưa các biến về cùng một thước đo. Trong bài, "chuẩn hóa" là tên chung; chuẩn hóa z-score, Min-Max hay Robust là các cách làm cụ thể. Thứ hai là **biến đổi log** (log transformation): nén các giá trị quá lớn để phân phối bớt lệch.

Hai kỹ thuật này thường đi cùng nhau nhưng giải quyết hai vấn đề khác nhau. Hiểu *vì sao* cần chúng giúp bạn tránh hai sai lầm ngược chiều: quên chuẩn hóa khi thuật toán đòi hỏi, hoặc chuẩn hóa máy móc khi không nên.

## Vì sao thang đo lại quan trọng

Mỗi họ thuật toán "nhìn" dữ liệu theo một cơ chế riêng. Thang đo (scale) của biến đầu vào tác động tới kết quả qua bốn cơ chế chính sau.

### 1. Thuật toán dựa trên khoảng cách

kNN và phân cụm K-means coi hai khách hàng là "giống nhau" khi họ nằm gần nhau. Hãy xét hai cặp khách hàng, mỗi người mô tả bằng *(điểm tín dụng, thu nhập)*:

* Cặp 1 gồm $(500; 40.000\text{ USD})$ và $(600; 40.000\text{ USD})$. Họ cùng thu nhập nhưng chênh nhau 100 điểm tín dụng.
* Cặp 2 gồm $(500; 40.000\text{ USD})$ và $(500; 39.800\text{ USD})$. Họ cùng điểm tín dụng và chỉ chênh 200 USD thu nhập (tức $0{,}5\%$).

Bằng mắt thường, Cặp 2 giống nhau hơn hẳn. Nhưng thuật toán đo độ gần bằng **khoảng cách Euclid** (Euclidean distance): lấy chênh lệch của từng biến, bình phương lên, cộng lại rồi lấy căn. Viết thành công thức cho hai điểm $x$ và $y$ có $p$ biến:

$$d(x, y) = \sqrt{\sum_{j=1}^{p} (x_j - y_j)^2}$$

Theo công thức này, Cặp 1 cách nhau $100$, còn Cặp 2 cách nhau $200$, xa gấp đôi. Lý do là thu nhập được ghi bằng những con số rất lớn nên lấn át hoàn toàn điểm tín dụng.

![Ba khách hàng A, B, C trên thang gốc và sau chuẩn hóa z-score](/notes/assets/img/khdl/chuan-hoa-du-lieu-khoang-cach.svg)

*Hình 1. Trên thang gốc, 200 USD trông xa gấp đôi 100 điểm tín dụng. Sau chuẩn hóa, mỗi biến được đo bằng số bước lệch chuẩn của chính nó, nên Cặp 2 gần như trùng nhau còn Cặp 1 cách nhau một bước (giả sử độ lệch chuẩn của điểm tín dụng là 100, của thu nhập là 10.000 USD).*
{: .text-center}

Chỉ cần đổi đơn vị cũng đủ thay đổi kết quả. Trong K-means, nếu ghi thu nhập bằng chục triệu đồng thay cho triệu đồng (chia cho 10), người "gần khách A nhất" có thể đổi từ khách B sang khách C. Dữ liệu thực tế không hề thay đổi.

Trên dữ liệu vỡ nợ thẻ tín dụng (cùng $k = 50$), kNN không chuẩn hóa chỉ đạt AUC $0{,}631$; sau khi đưa các biến về cùng thang đo, AUC tăng lên $0{,}738$. **AUC** (area under the ROC curve) đo khả năng mô hình xếp khách vỡ nợ lên trên khách không vỡ nợ. AUC bằng $0{,}5$ là đoán mò, bằng $1$ là xếp đúng hoàn toàn.

### 2. Thuật toán dựa trên phương sai

Phân tích thành phần chính (PCA) gộp nhiều biến thành vài trục mới. Trục đầu tiên, gọi là **PC1** (first principal component), là hướng mà dữ liệu trải rộng nhất. Phương sai tính theo bình phương đơn vị đo. Vì vậy, biến nào được ghi bằng con số lớn hơn hẳn sẽ kéo PC1 xoay về phía nó.

Trên bộ dữ liệu Wholesale, thử chia cột chi tiêu `Fresh` cho $1.000$ và giữ nguyên các cột khác. PC1 lập tức đổi hướng: trước đó chủ yếu theo `Fresh`, sau đó chủ yếu theo `Grocery` và `Milk`.

Trên bộ dữ liệu Wine, một biến ghi bằng con số lớn làm PC1 chiếm tới $99{,}8\%$ tổng phương sai. Sau khi chuẩn hóa, tỷ lệ này trở về mức thực chất là $36{,}2\%$.

### 3. Thuật toán tối ưu bằng gradient

Mạng nơ-ron truyền thẳng (MLP) học trọng số bằng **gradient descent**. Mỗi lần, thuật toán đi một bước nhỏ theo hướng dốc xuống của **hàm mất mát** (loss function), tức thước đo mức sai của mô hình. Hãy hình dung đang dò đường xuống đáy một thung lũng.

Giả sử hạn mức tín dụng lên tới hàng trăm nghìn, còn trạng thái trễ nợ chỉ vài đơn vị. Thung lũng khi đó bị kéo thành một khe dài và hẹp. Bước đi quá to thì văng khỏi khe, quá nhỏ thì đi mãi chưa tới đáy. Thuật toán dễ bị kẹt hoặc không hội tụ.

Hình ảnh thung lũng chỉ đúng khi có hai trọng số. Mạng nơ-ron thật có hàng nghìn trọng số, nhưng cơ chế "thang đo lệch thì khó dò đường" vẫn giữ nguyên.
{: .notice--info}

Thực nghiệm trên dữ liệu vỡ nợ: mạng MLP 10 nút không chuẩn hóa chỉ đạt AUC $0{,}592$ trên tập validation. Khi thêm bước chuẩn hóa đầu vào, AUC tăng lên $0{,}760$.

Với hồi quy Logistic, chuẩn hóa cũng kéo AUC xác thực chéo từ $0{,}647$ lên $0{,}711$. Mức tăng này đến từ hai nguồn. `LogisticRegression` mặc định có phạt hệ số (xem ý 4), và bộ giải có giới hạn số vòng lặp nên dễ dừng trước khi hội tụ. Logistic không phạt, nếu đã hội tụ, cho cùng dự báo dù bạn ghi biến bằng đơn vị nào.

### 4. Thuật toán có phạt điều chuẩn

Hồi quy Ridge (phạt theo $\sum \beta\_j^2$), Lasso (phạt theo $\sum \vert \beta\_j \vert$) và Logistic có điều chuẩn đều cộng thêm một khoản phạt cho hệ số lớn. Hệ số $\beta\_j$ cho biết kết quả đổi bao nhiêu khi biến $j$ tăng một đơn vị.

Xét hai biến có tác động thực tế như nhau. $X\_1$ ghi bằng triệu đồng nên là những con số nhỏ (ví dụ $30$). $X\_2$ ghi bằng đồng nên là những con số khổng lồ (ví dụ $30.000.000$). Để tạo cùng tác động, hệ số của $X\_1$ phải lớn gấp một triệu lần hệ số của $X\_2$.

Mức phạt chỉ nhìn độ lớn của hệ số. Vì vậy biến ghi bằng con số nhỏ ($X\_1$) bị phạt rất nặng, còn biến ghi bằng con số lớn ($X\_2$) gần như thoát phạt. Chuẩn hóa trước sẽ xóa sự bất công này.

Máy không biết biến nào quan trọng hơn; nó chỉ thấy độ lớn của con số. Chuẩn hóa giống như đổi mọi số đo trong phòng thí nghiệm về cùng một đơn vị (g và mg về cùng g) trước khi so sánh. Khác ở chỗ: chuẩn hóa không đổi về một đơn vị vật lý chung, mà đổi về "số bước lệch chuẩn so với mức trung bình".
{: .notice--info}

## Các cách chuẩn hóa

Có nhiều cách đưa các biến về cùng thang đo. Hai cách phổ biến nhất trong môn học là chuẩn hóa z-score (`StandardScaler`) và chuẩn hóa Min-Max (`MinMaxScaler`). Khi dữ liệu có ngoại lai rất mạnh, bạn có thể gặp thêm `RobustScaler`.

### 1. Chuẩn hóa z-score (`StandardScaler`)

Đây là lựa chọn mặc định trong hầu hết bài toán hồi quy, phân loại, phân cụm và PCA. Ví dụ, thu nhập trung bình là 20 triệu đồng và độ lệch chuẩn là 5 triệu đồng. Một khách có thu nhập 30 triệu đồng cao hơn trung bình 10 triệu, tức đúng 2 độ lệch chuẩn. Giá trị chuẩn hóa của khách đó là $2$.

Nói bằng lời: lấy giá trị trừ đi trung bình $\bar{x}$, rồi chia cho độ lệch chuẩn $s$, để biết nó cách mức trung bình bao nhiêu bước lệch chuẩn:

$$z = \frac{x - \bar{x}}{s} = \frac{30 - 20}{5} = 2$$

Trên dữ liệu đã dùng để `fit` (thường là tập huấn luyện), mọi cột sau chuẩn hóa có trung bình $0$ và độ lệch chuẩn $1$. Trên tập test, hai con số này chỉ xấp xỉ. Khi đó, ghi thu nhập bằng triệu đồng hay chục triệu đồng không còn làm thay đổi kết quả.

`StandardScaler` tính độ lệch chuẩn bằng cách chia cho $n$ (số quan sát), không phải $n - 1$ như độ lệch chuẩn mẫu trong thống kê. Với dữ liệu vài trăm dòng trở lên, khác biệt này không đáng kể.
{: .notice--info}

### 2. Chuẩn hóa Min-Max (`MinMaxScaler`)

Cách này nén toàn bộ giá trị của biến vào một đoạn cố định, thường là $[0, 1]$. Giá trị nhỏ nhất thành $0$, giá trị lớn nhất thành $1$, các giá trị khác nằm theo tỷ lệ ở giữa:

$$x_{\text{scaled}} = \frac{x - x_{\min}}{x_{\max} - x_{\min}}$$

Cách này dễ hình dung khi bạn cần mọi biến nằm gọn trong một khoảng chặn. Tuy nhiên, nó rất nhạy với ngoại lai. Chỉ cần một điểm lớn bất thường làm $x\_{\max}$ tăng vọt, mọi điểm bình thường sẽ bị ép sát về gần $0$.

### 3. Chuẩn hóa bền vững (`RobustScaler` – mở rộng)

Trung bình, độ lệch chuẩn và giá trị lớn nhất đều dễ bị ngoại lai kéo lệch. Vì vậy `scikit-learn` có thêm `RobustScaler`: trừ đi trung vị ($Q\_2$), rồi chia cho khoảng tứ phân vị (IQR, độ rộng của nửa giữa dữ liệu):

$$x_{\text{robust}} = \frac{x - Q_2}{Q_3 - Q_1}$$

| Phương pháp | Công thức cốt lõi | Thang đo sau xử lý | Điểm yếu chính | Khi nào nên dùng |
| --- | --- | --- | --- | --- |
| `StandardScaler` | Trừ trung bình, chia độ lệch chuẩn | Trung bình $0$, độ lệch chuẩn $1$ | Chịu ảnh hưởng nếu có ngoại lai cực đoan | Mặc định cho Ridge, Lasso, Logistic, kNN, MLP, PCA, K-means |
| `MinMaxScaler` | Trừ min, chia khoảng $(\max - \min)$ | Đoạn $[0, 1]$ | Rất nhạy với một điểm cực đại/cực tiểu | Khi cần giá trị nằm chặt trong $[0, 1]$ và dữ liệu ít ngoại lai |
| `RobustScaler` | Trừ trung vị, chia IQR | Tâm ở $0$, thang theo IQR | Không chặn đầu cuối cố định | Khi dữ liệu còn nhiều ngoại lai thật không thể loại bỏ |

## Biến đổi log: khác gì chuẩn hóa

Nhiều người mới học nghĩ rằng `StandardScaler` làm dữ liệu "chuẩn hơn", tức gần phân phối chuẩn hình chuông hơn. Điều này không đúng.

Chuẩn hóa chỉ là phép biến đổi tuyến tính: dời gốc và co giãn thước đo, nhưng **không làm thay đổi hình dạng phân phối**. Một biến chi tiêu lệch phải mạnh thì sau chuẩn hóa z-score vẫn lệch phải y như cũ.
{: .notice--info}

![Histogram thu nhập: dữ liệu gốc, sau StandardScaler, sau log rồi StandardScaler](/notes/assets/img/khdl/chuan-hoa-du-lieu-log-histogram.svg)

*Hình 2. Cùng 400 khách hàng. StandardScaler chỉ đổi số trên trục, độ lệch vẫn là 1,88. Lấy log trước rồi mới chuẩn hóa thì đuôi phải được nén, độ lệch còn khoảng 0.*
{: .text-center}

Trong dữ liệu kinh doanh như doanh thu, chi tiêu, thu nhập, hạn mức, phân phối thường lệch phải rất mạnh. Đa số khách có giá trị nhỏ, còn vài khách chi cực lớn. Nếu chỉ chuẩn hóa, vài khách đó vẫn nằm rất xa phần còn lại. Họ tiếp tục kéo lệch tâm cụm K-means hoặc kéo xoay trục PC1.

Lúc này ta cần **biến đổi logarit**, thường là log tự nhiên $\ln$:

$$x_{\text{log}} = \ln(x)$$

Biến đổi log là phép biến đổi phi tuyến. Nó nén mạnh phần đuôi dài bên phải. Nó cũng chuyển trọng tâm từ **chênh lệch tuyệt đối** sang **chênh lệch theo tỷ lệ**. Hãy xem ví dụ:

* Từ $100$ lên $1.000$ chênh nhau $900$ đơn vị.
* Từ $10.000$ lên $100.000$ chênh nhau $90.000$ đơn vị.

Trên thang gốc, khoảng cách thứ hai lớn gấp 100 lần khoảng cách thứ nhất. Nhưng cả hai đều là mức tăng **gấp 10 lần**. Sau khi lấy log, hai khoảng cách này bằng nhau: $\ln(1.000) - \ln(100) = \ln(100.000) - \ln(10.000) = \ln(10)$.

Thang pH trong Hóa học cũng là một thang log: mỗi bậc pH ứng với nồng độ ion H⁺ gấp 10 lần. Giới hạn của hình ảnh này: pH dùng log cơ số 10 và có dấu âm. Trong xử lý dữ liệu, ta thường dùng $\ln$ chỉ để nén đuôi, không để đặt ra một thang đo mới.
{: .notice--info}

### Những lưu ý thực hành khi dùng log

1. **Điều kiện giá trị dương:** $\ln(x)$ chỉ xác định khi $x > 0$. Bộ dữ liệu Wholesale dùng được log vì giá trị nhỏ nhất là $3$. Nếu dữ liệu không âm nhưng có số $0$, hãy dùng `np.log1p`, tức $\ln(1 + x)$, và ghi rõ lựa chọn này trong báo cáo.
2. **Thứ tự thực hiện:** Luôn **lấy log trước, chuẩn hóa sau**. Log đổi hình dạng phân phối và nén ngoại lai; `StandardScaler` sau đó mới đưa các biến đã nén về cùng thước. Đừng lấy log sau `StandardScaler`, vì z-score có giá trị âm.
3. **Câu hỏi nghiệp vụ:** Trước khi lấy log, hãy hỏi quyết định quản lý cần so sánh *"gấp mấy lần"* hay *"hơn bao nhiêu tiền"*. Nếu mục tiêu là tìm nhóm khách VIP chi tiêu khổng lồ, lấy log có thể làm mờ sự nổi bật của họ.
4. **Diễn giải kết quả:** Đừng báo cáo con số z-score hay log cho người quản lý. Hãy lập bảng hồ sơ cụm bằng trung bình và trung vị tính trên **đơn vị gốc**.

## Thuật toán nào cần và không cần chuẩn hóa

Không phải mô hình nào cũng nhạy với thang đo. Khác biệt nằm ở cách thuật toán dùng con số đầu vào.

| Nhóm thuật toán | Thuật toán tiêu biểu | Cần chuẩn hóa? | Lý do cốt lõi |
| --- | --- | --- | --- |
| Dựa trên khoảng cách | kNN, K-means, Phân cụm phân cấp | **Có** (cân nhắc khi cùng đơn vị) | Khoảng cách Euclid bị biến có con số lớn lấn át |
| Dựa trên phương sai | PCA | **Có** (khi khác đơn vị) | Trục chính ưu tiên biến có phương sai lớn nhất |
| Tuyến tính có điều chuẩn & SVM | Ridge, Lasso, Logistic (`C`), SVM | **Bắt buộc** | Mức phạt hệ số và lề phân tách phụ thuộc thang đo biến |
| Mạng nơ-ron | MLP (`MLPClassifier`, `MLPRegressor`) | **Bắt buộc** | Gradient descent khó hội tụ khi thang đo lệch nhau |
| Dựa trên cây | Cây quyết định, Random Forest, Boosting | **Không cần** | Chỉ so sánh thứ tự từng biến một ($x\_j \le t$) để cắt nhánh |

### Vì sao mô hình cây không cần chuẩn hóa?

Tại mỗi nút, cây quyết định chỉ hỏi một câu trên một biến, chẳng hạn: *"Thu nhập có lớn hơn 20 triệu không?"*. Bạn có thể đổi thu nhập sang 20.000 nghìn đồng hay sang z-score $0{,}5$. Thứ tự lớn bé giữa các khách vẫn không đổi, nên cây vẫn cắt ra đúng hai nhóm như cũ.

Random Forest và Boosting đều ghép từ các cây quyết định. Vì vậy chúng cũng bất biến với các phép biến đổi đơn điệu (giữ nguyên thứ tự) như chuẩn hóa hay lấy log.

### Chuẩn hóa là một lựa chọn có hệ quả

Với kNN, Ridge, Lasso hay MLP, chuẩn hóa gần như bắt buộc. Nhưng với **K-means và PCA**, bạn cần suy nghĩ kỹ nếu các biến đã **cùng một đơn vị đo**.

Chuẩn hóa ngầm giả định rằng chênh 1 độ lệch chuẩn ở biến nào cũng quan trọng như nhau. Giả sử một biến ít biến thiên và chủ yếu chứa nhiễu. Chia cho độ lệch chuẩn nhỏ của nó sẽ phóng đại nhiễu lên ngang hàng với biến tách nhóm tốt.

Bộ dữ liệu hoa Iris là ví dụ rõ: 4 số đo cánh và đài hoa đều tính bằng cm. Ta chạy K-means 3 cụm rồi đo độ khớp với tên loài thật bằng **ARI** (adjusted Rand index). ARI bằng $0$ là khớp như ngẫu nhiên, bằng $1$ là khớp hoàn toàn. Dữ liệu gốc cho ARI $0{,}73$, sau chuẩn hóa chỉ còn $0{,}62$.

Điều này không có nghĩa là nên bỏ chuẩn hóa. Nó nhắc bạn quyết định dựa trên ý nghĩa của biến, thử so sánh cả hai cách và ghi rõ lựa chọn vào báo cáo.

## Chuẩn hóa đúng chỗ: fit trên tập train, đặt trong Pipeline để tránh rò rỉ

Một lỗi âm thầm và rất phổ biến là gọi `StandardScaler().fit_transform(X)` trên cả bảng dữ liệu **trước khi** tách tập huấn luyện (train) và tập kiểm tra (test).

Làm vậy gây **rò rỉ dữ liệu** (data leakage). Trung bình $\bar{x}$ và độ lệch chuẩn $s$ lúc này đã chứa thông tin của tập test. Tập test lẽ ra phải được niêm phong như đề thi thật.

Hình ảnh "đề thi niêm phong" có giới hạn: ở đây không ai nhìn trộm đáp án, chỉ có vài con số tóm tắt ($\bar{x}$, $s$) lọt sang. Lượng rò rỉ thường nhỏ, nhưng vẫn làm điểm đánh giá đẹp hơn thực tế.
{: .notice--info}

Lỗi tương tự xảy ra trong xác thực chéo (cross-validation). Nếu chuẩn hóa trên toàn bộ `X_train` rồi mới chia fold, thông tin của fold dùng để chấm điểm đã lọt vào bước chuẩn hóa của các fold dùng để học.

Quy tắc để tránh rò rỉ do tiền xử lý:

1. Tách và khóa tập test ngay từ đầu.
2. Chỉ gọi `fit` (học $\bar{x}$ và $s$) trên tập huấn luyện. Sau đó dùng chính $\bar{x}$ và $s$ đã học để `transform` tập validation và tập test.
3. Gói mọi bước tiền xử lý (biến đổi log, điền khuyết, chuẩn hóa) cùng mô hình vào một `Pipeline`. Khi chạy xác thực chéo, `scikit-learn` sẽ tự `fit` lại bộ chuẩn hóa chỉ trên phần train của từng fold.

Pipeline chỉ chặn rò rỉ do các bước học số từ dữ liệu. Nó không chặn được biến "hậu kiểm" (thông tin chỉ có sau khi sự việc xảy ra) hay rò rỉ thời gian đã có sẵn trong bảng; xem chuyên đề 5.
{: .notice--warning}

Luôn đặt `StandardScaler` bên trong `Pipeline`. `cross_val_score` và `GridSearchCV` tự sao chép (clone) Pipeline trước mỗi lần học. Bạn chỉ cần tự gọi `clone()` khi dùng chung một đối tượng tiền xử lý cho nhiều mô hình rồi tự `fit` từng mô hình. Nếu không, lần `fit` sau sẽ ghi đè tham số đã học của lần trước.
{: .notice--info}

## Đoạn code mẫu scikit-learn

Đoạn mã dưới đây ghép bốn bước vào một `Pipeline`: điền dữ liệu thiếu (`SimpleImputer`), biến đổi log (`np.log1p`), chuẩn hóa z-score (`StandardScaler`) và mô hình kNN. Sau đó đánh giá bằng xác thực chéo. Pipeline giúp mỗi fold chỉ học tham số tiền xử lý từ phần train của nó. Chia phân tầng (`StratifiedKFold`) giữ tỷ lệ khách vỡ nợ đều giữa các fold.

~~~python
import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import FunctionTransformer, StandardScaler

# Giả sử X_train, y_train đã được tách riêng và tập test đã khóa lại
# X_train chứa các biến số không âm bị lệch phải và khác đơn vị đo

# Chia 5 fold, giữ tỷ lệ vỡ nợ đều giữa các fold
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

pipe_knn = make_pipeline(
    SimpleImputer(strategy="median"),                              # điền ô thiếu bằng trung vị
    FunctionTransformer(np.log1p, feature_names_out="one-to-one"), # log(1 + x), nén đuôi phải
    StandardScaler(),                                              # đưa về trung bình 0, độ lệch chuẩn 1
    KNeighborsClassifier(n_neighbors=25),
)

# Trong mỗi fold, imputer và scaler chỉ fit trên 4 phần train rồi transform phần còn lại
auc_scores = cross_val_score(pipe_knn, X_train, y_train, cv=cv, scoring="roc_auc")
print("AUC trung bình:", round(auc_scores.mean(), 3))
print("Độ lệch chuẩn:", round(auc_scores.std(), 3))
~~~

Lưu ý thứ tự trong `Pipeline`: điền khuyết trước, rồi `log1p`, sau cùng là `StandardScaler` và mô hình. Dữ liệu thật thường có nhiều loại cột: cột cần log, cột có giá trị âm (không log được), cột phân loại cần `OneHotEncoder`. Khi đó, gom chúng bằng `ColumnTransformer` rồi đặt vào bước đầu của `Pipeline`.

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/chuan-hoa-du-lieu/mo-phong/" title="Mô phỏng chuẩn hóa dữ liệu" loading="lazy" style="width:100%;height:720px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/chuan-hoa-du-lieu/mo-phong/){: target="_blank"}
{% raw %}
## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Sau khi chuẩn hóa một biến chi tiêu bị lệch phải bằng `StandardScaler`, phân phối của biến này có trở thành phân phối chuẩn hình chuông không?</summary>

Không. `StandardScaler` chỉ là phép biến đổi tuyến tính, đưa trung bình về $0$ và độ lệch chuẩn về $1$. Nó không làm thay đổi hình dạng phân phối, nên biến lệch phải vẫn lệch phải. Muốn nén đuôi dài bên phải, bạn cần phép biến đổi phi tuyến như lấy log trước khi chuẩn hóa.

</details>

<details markdown="1">
<summary>Câu hỏi: Vì sao thuật toán kNN và mạng nơ-ron MLP bắt buộc phải chuẩn hóa đầu vào, còn Random Forest thì không cần?</summary>

kNN tính khoảng cách Euclid, nên biến ghi bằng con số lớn sẽ lấn át biến ghi bằng con số nhỏ. MLP học trọng số bằng gradient descent, nên thang đo lệch nhau làm thuật toán rất khó hội tụ. Random Forest gồm các cây quyết định chỉ cắt nhánh theo thứ tự lớn bé trên từng biến. Đổi đơn vị hay chuẩn hóa không đổi thứ tự đó, nên cách chia dữ liệu không đổi.

</details>

<details markdown="1">
<summary>Câu hỏi: Điều gì sai nếu bạn chạy `StandardScaler().fit_transform(X_train)` trước rồi mới đưa dữ liệu đó vào hàm `cross_val_score`?</summary>

Cách làm này gây rò rỉ dữ liệu giữa các fold trong xác thực chéo. Trung bình và độ lệch chuẩn đã được tính trên toàn bộ `X_train`, gồm cả phần validation dùng để chấm điểm của từng fold. Cách đúng là đặt `StandardScaler()` bên trong `Pipeline`, để mỗi fold chỉ học tham số chuẩn hóa từ phần huấn luyện của nó.

</details>

## Tóm lại

1. **Thang đo quyết định kết quả** của các thuật toán dùng khoảng cách (kNN, K-means), phương sai (PCA), gradient (MLP) hay phạt hệ số (Ridge, Lasso, Logistic). Mô hình cây (Cây quyết định, Random Forest, Boosting) không cần chuẩn hóa.
2. **Chuẩn hóa đổi thước đo, log đổi hình dạng.** `StandardScaler` đưa biến về trung bình $0$, độ lệch chuẩn $1$ nhưng giữ nguyên độ lệch. Biến đổi log ($\ln(x)$ hoặc $\ln(1 + x)$) nén đuôi phải và chuyển chênh lệch tuyệt đối thành chênh lệch theo tỷ lệ.
3. **Việc cần làm:** khóa tập test từ đầu; lấy log trước, chuẩn hóa sau; đặt mọi bước điền khuyết, biến đổi, chuẩn hóa vào trong `Pipeline`; hỏi bài toán nghiệp vụ cần so sánh theo tỷ lệ hay theo số tiền.
4. **Bẫy cần tránh:** chuẩn hóa cả bảng trước khi chia train/test; lấy log sau khi đã chuẩn hóa; tin rằng chuẩn hóa làm hết lệch; chuẩn hóa máy móc khi các biến đã cùng đơn vị trong K-means hay PCA; báo cáo z-score thay cho đơn vị gốc; nghĩ rằng Pipeline chặn được mọi loại rò rỉ.
{% endraw %}
