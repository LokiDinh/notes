---
title: "Chuyên đề 3 · Bias–variance và quá khớp"
excerpt: "Vì sao mô hình học rất tốt trên dữ liệu huấn luyện nhưng dự báo kém trên dữ liệu mới; lỗi dự báo tách thành chệch, phương sai và nhiễu; đường cong lỗi hình chữ U; cách chẩn đoán thiếu khớp, quá khớp và chọn độ phức tạp bằng validation. Kèm mô phỏng tương tác."
permalink: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/
tags:
  - chuyên đề KHDL
  - Khoa học dữ liệu ứng dụng
  - bias–variance
  - độ chệch
  - phương sai
  - quá khớp
  - thiếu khớp
  - overfitting
  - underfitting
  - độ phức tạp mô hình
  - validation curve
  - tập validation
  - điều chuẩn
  - siêu tham số
  - hồi quy đa thức
chuyen_de_stt: 3
ban_nhap: true
mathjax: true
toc: true
toc_label: "Trong bài"
toc_sticky: true
---

[‹ Khoa học dữ liệu ứng dụng](/notes/thong-ke-kinh-te/khdl-ung-dung/)

**Bản nháp:** bài do AI soạn từ slide bài giảng môn Khoa học dữ liệu ứng dụng, chưa được duyệt. Chuyên đề 3/22, chặng 1 (nền tảng và chống bẫy), liên quan Buổi 1, 4, 6.
{: .notice--warning}

{% raw %}
Một mô hình hồi quy đạt $R^2 = 0{,}98$ trên tập dữ liệu huấn luyện nhưng tụt xuống $0{,}40$ khi gặp dữ liệu mới không phải là chuyện hiếm trong thực hành. Nguyên nhân cốt lõi nằm ở sự khác biệt giữa **học thuộc lòng** và **học quy luật**. Khi huấn luyện trên một tập dữ liệu cố định, mô hình đủ phức tạp có thể uốn lượn để đi qua gần như mọi điểm dữ liệu đã thấy, bao gồm cả những sai số đo lường và biến động ngẫu nhiên chỉ xuất hiện duy nhất ở tập mẫu đó.

Hãy liên hệ với việc ôn thi: một sinh viên học thuộc lòng từng đáp án của bộ đề cũ sẽ đạt điểm tuyệt đối nếu gặp lại đúng câu hỏi cũ, nhưng sẽ lúng túng trước một đề thi mới. Ngược lại, người hiểu bản chất quy luật có thể không nhớ từng chi tiết vụn vặt, nhưng lại làm tốt trên cả đề cũ lẫn đề mới. Trong khoa học dữ liệu ứng dụng, mục tiêu tối thượng của mô hình dự báo không phải là ghi điểm cao trên dữ liệu quá khứ, mà là **khái quát hóa tốt trên dữ liệu mới** chưa từng xuất hiện lúc học.

Mọi mô hình ghi nhớ dữ liệu huấn luyện gần như luôn đạt điểm gần tuyệt đối trên chính dữ liệu đó. Con số này chỉ phản ánh khả năng "thuộc bài" chứ không cho biết mô hình sẽ hoạt động ra sao khi triển khai thực tế.
{: .notice--info}

## Phân rã lỗi dự báo: chệch, phương sai và nhiễu không giảm được

![Bia bắn minh họa bốn tổ hợp chệch thấp/cao và phương sai thấp/cao](/notes/assets/img/khdl/bias-variance-qua-khop-bia-ban.svg)
*Hình 1. Chệch là trung tâm cụm dự báo lệch khỏi tâm bia; phương sai là độ tản mát của cụm.*
{: .text-center}

Để biết cách sửa một mô hình dự báo kém, trước hết cần hiểu *vì sao* dự báo lại sai. Giả sử quy luật thật ngoài đời giữa đầu vào $x$ và kết quả $y$ có dạng:

$$y = f(x) + \varepsilon$$

Trong đó, $f(x)$ là cấu trúc hệ thống ta muốn tìm hiểu, còn $\varepsilon$ là phần nhiễu ngẫu nhiên có kỳ vọng $\mathbb{E}[\varepsilon] = 0$ và phương sai $\operatorname{Var}(\varepsilon) = \sigma^2$. Vì ta không bao giờ biết hàm thật $f(x)$, ta dùng một mẫu dữ liệu huấn luyện để ước lượng hàm $\hat{f}(x)$. Nếu lặp lại quá trình lấy mẫu và huấn luyện nhiều lần, kỳ vọng sai số bình phương tại một điểm dữ liệu mới $x_0$ có thể được tách chính xác thành ba thành phần:

$$\mathbb{E}\left[(y_0 - \hat{f}(x_0))^2 \vert X = x_0\right] = \left(\operatorname{Bias}[\hat{f}(x_0)]\right)^2 + \operatorname{Var}[\hat{f}(x_0)] + \sigma^2$$

Mỗi thành phần mang một ý nghĩa riêng và đòi hỏi cách ứng xử khác nhau:

* **Độ chệch — Bias ($\operatorname{Bias}[\hat{f}(x_0)] = \mathbb{E}[\hat{f}(x_0)] - f(x_0)$):** Là sai số có hệ thống nảy sinh khi mô hình đặt giả định quá đơn giản so với thực tế. Chẳng hạn, dùng một đường thẳng để xấp xỉ một mối quan hệ hình chữ U sẽ luôn tạo ra độ lệch cố định dù bạn có thu thập thêm bao nhiêu dữ liệu.
* **Phương sai — Variance ($\operatorname{Var}[\hat{f}(x_0)] = \mathbb{E}\left[\left(\hat{f}(x_0) - \mathbb{E}[\hat{f}(x_0)]\right)^2\right]$):** Là mức độ dao động của hàm dự báo $\hat{f}$ khi tập dữ liệu huấn luyện thay đổi. Một mô hình có phương sai cao quá nhạy cảm với từng quan sát cụ thể; chỉ cần thay vài dòng dữ liệu, hình dạng mô hình đã biến đổi mạnh.
* **Nhiễu không giảm được — Irreducible noise ($\sigma^2$):** Là phần bất định vốn có của thế giới thực do những yếu tố không đo lường được hoặc biến động ngẫu nhiên thuần túy. Không có thuật toán nào — dù đơn giản hay tinh vi đến đâu — có thể kéo tổng sai số xuống thấp hơn ngưỡng $\sigma^2$ này.

Một lưu ý quan trọng cho người học có nền tảng kinh tế lượng: từ *bias* mang sắc thái khác nhau giữa hai lĩnh vực. Trong kinh tế lượng, *bias* là độ chệch của ước lượng hệ số $\hat{\beta}$ so với tham số thật $\beta$, và mục tiêu thường là tìm ước lượng không chệch để suy luận nhân quả. Trong học máy, *bias* là sai số dự báo có hệ thống; người làm mô hình sẵn sàng **chấp nhận một chút độ chệch** nếu việc đó giúp kéo giảm mạnh phương sai và làm tổng lỗi dự báo ngoài mẫu nhỏ hơn.

## Độ phức tạp mô hình và đường cong lỗi hình chữ U

![Đường cong lỗi train, lỗi validation, bias bình phương và variance theo độ phức tạp mô hình](/notes/assets/img/khdl/bias-variance-qua-khop-duong-cong-loi.svg)
*Hình 2. Lỗi train giảm dần, lỗi validation hình chữ U; điểm tối ưu nằm giữa vùng thiếu khớp và quá khớp.*
{: .text-center}

Vì tổng sai số dự báo là tổng của bình phương độ chệch, phương sai và nhiễu cố định, câu hỏi đặt ra là: *vì sao ta không giảm đồng thời cả hai về 0?* Câu trả lời nằm ở **sự đánh đổi chệch–phương sai (bias–variance tradeoff)** gắn liền với độ phức tạp của mô hình.

Khi mô hình còn rất đơn giản (ít tham số, ít biến hoặc bị ràng buộc chặt), nó không đủ linh hoạt để bám theo hình dạng thật của $f(x)$, dẫn đến độ chệch cao nhưng kết quả khá ổn định giữa các mẫu dữ liệu khác nhau (phương sai thấp). Khi ta tăng dần độ phức tạp — chẳng hạn nâng bậc đa thức từ bậc 1 lên bậc 2, bậc 3 rồi bậc 10 — mô hình trở nên mềm dẻo hơn. Độ chệch giảm nhanh vì mô hình nắm bắt được cấu trúc cong của dữ liệu, nhưng đồng thời phương sai bắt đầu tăng lên vì mô hình có đủ tự do để chạy theo cả phần nhiễu $\varepsilon$.

Sự đánh đổi này tạo nên hình ảnh kinh điển của **đường cong kiểm định (validation curve)** theo độ phức tạp mô hình:

* **Đường lỗi huấn luyện (training error):** Luôn giảm đơn điệu khi mô hình phức tạp hơn. Ở cực hạn phức tạp, lỗi huấn luyện có thể tiến sát $0$ vì mô hình học thuộc từng điểm dữ liệu.
* **Đường lỗi kiểm định (validation error):** Mang **hình chữ U** đặc trưng. Ban đầu, khi mô hình bớt đơn giản hóa quá mức, lỗi kiểm định giảm mạnh cùng lỗi huấn luyện. Đến một ngưỡng nhất định, lợi ích từ việc giảm độ chệch không còn bù đắp được mức tăng của phương sai, khiến lỗi kiểm định đảo chiều đi lên. (Nếu vẽ theo điểm số như $R^2$ hay AUC thì đường kiểm định có dạng chữ U ngược: tăng lên đạt đỉnh rồi giảm dần).

Đáy của đường lỗi kiểm định hình chữ U chính là **điểm cân bằng tối ưu** giữa chệch và phương sai. Mọi nỗ lực đẩy độ phức tạp vượt quá đáy này đều làm đẹp kết quả trên tập huấn luyện nhưng gây hại trên dữ liệu mới.
{: .notice--info}

## Dấu hiệu nhận biết thiếu khớp và quá khớp

Trước khi điều chỉnh bất kỳ tham số nào, bạn cần chẩn đoán đúng bệnh của mô hình bằng cách đặt **lỗi huấn luyện** cạnh **lỗi kiểm định** (hoặc điểm huấn luyện cạnh điểm kiểm định). Tuyệt đối không nhìn riêng một con số.

| Trạng thái mô hình | Lỗi huấn luyện (Điểm train) | Lỗi kiểm định (Điểm validation) | Khoảng cách train – validation | Nguyên nhân cốt lõi |
| --- | --- | --- | --- | --- |
| **Thiếu khớp (Underfitting)** | Cao (Điểm thấp) | Cao (Điểm thấp) | Nhỏ, hai đường sát nhau | Chệch cao: mô hình quá đơn giản, bỏ sót quy luật thật |
| **Cân bằng (Good fit)** | Thấp (Điểm cao) | Thấp (Điểm cao) | Nhỏ đến vừa phải | Chệch và phương sai hài hòa, khái quát tốt |
| **Quá khớp (Overfitting)** | Rất thấp (Điểm rất cao) | Cao hơn hẳn (Điểm tụt mạnh) | Lớn, hai đường tách xa nhau | Phương sai cao: mô hình bám nhiễu và biến động riêng của tập train |

Một dấu hiệu cảnh báo rất mạnh trong bài toán hồi quy là **$R^2$ trên tập kiểm định hoặc tập kiểm tra có thể âm**. Trên tập huấn luyện, hồi quy bình phương tối thiểu (OLS) có hệ số chặn nên việc dự báo bằng giá trị trung bình luôn là một phương án nằm trong không gian tìm kiếm; do đó $\text{RSS} \le \text{TSS}$ và $R^2 = 1 - \text{RSS}/\text{TSS} \ge 0$. Nhưng trên dữ liệu mới, hệ số đã bị khóa cố định. Nếu mô hình quá khớp và dự báo văng xa giá trị thực, $\text{RSS}$ hoàn toàn có thể lớn hơn $\text{TSS}$, khiến $R^2 < 0$ — nghĩa là mô hình còn tệ hơn cả việc đoán bằng trung bình. Vì vậy, luôn đọc $R^2$ đi kèm với RMSE hoặc MAE.

## Quy trình chẩn đoán và xử lý từng bước

![Lược đồ quy trình chẩn đoán thiếu khớp và quá khớp](/notes/assets/img/khdl/bias-variance-qua-khop-quy-trinh-chan-doan.svg)
*Hình 3. Quy trình chẩn đoán: so lỗi train với lỗi validation rồi chọn hướng xử lý.*
{: .text-center}

Khi thấy mô hình dự báo kém trên dữ liệu mới, phản xạ sai lầm phổ biến là lập tức đổi sang thuật toán phức tạp hơn hoặc đi thu thập thêm dữ liệu một cách cảm tính. Cách làm đúng phải dựa trên chẩn đoán chệch–phương sai theo quy trình bốn bước sau.

### Bước 1: Thiết lập mốc đo trung thực bằng kiểm định chéo

Tách và niêm phong tập kiểm tra (test) ngay từ đầu để chấm điểm duy nhất một lần sau cùng. Trên tập huấn luyện, dùng **kiểm định chéo $k$ phần (k-fold cross-validation)** để tính cả điểm train lẫn điểm validation trung bình qua $k$ lần chia. Mọi bước tiền xử lý như chuẩn hóa hay tạo biến đa thức phải nằm trong `Pipeline` để tránh rò rỉ dữ liệu làm sai lệch kết quả chẩn đoán.

### Bước 2: Đối chiếu với mô hình cơ sở để xác định "bệnh"

So sánh kết quả của mô hình hiện tại với một mô hình cơ sở (luôn đoán trung bình cho hồi quy, hoặc luôn đoán lớp đa số cho phân loại) và xem độ chênh lệch giữa train và validation:

* Nếu lỗi train vẫn cao gần ngang lỗi validation (cả hai đều chưa đạt yêu cầu nghiệp vụ), mô hình đang **chệch cao (thiếu khớp)**.
* Nếu lỗi train rất thấp nhưng lỗi validation cao hơn rõ rệt, mô hình đang **phương sai cao (quá khớp)**.

### Bước 3: Chọn đúng biện pháp can thiệp theo chẩn đoán

* **Khi mô hình bị thiếu khớp (chệch cao):** Cần tăng sức biểu diễn của mô hình. Bạn có thể tăng độ phức tạp (thêm bậc đa thức, tăng độ sâu cây, chuyển sang mô hình phi tuyến), bổ sung thêm biến đầu vào giàu thông tin hơn hoặc tạo biến tương tác mới, và giảm mức phạt điều chuẩn. Lưu ý rằng **thu thập thêm dòng dữ liệu mới thường không chữa được thiếu khớp**: một đường thẳng vẽ trên 100.000 điểm dữ liệu cong vẫn là một đường thẳng lệch quy luật.
* **Khi mô hình bị quá khớp (phương sai cao):** Cần kìm hãm độ nhạy của mô hình. Bạn có thể **thu thập thêm quan sát huấn luyện** để mô hình khó học thuộc nhiễu lẻ tẻ hơn; **giảm độ phức tạp** (giảm bậc đa thức, cắt tỉa cây, lược bớt biến vô ích); áp dụng **điều chuẩn (regularization)** để phạt các trọng số lớn; hoặc dùng kỹ thuật **tổ hợp mô hình (ensemble)** như Bagging và Random Forest để trung bình hóa nhiều mô hình có phương sai cao.

### Bước 4: Tinh chỉnh siêu tham số bằng validation

Sau khi xác định hướng điều chỉnh, dùng `GridSearchCV` trên cùng bộ fold kiểm định chéo của tập huấn luyện để tìm giá trị siêu tham số tối ưu. Nếu giá trị tốt nhất nằm sát rìa lưới thử (ví dụ mức nhỏ nhất hoặc lớn nhất trong danh sách), hãy mở rộng lưới về phía đó rồi chạy lại. Tuyệt đối không dùng tập test để dò siêu tham số, vì làm vậy sẽ biến tập test thành một phần của quá trình học và làm mất khả năng đánh giá khách quan.

## Liên hệ với kNN, cây quyết định và Ridge/Lasso

Dù mỗi thuật toán có cơ chế toán học khác nhau, tất cả đều sở hữu những "nút vặn" siêu tham số điều khiển trực tiếp vị trí của mô hình trên trục đánh đổi chệch–phương sai.

### 1. Thuật toán kNN và số láng giềng $k$

kNN dự báo cho điểm mới bằng cách lấy ý kiến của $k$ quan sát huấn luyện gần nhất. Ở đây, **độ phức tạp ngược chiều với $k$**:

* Khi $k = 1$, mô hình chỉ nhìn duy nhất một người gần nhất. Nếu người đó mang nhiễu hoặc nhãn bất thường, dự báo sẽ sai theo. Ranh giới phân loại trở nên răng cưa và quá khớp nặng. Trên dữ liệu vỡ nợ thẻ tín dụng trong môn học, $k = 1$ đạt AUC huấn luyện $1{,}000$ nhưng AUC kiểm định tụt xuống chỉ còn $0{,}608$.
* Khi tăng $k$ lên mức vừa phải (vùng phẳng từ $k = 200$ đến $500$ trên bộ dữ liệu trên, AUC kiểm định ổn định quanh $0{,}745$), việc lấy ý kiến số đông làm ranh giới mượt hơn và giảm phương sai rõ rệt.
* Khi $k$ quá lớn (tiến gần toàn bộ cỡ mẫu), mô hình bỏ phiếu cả những điểm rất xa và thoái hóa thành mô hình ngây thơ luôn đoán lớp đa số, tức rơi vào trạng thái chệch cao.

### 2. Cây quyết định và độ sâu tối đa (`max_depth`)

Cây quyết định chia dữ liệu bằng chuỗi câu hỏi có/không để các nút lá ngày càng thuần nhất. Nếu không giới hạn độ sâu, cây sẽ tiếp tục chẻ nhánh cho đến khi mỗi lá chỉ còn vài quan sát — thậm chí một người duy nhất — và học thuộc toàn bộ nhiễu. Trên cùng bộ dữ liệu vỡ nợ, cây mọc tự do đạt AUC $1{,}000$ trên tập học nhưng chỉ đạt $0{,}610$ trên phần chưa thấy.

Để chữa quá khớp, ta dùng **cắt tỉa trước** (giới hạn `max_depth`, tăng `min_samples_leaf`) hoặc **cắt tỉa sau** (cho cây mọc đầy đủ rồi tỉa ngược các nhánh ít đóng góp). Tuy nhiên, cắt quá tay (như cây chỉ có một nút gốc) sẽ bỏ sót thông tin quan trọng và làm tăng mạnh độ chệch.

### 3. Hồi quy Ridge, Lasso và mức phạt $\alpha$

Khi hồi quy có nhiều biến hoặc nhiều bậc đa thức (chẳng hạn 7 biến gốc nâng lên bậc 3 tạo ra tới 119 cột), hồi quy OLS không phạt dễ sinh ra các hệ số rất lớn và dao động dữ dội theo mẫu dữ liệu. Điều chuẩn cộng thêm một số hạng phạt vào hàm mất mát để kiềm chế độ lớn hệ số $\beta_j$:

* **Ridge (phạt L2):** Tối thiểu hóa $\text{RSS} + \alpha \sum_{j=1}^{p} \beta_j^2$, giúp co nhỏ đồng đều các hệ số và rất hữu ích khi các biến tương quan mạnh.
* **Lasso (phạt L1):** Tối thiểu hóa $\text{RSS} + \alpha \sum_{j=1}^{p} \vert \beta_j \vert$, có khả năng ép hệ số của các biến ít hữu ích về đúng $0$.

Tham số $\alpha \ge 0$ điều khiển trực tiếp độ phức tạp: $\alpha = 0$ tương ứng với OLS không phạt (chệch thấp, phương sai cao); tăng $\alpha$ làm hệ số co sâu hơn, chấp nhận tăng chệch nhẹ để giảm mạnh phương sai; nhưng nếu $\alpha$ quá lớn, mọi hệ số đều bị ép sát $0$ và mô hình rơi vào thiếu khớp.

| Thuật toán | Siêu tham số chính | Chiều tăng độ phức tạp | Cực quá khớp (Phương sai cao) | Cực thiếu khớp (Chệch cao) |
| --- | --- | --- | --- | --- |
| **kNN** | Số láng giềng $k$ | Giảm $k$ | $k = 1$ (bám nhiễu cục bộ) | $k$ quá lớn (đoán số đông) |
| **Cây quyết định** | `max_depth`, `min_samples_leaf` | Tăng độ sâu, giảm cỡ lá | Cây mọc tự do không cắt tỉa | Cây quá nông (1–2 tầng) |
| **Ridge / Lasso** | Mức phạt $\alpha$ | Giảm $\alpha$ | $\alpha$ tiến về $0$ (như OLS) | $\alpha$ quá lớn (hệ số về sát $0$) |

## Đoạn code mẫu

Đoạn mã dưới đây tạo một bộ dữ liệu hồi quy phi tuyến có nhiễu, sau đó dùng `validation_curve` kết hợp `Pipeline` (chứa `PolynomialFeatures` và `LinearRegression`) để vẽ đường cong lỗi RMSE trên tập huấn luyện và tập kiểm định theo bậc đa thức từ $1$ đến $12$. Bạn sẽ quan sát rõ lỗi huấn luyện giảm đều trong khi lỗi kiểm định tạo thành hình chữ U.

~~~python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures

# 1. Tạo dữ liệu phi tuyến có nhiễu ngẫu nhiên (sigma = 0.25)
rng = np.random.default_rng(42)
X = np.sort(rng.uniform(-3, 3, size=120)).reshape(-1, 1)
y = np.sin(X).ravel() + rng.normal(0, 0.25, size=120)

# 2. Xây dựng pipeline hồi quy đa thức và cấu hình kiểm định chéo
pipe = make_pipeline(
    PolynomialFeatures(include_bias=False),
    LinearRegression(),
)
degrees = [1, 2, 3, 4, 5, 6, 8, 10, 12]
cv = KFold(n_splits=5, shuffle=True, random_state=42)

# 3. Tính lỗi RMSE trên tập train và validation cho từng bậc đa thức
train_scores, val_scores = validation_curve(
    pipe,
    X,
    y,
    param_name="polynomialfeatures__degree",
    param_range=degrees,
    cv=cv,
    scoring="neg_root_mean_squared_error",
)

# Đổi dấu để thu được RMSE dương (càng nhỏ càng tốt)
train_rmse = -train_scores.mean(axis=1)
val_rmse = -val_scores.mean(axis=1)

# 4. Vẽ đường cong validation curve (hình chữ U)
plt.figure(figsize=(8, 4.5))
plt.plot(degrees, train_rmse, marker="o", label="Lỗi huấn luyện (Train RMSE)")
plt.plot(degrees, val_rmse, marker="s", label="Lỗi kiểm định (Validation RMSE)")
plt.xlabel("Bậc đa thức (độ phức tạp mô hình)")
plt.ylabel("RMSE")
plt.title("Validation curve: Đánh đổi chệch–phương sai theo bậc đa thức")
plt.xticks(degrees)
plt.legend()
plt.grid(alpha=0.3)
plt.tight_layout()
plt.show()
~~~

Lưu ý rằng `scikit-learn` trả về `neg_root_mean_squared_error` (số âm) theo quy ước điểm số càng cao càng tốt, nên ta cần đổi dấu trước khi vẽ biểu đồ lỗi. Khi chạy đoạn mã trên, bạn sẽ thấy bậc $1$ và $2$ bị thiếu khớp (cả hai đường đều cao), bậc $3$ đến $5$ nằm ở vùng đáy tối ưu, còn từ bậc $8$ trở đi đường kiểm định vọt lên rõ rệt do quá khớp.

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/mo-phong/" title="Mô phỏng bias–variance và quá khớp" loading="lazy" style="width:100%;height:720px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/mo-phong/){: target="_blank"}
{% raw %}
## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Một mô hình hồi quy có RMSE trên tập huấn luyện là $1{,}2$ và trên tập kiểm định là $1{,}3$, nhưng mức sai số yêu cầu của nghiệp vụ là dưới $0{,}5$. Mô hình đang gặp vấn đề gì và việc thu thập thêm gấp đôi số dòng dữ liệu có phải là giải pháp ưu tiên không?</summary>

Mô hình đang bị **thiếu khớp (chệch cao)** vì cả lỗi huấn luyện lẫn lỗi kiểm định đều cao và sát nhau, cho thấy mô hình quá đơn giản để nắm bắt quy luật dữ liệu. Thu thập thêm số dòng dữ liệu không phải là giải pháp ưu tiên vì thêm quan sát không giúp một hàm quá đơn giản bẻ cong theo cấu trúc thật; thay vào đó, cần tăng độ phức tạp mô hình hoặc bổ sung thêm biến đầu vào có thông tin hơn.

</details>

<details markdown="1">
<summary>Câu hỏi: Vì sao một mô hình có thể đạt $R^2$ rất cao trên tập huấn luyện nhưng lại cho $R^2 < 0$ trên tập kiểm tra?</summary>

Trên tập huấn luyện, OLS tối ưu trực tiếp các hệ số nên luôn ít nhất tốt bằng việc đoán theo trung bình, đảm bảo $R^2 \ge 0$. Nhưng khi mang các hệ số đã cố định đó sang dữ liệu mới, nếu mô hình bị quá khớp và dự báo lệch mạnh theo nhiễu, tổng bình phương sai số $\text{RSS}$ có thể vượt quá tổng bình phương độ lệch quanh trung bình $\text{TSS}$, làm $R^2 = 1 - \text{RSS}/\text{TSS}$ nhận giá trị âm.

</details>

<details markdown="1">
<summary>Câu hỏi: Khi tăng tham số $k$ trong kNN và tăng tham số $\alpha$ trong hồi quy Ridge, độ chệch và phương sai của hai mô hình này thay đổi theo chiều nào?</summary>

Cả hai thao tác đều làm **giảm độ phức tạp** của mô hình, vì vậy cùng kéo **phương sai giảm xuống** và làm **độ chệch tăng lên**. Với kNN, $k$ lớn hơn lấy trung bình trên nhiều hàng xóm hơn nên mượt hơn nhưng dễ bỏ sót chi tiết cục bộ; với Ridge, $\alpha$ lớn hơn phạt mạnh hơn lên hệ số $\beta_j$ nên mô hình ổn định hơn nhưng bị co lệch xa hơn khỏi ước lượng OLS không phạt.

</details>

## Tóm lại

1. **Mục tiêu của học máy là dữ liệu mới:** Điểm cao trên tập huấn luyện chỉ chứng minh mô hình nhớ bài tốt, không bảo đảm khả năng khái quát hóa ngoài mẫu.
2. **Ba nguồn gây lỗi:** Kỳ vọng sai số bình phương luôn tách thành bình phương độ chệch (sai có hệ thống), phương sai (nhạy với dữ liệu) và nhiễu không giảm được $\sigma^2$.
3. **Đường cong chữ U:** Tăng độ phức tạp giúp giảm chệch nhưng làm tăng phương sai; đáy của đường lỗi kiểm định là điểm cân bằng tối ưu giữa thiếu khớp và quá khớp.
4. **Chẩn đoán trước khi sửa:** Chữa thiếu khớp (chệch cao) bằng cách tăng độ phức tạp hoặc thêm biến tốt; chữa quá khớp (phương sai cao) bằng cách thêm dữ liệu, giảm độ phức tạp, điều chuẩn hoặc dùng tổ hợp mô hình.
5. **Mọi thuật toán đều có nút vặn độ phức tạp:** Luôn tinh chỉnh các siêu tham số như $k$ (kNN), `max_depth` (cây quyết định) hay $\alpha$ (Ridge/Lasso) bằng kiểm định chéo trong `Pipeline` và giữ kín tập test cho lần chấm điểm duy nhất sau cùng.
{% endraw %}
