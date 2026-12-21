---
title: "Chuyên đề 7 · Hồi quy Logistic"
excerpt: "Vì sao phân loại nhị phân dùng hàm sigmoid thay vì hồi quy tuyến tính, cách đọc hệ số qua odds và log-odds, và vì sao mọi dự báo đều đi qua hai bước: tính xác suất rồi so với ngưỡng."
permalink: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/logistic-regression/
tags:
  - chuyên đề KHDL
  - Khoa học dữ liệu ứng dụng
  - hồi quy logistic
  - logistic regression
  - hàm sigmoid
  - xác suất
  - odds
  - log-odds
  - tỷ số chênh
  - hợp lý cực đại
  - log-loss
  - ngưỡng phân loại
  - ranh giới quyết định
  - phân loại nhị phân
  - predict_proba
  - scikit-learn
chuyen_de_stt: 7
ban_nhap: true
mathjax: true
toc: true
toc_label: "Trong bài"
toc_sticky: true
---

[‹ Khoa học dữ liệu ứng dụng](/notes/thong-ke-kinh-te/khdl-ung-dung/)

**Bản nháp:** bài do AI soạn từ tài liệu bài giảng môn Khoa học dữ liệu ứng dụng, chưa được duyệt. Chuyên đề 7/22, chặng 2 (Hồi quy, phân loại và thước đo quyết định), liên quan Buổi 5.
{: .notice--warning}

{% raw %}
Trong nhiều bài toán kinh doanh và quản lý, biến mục tiêu không còn là một con số liên tục như doanh thu hay giá nhà mà chỉ nhận hai trạng thái rời rạc: khách hàng có vỡ nợ hay không, giao dịch có gian lận hay không, người dùng có rời bỏ dịch vụ hay không. Ta thường mã hóa biến mục tiêu nhị phân này thành $Y \in \{0, 1\}$, trong đó $1$ là lớp dương tính (sự kiện cần phát hiện, chẳng hạn vỡ nợ) và $0$ là lớp còn lại.

Phản xạ đầu tiên của nhiều người học khi đã quen hồi quy tuyến tính (OLS) là cứ đưa thẳng biến $Y$ gồm các số $0$ và $1$ vào phương trình $\hat{y} = \beta\_0 + \sum\_{j=1}^{p} \beta\_j x\_j$ rồi coi giá trị dự báo là xác suất vỡ nợ. Tuy nhiên, cách làm này gặp ba trục trặc căn bản ngay từ góc độ toán học lẫn thực tiễn:

* **Dự báo văng ra ngoài đoạn $[0, 1]$:** Một đường thẳng không bị chặn hai đầu sẽ luôn cho ra giá trị âm hoặc lớn hơn $1$ khi biến đầu vào $x$ đủ nhỏ hoặc đủ lớn. Một xác suất vỡ nợ bằng $-0{,}25$ hay $1{,}35$ hoàn toàn vô nghĩa khi đưa vào ra quyết định.
* **Giả định tác động biên bất biến phi thực tế:** Mô hình tuyến tính ép mức tăng của $x$ luôn đẩy xác suất lên cùng một lượng cố định $\beta\_j$. Thực tế, việc trễ hạn thêm một tháng ở nhóm khách đang lấp lửng rủi ro ($p \approx 0{,}50$) làm xác suất vỡ nợ nhảy vọt mạnh hơn rất nhiều so với nhóm khách vốn đã gần như chắc chắn vỡ nợ ($p \approx 0{,}98$).
* **Nhạy cảm quá mức với điểm ngoại lai và phương sai sai số thay đổi:** Chỉ cần một vài khách hàng có giá trị $x$ cực lớn ở nhóm $1$, đường thẳng OLS sẽ bị kéo nghiêng mạnh để giảm tổng bình phương sai số, làm dịch chuyển sai lệch toàn bộ ngưỡng phân loại ở vùng trung tâm.

Hồi quy Logistic (Logistic Regression) ra đời để giữ lại toàn bộ sự gọn gàng và khả năng giải thích của tổ hợp tuyến tính, đồng thời khắc phục triệt để các giới hạn trên bằng cách ánh xạ mượt mà điểm số tuyến tính sang xác suất trong khoảng $(0, 1)$.

Hồi quy tuyến tính đo lường mức thay đổi tuyệt đối trên trục số vô hạn, còn bài toán phân loại nhị phân cần dự báo xác suất nằm gọn trong $(0, 1)$. Vì vậy ta không thể nối thẳng biến $x$ vào xác suất mà cần một hàm chuyển đổi hình chữ S ở giữa.
{: .notice--info}

## Từ score đến xác suất: hàm sigmoid

![Đường sigmoid và ngưỡng τ](/notes/assets/img/khdl/logistic-regression-sigmoid.svg)
*Hình 1. Hàm sigmoid ép score z thành xác suất p; vùng p ≥ τ được dự báo là 1.*
{: .text-center}

Để vừa giữ được cấu trúc cộng trọng số dễ hiểu của mô hình tuyến tính, vừa bảo đảm đầu ra luôn là một xác suất hợp lệ, hồi quy Logistic tách phép tính thành hai chặng nối tiếp nhau:

1. **Tính tổng điểm tuyến tính (score):** Cộng các biến đầu vào $x\_1, x\_2, \dots, x\_p$ theo từng trọng số tương ứng:
   $$z = \beta_0 + \beta_1 x_1 + \beta_2 x_2 + \dots + \beta_p x_p$$
   Đại lượng $z$ có thể nhận mọi giá trị thực trên $(-\infty, +\infty)$, đóng vai trò như một điểm rủi ro thô trước khi chuẩn hóa.
2. **Đưa $z$ qua hàm sigmoid (hàm logistic):** Biến đổi $z$ thành xác suất có điều kiện $p = P(Y = 1 \vert X = x)$ theo công thức:
   $$p = \sigma(z) = \frac{1}{1 + e^{-z}}$$

Hàm sigmoid mang dáng **đường cong hình chữ S** với ba tính chất rất phù hợp cho bài toán phân loại:

* **Bị chặn chặt trong $(0, 1)$:** Khi $z \to +\infty$, $e^{-z} \to 0$ nên $\sigma(z) \to 1$. Khi $z \to -\infty$, $e^{-z} \to +\infty$ nên $\sigma(z) \to 0$. Dù điểm $z$ lớn hay nhỏ đến đâu, xác suất dự báo không bao giờ tràn ra ngoài $(0, 1)$.
* **Tâm đối xứng tại $z = 0$:** Khi $z = 0$, ta có $\sigma(0) = \frac{1}{1 + 1} = 0{,}5$. Điểm $z > 0$ ứng với xác suất lớn hơn $0{,}5$, còn $z < 0$ ứng với xác suất nhỏ hơn $0{,}5$.
* **Độ nhạy thay đổi theo vùng xác suất:** Đường cong dốc nhất ngay quanh $z = 0$ (nơi mô hình đang phân vân $50$–$50$) và thoải dần về hai đầu. Điều này phản ánh đúng trực giác: thêm một dấu hiệu rủi ro sẽ tạo khác biệt lớn với hồ sơ đang ở vùng ranh giới, nhưng chỉ làm xác suất nhích rất nhẹ với hồ sơ vốn đã quá an toàn hoặc quá rủi ro.

Ở góc nhìn rộng hơn của học máy, một mô hình hồi quy Logistic thực chất chính là **một nơ-ron đơn lẻ dùng hàm kích hoạt sigmoid** — viên gạch nền tảng nhất khi ta bước sang mạng nơ-ron nhiều lớp sau này.

## Odds, log-odds và cách đọc hệ số

![Ba thang xác suất, odds và log-odds](/notes/assets/img/khdl/logistic-regression-odds.svg)
*Hình 2. Cùng một mức rủi ro đọc trên ba thang: xác suất, odds và log-odds.*
{: .text-center}

Vì $p$ và $x\_j$ liên hệ qua hàm sigmoid phi tuyến, ta không thể đọc trực tiếp $\beta\_j$ là "tăng $x\_j$ thêm 1 đơn vị thì xác suất tăng $\beta\_j$". Vậy phải đọc hệ số $\beta\_j$ như thế nào cho đúng? Chìa khóa nằm ở hai khái niệm **odds** và **log-odds**.

Với một biến cố có xác suất xảy ra là $p \in (0, 1)$, **odds** (tỷ lệ chênh) là tỷ số giữa xác suất xảy ra và xác suất không xảy ra:

$$\text{Odds} = \frac{p}{1 - p}$$

Chẳng hạn, nếu xác suất vỡ nợ của một khách hàng là $p = 0{,}20$ thì $\text{Odds} = \frac{0{,}20}{0{,}80} = 0{,}25$ (cứ $1$ khả năng vỡ nợ thì có $4$ khả năng trả đúng hạn); khi $p = 0{,}50$ thì $\text{Odds} = 1$; khi $p = 0{,}80$ thì $\text{Odds} = 4$. Khi $p$ chạy từ $0$ đến $1$, $\text{Odds}$ chạy trên $(0, +\infty)$.

Tiếp tục lấy logarit tự nhiên của $\text{Odds}$, ta thu được **log-odds** (còn gọi là hàm **logit**). Biến đổi ngược từ phương trình $p = \frac{1}{1 + e^{-z}}$, ta nhận được một đẳng thức tuyến tính đẹp mắt:

$$\ln\left(\frac{p}{1 - p}\right) = z = \beta_0 + \beta_1 x_1 + \beta_2 x_2 + \dots + \beta_p x_p$$

Vế trái bây giờ chạy trên toàn bộ trục số $(-\infty, +\infty)$, khớp hoàn toàn với vế phải tuyến tính. Từ đây, cách đọc hệ số $\beta\_j$ trở nên rạch ròi theo hai cách tương đương (với giả định giữ nguyên các biến khác):

* **Trên thang log-odds:** Khi $x\_j$ tăng thêm $1$ đơn vị, log-odds tăng thêm đúng $\beta\_j$ đơn vị.
* **Trên thang odds (Odds Ratio – $\text{OR}$):** Lấy mũ hai vế, khi $x\_j$ tăng thêm $1$ đơn vị, tỷ lệ $\text{Odds}$ được **nhân thêm $e^{\beta\_j}$ lần**.

| Dấu hệ số $\beta\_j$ | Tỷ số chênh $\text{OR} = e^{\beta\_j}$ | Ý nghĩa định tính với lớp dương tính ($Y = 1$) | Ví dụ minh họa (vỡ nợ thẻ tín dụng) |
| --- | --- | --- | --- |
| $\beta\_j > 0$ | $\text{OR} > 1$ | Tăng $x\_j$ làm **tăng** xác suất vỡ nợ | $\beta = 0{,}50 \implies e^{0{,}50} \approx 1{,}65$: trễ hạn thêm 1 kỳ làm odds vỡ nợ tăng 65% |
| $\beta\_j < 0$ | $0 < \text{OR} < 1$ | Tăng $x\_j$ làm **giảm** xác suất vỡ nợ | $\beta = -0{,}22 \implies e^{-0{,}22} \approx 0{,}80$: hạn mức tăng 1 đơn vị làm odds giảm 20% |
| $\beta\_j = 0$ | $\text{OR} = 1$ | Biến $x\_j$ không tác động trên thang log-odds | Odds giữ nguyên khi $x\_j$ thay đổi |

Một lưu ý thực hành rất quan trọng khi làm việc với `scikit-learn`: lớp `LogisticRegression` **mặc định bật điều chuẩn phạt L2 với `C = 1.0`**. Khác với `alpha` trong Ridge và Lasso (`alpha` càng lớn phạt càng mạnh), tham số `C` là **nghịch đảo cường độ phạt** — nghĩa là `C` càng nhỏ thì hệ số bị co càng mạnh. Vì có phạt mặc định nên hệ số từ `scikit-learn` thường nhỏ hơn hệ số logit không phạt trong Stata hay R (muốn bỏ phạt, đặt `C=np.inf`; muốn chọn biến bằng phạt L1, đặt `penalty="l1", solver="liblinear"`). Cũng chính vì có điều chuẩn, ta cần đặt `StandardScaler` trước `LogisticRegression` trong `Pipeline` để mức phạt công bằng giữa các biến khác đơn vị đo.

## Ước lượng bằng hợp lý cực đại và log-loss

Ở hồi quy tuyến tính, ta tìm bộ hệ số $\beta$ bằng cách tối thiểu hóa tổng bình phương sai số (MSE/RSS). Vì sao hồi quy Logistic không làm tương tự? Nếu thay $\hat{y}\_i = \sigma(\beta\_0 + \sum \beta\_j x\_{ij})$ vào công thức bình phương sai số $\sum (y\_i - \hat{y}\_i)^2$, tính phi tuyến của hàm sigmoid sẽ biến hàm mất mát thành một mặt lồi lõm có nhiều cực tiểu cục bộ, khiến thuật toán tối ưu dễ bị kẹt. Quan trọng hơn, sai số bình phương trên đoạn $[0, 1]$ bị chặn trên bởi $1$, nên nó phạt quá nhẹ trường hợp mô hình đoán sai mà lại tỏ ra cực kỳ tự tin (ví dụ khách vỡ nợ $y\_i = 1$ nhưng mô hình dự báo $p\_i = 0{,}001$).

Thay vào đó, hồi quy Logistic sử dụng nguyên lý **ước lượng hợp lý cực đại (Maximum Likelihood Estimation – MLE)**. Ý tưởng rất tự nhiên: hãy chọn bộ hệ số $\beta$ sao cho **xác suất sinh ra đúng tập nhãn thực tế** $y\_1, y\_2, \dots, y\_n$ trong tập huấn luyện là lớn nhất. Với từng quan sát độc lập, xác suất khớp đúng nhãn $y\_i \in \{0, 1\}$ viết gọn là $p\_i^{y\_i}(1 - p\_i)^{1 - y\_i}$, nên hàm hợp lý trên $n$ quan sát là:

$$L(\beta) = \prod_{i=1}^{n} p_i^{y_i} (1 - p_i)^{1 - y_i}$$

Vì tích của hàng nghìn con số nhỏ hơn $1$ rất dễ gây tràn số dưới trên máy tính, ta lấy logarit tự nhiên để chuyển tích thành tổng, sau đó đổi dấu và lấy trung bình theo $n$. Bài toán cực đại hóa độ hợp lý trở thành bài toán **tối thiểu hóa hàm mất mát log-loss** (hay *binary cross-entropy*):

$$\mathcal{L}(\beta) = -\frac{1}{n} \sum_{i=1}^{n} \left[ y_i \ln(p_i) + (1 - y_i) \ln(1 - p_i) \right]$$

Hãy kiểm tra trực giác của hàm mất mát này với một khách hàng thực sự vỡ nợ ($y\_i = 1$), khi đó phần đóng góp vào hàm mất mát chỉ còn $-\ln(p\_i)$:

* Nếu mô hình đoán đúng và tự tin ($p\_i = 0{,}99$): mất mát bằng $-\ln(0{,}99) \approx 0{,}01$ (gần như bằng $0$).
* Nếu mô hình lưỡng lự $50$–$50$ ($p\_i = 0{,}50$): mất mát bằng $-\ln(0{,}50) \approx 0{,}69$.
* Nếu mô hình đoán sai mà lại quá tự tin ($p\_i = 0{,}01$): mất mát vọt lên $-\ln(0{,}01) \approx 4{,}61$, và tiến ra $+\infty$ khi $p\_i \to 0$.

Hàm log-loss (kể cả khi cộng thêm số hạng phạt L2 dạng $\frac{1}{2C}\sum\_{j=1}^p \beta\_j^2$) là một **hàm lồi** theo $\beta$, bảo đảm có duy nhất cực tiểu toàn cục. Dù không có công thức nghiệm đóng gọn như OLS, máy tính luôn tìm được nghiệm tối ưu nhanh chóng và ổn định bằng các thuật toán lặp dựa trên đạo hàm (như `lbfgs` mặc định trong `scikit-learn`).

## Quy trình phân loại hai bước: tính xác suất rồi so với ngưỡng τ

![Lược đồ phân loại hai bước](/notes/assets/img/khdl/logistic-regression-quy-trinh.svg)
*Hình 3. Phân loại qua hai bước: tính score và xác suất, rồi so với ngưỡng τ.*
{: .text-center}

Một điểm khác biệt rất lớn giữa cách dạy hồi quy Logistic trong kinh tế lượng và cách vận dụng trong khoa học dữ liệu nằm ở khâu ra quyết định. Trong kinh tế lượng, mục tiêu trọng tâm thường là kiểm định xem biến $X$ có tác động cùng chiều hay ngược chiều lên $Y$ hay không; nếu phần mềm xuất nhãn dự báo, nó mặc nhiên dùng ngưỡng $0{,}5$.

Ngược lại, trong khoa học dữ liệu ứng dụng, **hồi quy Logistic không trực tiếp gán nhãn $0$ hay $1$**. Mọi quy trình phân loại đều tách bạch thành hai bước độc lập:

1. **Bước 1 — Ước lượng xác suất (score):** Mô hình nhận hồ sơ $x\_i$ và xuất ra con số liên tục $\hat{p}\_i = P(Y = 1 \vert X = x\_i) \in (0, 1)$ (trong `scikit-learn` lấy qua `predict_proba(X)[:, 1]`). Bước này thuần túy là nhiệm vụ của thuật toán học máy.
2. **Bước 2 — Áp ngưỡng quyết định $\tau$:** Người phân tích đối chiếu $\hat{p}\_i$ với một **ngưỡng cắt $\tau \in (0, 1)$** để chuyển xác suất thành hành động cụ thể:
   $$\hat{y}_i = \begin{cases} 1 & \text{nếu } \hat{p}_i \ge \tau \\ 0 & \text{nếu } \hat{p}_i < \tau \end{cases}$$

Vì sao không nên mặc định giữ nguyên $\tau = 0{,}5$? Xét bài toán dự báo vỡ nợ thẻ tín dụng (chẳng hạn tập dữ liệu $10.000$ khách hàng với khoảng $22{,}12\%$ vỡ nợ). Một khách hàng có xác suất vỡ nợ dự báo $\hat{p} = 0{,}40$: nếu áp ngưỡng $0{,}50$, mô hình xếp họ vào nhóm an toàn ($0$) — giống hệt một khách chỉ có rủi ro $0{,}05$. Nhưng nếu ngân hàng có khẩu vị rủi ro thận trọng và biết rằng **bỏ sót một khách vỡ nợ (False Negative) tốn kém gấp $5$ lần cảnh báo nhầm một khách tốt (False Positive)**, mức rủi ro $40\%$ đã là quá cao để bỏ qua.

Về mặt lý thuyết quyết định, nếu chi phí bỏ sót là $C\_{\text{FN}}$ và chi phí báo nhầm là $C\_{\text{FP}}$, ngưỡng tối ưu tối thiểu hóa chi phí kỳ vọng là $\tau^* = \frac{C\_{\text{FP}}}{C\_{\text{FP}} + C\_{\text{FN}}}$. Với tỷ lệ chi phí $5 : 1$, ngưỡng lý thuyết rơi xuống quanh $1 / (1 + 5) \approx 0{,}167$ — thấp hơn rất nhiều so với $0{,}50$. Khi hạ ngưỡng $\tau$, mô hình gắn cờ nhiều hồ sơ hơn: độ phủ (**Recall**) tăng lên giúp chặn được nhiều ca vỡ nợ hơn, đổi lại độ chính xác dương (**Precision**) giảm xuống vì báo nhầm thêm một số khách tốt.

Chọn mô hình là bước học quy luật để tạo ra xác suất $\hat{p}\_i$ tốt nhất; chọn ngưỡng $\tau$ là bước chuyển xác suất thành quyết định theo chi phí sai lầm của nghiệp vụ. Để tránh rò rỉ dữ liệu, ngưỡng $\tau$ phải được dò trên dự báo *out-of-fold* từ xác thực chéo phân tầng (`StratifiedKFold`) trên tập huấn luyện, tuyệt đối không dò trên tập kiểm tra.
{: .notice--info}

## Ranh giới quyết định

![Ranh giới quyết định với hai ngưỡng](/notes/assets/img/khdl/logistic-regression-ranh-gioi.svg)
*Hình 4. Đổi ngưỡng τ chỉ dời ranh giới song song, không đổi hướng của nó.*
{: .text-center}

Khi ta đã cố định bộ hệ số $(\beta\_0, \beta\_1, \dots, \beta\_p)$ và chọn xong một ngưỡng $\tau$, tập hợp tất cả các điểm đầu vào $x$ nằm đúng trên ranh giới phân tách vùng dự báo nhãn $1$ và vùng dự báo nhãn $0$ được gọi là **ranh giới quyết định (decision boundary)**. Điều kiện để một điểm nằm trên ranh giới là:

$$P(Y = 1 \vert X = x) = \tau \iff \beta_0 + \beta_1 x_1 + \dots + \beta_p x_p = \ln\left(\frac{\tau}{1 - \tau}\right)$$

Nhìn vào phương trình trên, ta rút ra ba đặc điểm hình học rất rõ ràng của hồi quy Logistic:

* **Ranh giới luôn là siêu phẳng tuyến tính:** Vì vế trái là hàm bậc nhất theo các biến $x\_j$ còn vế phải là một hằng số cố định theo $\tau$, ranh giới quyết định là một **đường thẳng** trong không gian $2$ biến, một mặt phẳng trong không gian $3$ biến và một siêu phẳng ở nhiều chiều hơn.
* **Vai trò của ngưỡng $\tau$ đối với vị trí đường ranh giới:** Tại ngưỡng mặc định $\tau = 0{,}5$, vế phải bằng $\ln(1) = 0$, ta có đường ranh giới $\beta\_0 + \sum \beta\_j x\_j = 0$. Khi bạn hạ ngưỡng xuống $\tau = 0{,}20$, vế phải trở thành $\ln(0{,}20 / 0{,}80) \approx -1{,}386$. Lưu ý rằng các hệ số góc $\beta\_1, \dots, \beta\_p$ không hề đổi, nên **hướng (độ dốc) của đường thẳng giữ nguyên**; đổi ngưỡng chỉ làm đường ranh giới **tịnh tiến song song** về phía vùng lớp $0$, qua đó mở rộng vùng dự báo lớp $1$.
* **Giới hạn tuyến tính và cách khắc phục:** Vì ranh giới là một đường thẳng trên không gian biến gốc, hồi quy Logistic không thể tự uốn cong để tách các nhóm dữ liệu có cấu trúc phi tuyến (như một cụm vỡ nợ nằm lọt giữa hai vùng an toàn, hay tác động tương tác kiểu chữ X). Tuy nhiên, hạn chế này nằm ở *không gian biến đầu vào* chứ không khóa cứng mô hình: nếu người phân tích chủ động tạo thêm biến đa thức, biến tương tác hoặc mã hóa one-hot cho các biến phân nhóm, ranh giới tuy vẫn phẳng trên không gian biến mới nhưng sẽ uốn cong linh hoạt trên không gian biến gốc.

## Đoạn code mẫu

Đoạn mã dưới đây tạo một tập dữ liệu phân loại nhị phân mô phỏng bài toán rủi ro tín dụng ($1.200$ hồ sơ, tỷ lệ vỡ nợ khoảng $22\%$) với các biến có thang đo chênh lệch lớn. Ta xây dựng `Pipeline` gồm `StandardScaler` và `LogisticRegression`, dùng `predict_proba` để lấy xác suất, so sánh kết quả giữa ngưỡng mặc định $\tau = 0{,}50$ và ngưỡng thấp hơn $\tau = 0{,}20$ theo chi phí sai lầm giả định ($C\_{\text{FN}} = 5$, $C\_{\text{FP}} = 1$), đồng thời in bảng hệ số và odds ratio.

~~~python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# 1. Tạo dữ liệu mô phỏng (các biến khác hẳn thang đo)
rng = np.random.default_rng(42)
n = 1200

so_thang_tre = rng.poisson(0.8, size=n)                 # Số kỳ trễ hạn (0, 1, 2, ...)
ty_le_no = rng.uniform(0.05, 0.95, size=n)              # Tỷ lệ sử dụng hạn mức (0 - 1)
han_muc_trieu = rng.normal(80, 30, size=n).clip(10)     # Hạn mức tính bằng triệu đồng

X = np.column_stack([so_thang_tre, ty_le_no, han_muc_trieu])
feature_names = ["so_thang_tre", "ty_le_no", "han_muc_trieu"]

# Sinh xác suất thật qua hàm sigmoid và rút nhãn nhị phân y
z_true = -2.2 + 0.95 * so_thang_tre + 2.4 * ty_le_no - 0.018 * han_muc_trieu
p_true = 1.0 / (1.0 + np.exp(-z_true))
y = rng.binomial(1, p_true)

# 2. Chia train/test phân tầng để giữ nguyên tỷ lệ vỡ nợ
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=42
)

# 3. Pipeline chuẩn hóa + hồi quy Logistic (mặc định phạt L2, C=1.0)
pipe = make_pipeline(
    StandardScaler(),
    LogisticRegression(C=1.0, max_iter=1000, random_state=42),
)
pipe.fit(X_train, y_train)

# 4. Bước 1: Lấy xác suất dự báo lớp 1 (không chỉ gọi .predict())
y_prob = pipe.predict_proba(X_test)[:, 1]
print(f"ROC AUC trên tập test: {roc_auc_score(y_test, y_prob):.3f}\n")

# 5. Bước 2: So sánh hai ngưỡng cắt với chi phí bỏ sót = 5, báo nhầm = 1
for tau in [0.50, 0.20]:
    y_pred = (y_prob >= tau).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred)
    cost = 5 * fn + 1 * fp
    print(
        f"Ngưỡng tau={tau:.2f} | TP={tp:2d}, FN={fn:2d}, FP={fp:3d}, TN={tn:3d} "
        f"| Precision={prec:.3f} | Recall={rec:.3f} | Chi phí={cost}"
    )

# 6. Đọc hệ số (theo biến đã chuẩn hóa) và Odds Ratio tương ứng
coefs = pipe[-1].coef_.ravel()
print("\nHệ số trên biến đã chuẩn hóa và Odds Ratio (tăng 1 độ lệch chuẩn):")
for name, b in zip(feature_names, coefs):
    print(f"  {name:15s} | beta = {b:+.3f} | OR = exp(beta) = {np.exp(b):.3f}")
~~~

Khi chạy đoạn mã trên, bạn sẽ thấy ROC AUC giữ nguyên hoàn toàn dù đổi ngưỡng (vì xác suất $\hat{p}\_i$ không đổi). Tuy nhiên, hạ ngưỡng từ $0{,}50$ xuống $0{,}20$ giúp giảm mạnh số ca bỏ sót `FN`, đẩy Recall lên cao và kéo tổng chi phí sai lầm xuống thấp hơn rõ rệt mà không cần huấn luyện lại mô hình. Lưu ý rằng vì các biến đã đi qua `StandardScaler`, mỗi giá trị `OR = exp(beta)` ở cuối mã phản ánh mức nhân lên của odds khi biến tương ứng tăng thêm **1 độ lệch chuẩn**.

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/logistic-regression/mo-phong/" title="Mô phỏng hồi quy Logistic: sigmoid và ngưỡng" loading="lazy" style="width:100%;height:660px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/logistic-regression/mo-phong/){: target="_blank"}
{% raw %}

## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Một biến đầu vào trong hồi quy Logistic có hệ số ước lượng là $\beta\_1 = 0{,}405$ (giữ các biến khác không đổi). Ta diễn giải con số này như thế nào? Vì sao hệ số ước lượng bằng <code>LogisticRegression()</code> mặc định trong <code>scikit-learn</code> lại khác với kết quả chạy logit trên Stata hay R?</summary>

Khi biến $x\_1$ tăng thêm $1$ đơn vị và các biến khác giữ nguyên, **log-odds** của lớp dương tính tăng thêm $0{,}405$, tương đương **odds** nhân lên $e^{0{,}405} \approx 1{,}50$ lần (tức tăng $50\%$). Lưu ý không đọc là xác suất tăng thêm $40{,}5\%$. Trong `scikit-learn`, `LogisticRegression()` mặc định bật phạt điều chuẩn L2 với `C = 1.0`, khiến các hệ số bị co lại về gần $0$ để chống quá khớp; ngược lại, lệnh logit chuẩn trong Stata/R ước lượng hợp lý cực đại không phạt (tương đương đặt `C=np.inf` trong `scikit-learn`).

</details>

<details markdown="1">
<summary>Câu hỏi: Vì sao hồi quy Logistic không ước lượng bằng cách tối thiểu hóa tổng bình phương sai số (MSE) như hồi quy tuyến tính mà dùng hợp lý cực đại (log-loss)?</summary>

Thứ nhất, khi đưa hàm sigmoid phi tuyến vào công thức MSE, hàm mất mát trở nên không lồi và xuất hiện nhiều cực tiểu cục bộ, khiến thuật toán tối ưu dễ mắc kẹt. Thứ hai, MSE phạt quá nhẹ các trường hợp đoán sai với độ tự tin rất cao (vì $(y\_i - p\_i)^2$ bị chặn trên bởi $1$). Ngược lại, log-loss suy ra từ hợp lý cực đại là một hàm lồi có duy nhất cực tiểu toàn cục và phạt rất nặng (tiến ra vô cùng) mỗi khi mô hình đoán ngược nhãn thực tế với sự tự tin gần tuyệt đối.

</details>

<details markdown="1">
<summary>Câu hỏi: Khi bạn giữ nguyên một mô hình hồi quy Logistic đã huấn luyện nhưng hạ ngưỡng quyết định từ $\tau = 0{,}50$ xuống $\tau = 0{,}25$, hình học của đường ranh giới quyết định và hai chỉ tiêu Recall, Precision thay đổi ra sao?</summary>

Trên mặt phẳng đặc trưng, phương trình ranh giới $\beta\_0 + \sum \beta\_j x\_j = \ln(\tau / (1 - \tau))$ giữ nguyên các hệ số góc $\beta\_j$ nhưng vế phải giảm từ $0$ xuống $\ln(1/3) \approx -1{,}099$, nên **đường ranh giới tịnh tiến song song** về phía vùng lớp $0$, mở rộng vùng được gán nhãn $1$. Kết quả là nhiều hồ sơ bị gắn cờ dương tính hơn: **Recall** tăng lên (giảm bỏ sót), còn **Precision** thường giảm xuống (tăng cảnh báo nhầm).

</details>

## Tóm lại

1. **Vì sao cần hồi quy Logistic:** Hồi quy tuyến tính không phù hợp cho biến nhị phân $Y \in \{0, 1\}$ vì có thể dự báo vượt ngoài $[0, 1]$, giả định tác động biên cố định phi thực tế và nhạy cảm với ngoại lai.
2. **Hàm sigmoid và log-odds:** Hồi quy Logistic tính điểm tuyến tính $z = \beta\_0 + \sum \beta\_j x\_j$ rồi ép qua hàm sigmoid $p = 1/(1 + e^{-z})$ vào $(0, 1)$; tương đương giả định log-odds $\ln(p/(1-p))$ tuyến tính theo $x$, cho phép đọc hệ số qua tỷ số chênh $\text{OR} = e^{\beta\_j}$.
3. **Ước lượng và điều chuẩn:** Tham số được tìm bằng hợp lý cực đại — tương đương tối thiểu hóa hàm mất mát lồi log-loss — và phạt nặng các dự báo sai nhưng tự tin; trong `scikit-learn`, luôn nhớ `LogisticRegression` mặc định có phạt L2 (`C` càng nhỏ phạt càng mạnh) nên cần `StandardScaler` trong `Pipeline`.
4. **Quy trình hai bước tách bạch:** Mô hình chỉ tạo ra xác suất dự báo $\hat{p}\_i$ (`predict_proba`); việc gán nhãn $0/1$ phụ thuộc vào ngưỡng $\tau$ do người phân tích chọn theo tỷ lệ chi phí giữa bỏ sót và báo nhầm trên dữ liệu huấn luyện (out-of-fold), không mặc định giữ $0{,}5$.
5. **Ranh giới quyết định tuyến tính:** Ranh giới phân loại của hồi quy Logistic là một siêu phẳng trên không gian biến đầu vào; thay đổi ngưỡng $\tau$ làm tịnh tiến song song ranh giới đó, còn muốn uốn cong ranh giới cần chủ động tạo thêm biến phi tuyến hoặc mã hóa biến nhóm.
{% endraw %}
