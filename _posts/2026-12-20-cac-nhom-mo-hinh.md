---
title: "Bản đồ các nhóm mô hình trong Kinh tế và Thống kê kinh tế"
excerpt: "Chọn mô hình bắt đầu từ câu hỏi nghiên cứu. Bài tổng hợp các nhóm mô hình từ OLS, dữ liệu bảng, chuỗi thời gian, suy luận nhân quả đến machine learning, SEM và deep learning, kèm giả định và kiểm định của từng nhóm."
permalink: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
date: 2026-12-20
categories: [Thống kê kinh tế]
tags: [kiến thức tự tìm hiểu, mô hình kinh tế lượng, kiểm định giả thuyết, OLS, hồi quy tuyến tính, Logit, Probit, Tobit, Poisson, phân tích sống sót, dữ liệu bảng, FE RE, Hausman, GMM, chuỗi thời gian, ARIMA, VAR VECM, GARCH, đồng liên kết, Granger, suy luận nhân quả, DiD, biến công cụ IV, RDD, PSM, machine learning, XGBoost, SHAP, causal machine learning, Double ML, Causal Forest, học không giám sát, PCA, phân tích nhân tố, SEM, PLS-SEM, deep learning, LSTM]
toc: true
toc_label: "Nội dung"
toc_sticky: true
---

{% raw %}
Chọn mô hình bắt đầu từ câu hỏi nghiên cứu: câu hỏi quyết định mô hình, còn kiểm định kiểm tra giả định.
{: .notice--primary}

**Bài này giúp bạn:**

* Phân biệt rõ ba mục tiêu nghiên cứu: giải thích, dự báo và khám phá cấu trúc.
* Hiểu vì sao mỗi nhóm mô hình kinh tế đi kèm một bộ kiểm định riêng.
* Định vị nhanh nhóm mô hình phù hợp từ câu hỏi và cấu trúc dữ liệu.
* Tránh các ngộ nhận phổ biến khi đọc `p-value`, `R²` hay kết quả học máy.

**Cách đọc bài:** Phần 1 xây dựng tư duy nền về câu hỏi, giả định và kiểm định. Phần 2 đi sâu vào 10 nhóm mô hình theo cùng một khung chuẩn. Phần 3 giúp bạn tra cứu nhanh khi đã có dữ liệu, còn Phần 4 và 5 tóm tắt ngộ nhận và lộ trình đọc tiếp.
{: .notice--info}

## Bản đồ tổng quan

| Nhóm mô hình | Câu hỏi điển hình | Mô hình tiêu biểu |
| :--- | :--- | :--- |
| 1. Hồi quy tuyến tính (2.1) | Chi tiêu hay doanh thu đổi thế nào khi `X` đổi? | OLS, WLS |
| 2. Biến giới hạn & sống sót (2.2) | Khách có dùng ví không? Mấy giao dịch? Bao lâu rời bỏ? | Logit, Probit, Poisson, Negative Binomial, Tobit, Cox |
| 3. Dữ liệu bảng (2.3) | Quảng cáo tác động doanh thu ra sao qua nhiều tháng? | Pooled OLS, Fixed Effects (FE), Random Effects (RE), System GMM |
| 4. Chuỗi thời gian (2.4) | Doanh số tháng tới bao nhiêu? Lãi suất và lạm phát tương tác ra sao? | ARIMA, VAR, VECM, ARDL, ARCH/GARCH |
| 5. Suy luận nhân quả (2.5) | Hoàn tiền có thực sự làm tăng giao dịch không? | IV/2SLS, DiD, RDD, PSM, Synthetic Control |
| 6. Học máy có giám sát (2.6) | Khách nào sắp rời bỏ? Giao dịch nào có dấu hiệu gian lận? | LASSO, Ridge, Random Forest, XGBoost, LightGBM |
| 7. Học máy nhân quả (2.7) | Hoàn tiền tác động mạnh nhất lên nhóm khách nào? | Double/Debiased ML, Causal Forest |
| 8. Học không giám sát & nhân tố (2.8) | Khách hàng chia thành mấy phân khúc? Khảo sát đo mấy khái niệm? | K-means, phân cụm thứ bậc, PCA, EFA |
| 9. Phương trình cấu trúc (2.9) | Niềm tin và sự hài lòng tác động thế nào đến ý định dùng ví? | PLS-SEM, CB-SEM |
| 10. Học sâu (2.10) | Phân tích đánh giá khách hàng, ảnh vệ tinh hay chuỗi rất dài? | BERT, PhoBERT, CNN, LSTM, Transformer |

## Phần 1. Tư duy nền: câu hỏi → mô hình → giả định → kiểm định

Mọi lựa chọn mô hình đều xuất phát từ một câu hỏi cốt lõi. Bạn cần `β̂` (hệ số đáng tin để giải thích) hay `ŷ` (con số dự báo chính xác)? Hai mục tiêu này đòi hỏi mô hình và cách đánh giá hoàn toàn khác nhau.

### 1.1. Giải thích và dự báo là hai bài toán khác nhau

**Breiman (2001)** chia mô hình hóa thành hai "văn hóa" riêng biệt. Văn hóa *mô hình dữ liệu* (data modeling) giả định dữ liệu sinh từ công thức như `Y = Xβ + ε`, rồi suy luận về `β`. Văn hóa *mô hình thuật toán* (algorithmic modeling) coi cơ chế là hộp đen và chỉ tập trung dự báo đúng.

**Shmueli (2010)** chỉ ra mô hình giải thích tốt nhất thường khác mô hình dự báo tốt nhất. Mô hình giải thích cần ước lượng *không chệch* (unbiased: trung bình trúng giá trị thật) hoặc *vững* (consistent: hội tụ về giá trị thật khi mẫu lớn). Các phương pháp như IV, GMM, MLE chỉ đạt tính vững.

Ngược lại, mô hình dự báo chấp nhận một chút *độ chệch* (bias) để giảm mạnh *phương sai* (variance). Nhờ đánh đổi này, sai số trên dữ liệu mới sẽ nhỏ hơn.

**Mullainathan & Spiess (2017)** áp dụng tư duy này vào kinh tế học. *Học máy* (machine learning) rất giỏi dự báo `ŷ`, nhưng hệ số hay *mức độ quan trọng của biến* (feature importance) không phải `β̂` nhân quả. Khi các biến tương quan nhau, nhiều tổ hợp hệ số khác nhau vẫn cho dự báo gần như nhau.

Ngoài ra còn mục tiêu thứ ba là **khám phá cấu trúc** khi không có biến mục tiêu `Y`. Ví dụ thực tế là chia phân khúc khách hàng hoặc rút gọn bảng hỏi khảo sát. Vì không có đáp án đúng để so sánh, cách đánh giá nhóm này cũng khác hẳn.

| Tiêu chí | Giải thích / nhân quả (`β̂`) | Dự báo (`ŷ`) | Khám phá cấu trúc |
| :--- | :--- | :--- | :--- |
| Câu hỏi | `X` tăng 1 đơn vị thì `Y` đổi bao nhiêu? | `Y` sắp tới bằng bao nhiêu? | Dữ liệu tự chia thành nhóm nào? |
| Điều quan trọng nhất | Hệ số không chệch hoặc vững, sai số chuẩn đúng | Sai số ngoài mẫu nhỏ | Nhóm ổn định, diễn giải được |
| Công cụ đánh giá | Kiểm định giả thuyết, giả định và nhận dạng | Chia train/test, cross-validation, RMSE, AUC | Silhouette, độ ổn định, ý nghĩa kinh tế |
| Ví dụ mô hình | OLS, FE, IV, DiD | XGBoost, ARIMA, LSTM | K-means, PCA |

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-giai-thich-hay-du-bao" %}

{% raw %}
### 1.2. Mô hình là một tập giả định, kiểm định là cách kiểm tra giả định

Đây là ý quan trọng nhất của cả tài liệu: mỗi mô hình là một tập giả định. Kiểm định kiểm tra được một phần; phần còn lại phải dựa vào thiết kế nghiên cứu.
{: .notice--primary}

Viết phương trình `Y = β₀ + β₁X + ε` nghĩa là bạn đang đặt ra nhiều giả định. Bạn giả định quan hệ là tuyến tính, sai số `ε` không tương quan với `X` và phương sai sai số không đổi. Mỗi tính chất tốt dựa vào một vài giả định riêng. Ví dụ, không chệch cần sai số không liên quan đến `X`; sai số chuẩn thông thường cần thêm phương sai không đổi.

Kiểm định chỉ kiểm được một phần giả định. Giả định quan trọng nhất là *ngoại sinh* (sai số không liên quan đến `X`), và nó thường không kiểm định trực tiếp được. Ta phải bảo vệ nó bằng thiết kế nghiên cứu và lập luận. Do đó, qua hết kiểm định không có nghĩa là mô hình đúng.

Với phần kiểm được, mỗi nhóm mô hình đi kèm một bộ kiểm định riêng. Đó là danh sách giả định được chuyển thành giả thuyết thống kê:

* Hồi quy OLS giả định phương sai sai số không đổi → dùng kiểm định Breusch-Pagan.
* Chuỗi thời gian giả định *tính dừng* (stationarity: đặc tính thống kê không đổi theo thời gian) → dùng kiểm định ADF, KPSS.
* Fixed Effects và Random Effects khác nhau ở giả định về hiệu ứng riêng → dùng kiểm định Hausman.
* Biến công cụ (IV) giả định công cụ đủ mạnh → dùng kiểm định F giai đoạn 1.

**Mẹo học nhanh:** Khi gặp kiểm định lạ, hãy hỏi hai câu: nó kiểm tra giả định nào, và giả định đó bị vi phạm thì hỏng gì?
{: .notice--success}

### 1.3. Ba loại kiểm định

| Loại kiểm định | Trả lời câu hỏi | Ví dụ |
| :--- | :--- | :--- |
| Kiểm định giả thuyết về tham số | `X` có thực sự liên quan đến `Y` không? | `t`, `F`, bộ ba Wald / LR / LM |
| Kiểm định chẩn đoán (diagnostic test) | Giả định của mô hình có đứng vững không? | Breusch-Pagan, Durbin-Watson, ADF, Hansen |
| Kiểm định lựa chọn mô hình | Mô hình nào phù hợp hơn? | Hausman (FE hay RE), Vuong |

AIC, BIC và *xác thực chéo* (cross-validation) dùng để chọn mô hình nhưng **không phải kiểm định giả thuyết**. Chúng không có *giả thuyết không* (`H₀`, null hypothesis) hay `p-value`. AIC và BIC là tiêu chí thông tin, còn xác thực chéo đo sai số ngoài mẫu.

**Bộ ba Wald, LR, LM** là ba cách kiểm định cùng một giả thuyết khi ước lượng bằng *hợp lý cực đại* (MLE, Maximum Likelihood Estimation):

* **Wald:** Chỉ ước lượng mô hình đầy đủ, xem tham số có xa giá trị giả thuyết không.
* **LR** (Likelihood Ratio, tỷ số hợp lý): Ước lượng cả hai mô hình rồi so sánh giá trị *log-likelihood* (hàm hợp lý lấy log).
* **LM** (Lagrange Multiplier, còn gọi là score test): Chỉ ước lượng mô hình rút gọn, xem nếu nới ràng buộc thì hàm hợp lý có muốn tăng không.

Với mẫu lớn, ba kiểm định này cho kết luận tương đương nhau. Nhiều kiểm định chẩn đoán quen thuộc như Breusch-Pagan hay Breusch-Godfrey thực chất là kiểm định LM ([Breusch & Pagan, 1980](https://doi.org/10.2307/2297111)).

**Lỗi hay gặp khi đọc `p-value` chẩn đoán:** `H₀` thường là "giả định đúng" (như phương sai không đổi). `p < 0,05` là có bằng chứng giả định bị vi phạm. Nhưng `p ≥ 0,05` **không** chứng minh giả định đúng, mà chỉ là chưa đủ bằng chứng bác bỏ.
{: .notice--warning}

Có một ngoại lệ đáng nhớ trong chuỗi thời gian. Kiểm định ADF (và Phillips-Perron) đặt `H₀` là "chuỗi không dừng", tức trạng thái giả định bị vi phạm. Ngược lại, KPSS đặt `H₀` là "chuỗi dừng", đúng theo quy tắc chung.

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-p-value-chan-doan" %}

{% raw %}
### 1.4. Bốn câu hỏi để định vị một bài toán

Trước khi chọn mô hình cho dữ liệu mới, hãy trả lời lần lượt bốn câu hỏi sau:

1. **Mục tiêu:** Bạn cần `β̂` (giải thích, nhân quả), `ŷ` (dự báo) hay khám phá cấu trúc?
2. **Có nhãn không:** Có biến mục tiêu `Y` quan sát được là *học có giám sát* (supervised learning); không có là *học không giám sát* (unsupervised learning).
3. **Cấu trúc dữ liệu:** Dữ liệu chéo, chuỗi thời gian, dữ liệu bảng (panel), dữ liệu dòng–cột (tabular) hay phi cấu trúc (văn bản, ảnh)? "Dữ liệu bảng" trong bài luôn là panel: nhiều đối tượng, mỗi đối tượng đo qua nhiều kỳ. "Dòng–cột" chỉ là bảng tính thông thường, mỗi dòng một quan sát. Mỗi cấu trúc tạo ra kiểu vi phạm riêng, như tự tương quan ở chuỗi thời gian hay hiệu ứng riêng ở dữ liệu bảng.
4. **Kiểu biến `Y`:** Liên tục, nhị phân, đa lựa chọn, đếm hay thời gian đến sự kiện? Kiểu của `Y` quyết định phân phối giả định, hàm liên kết và phương pháp ước lượng.

Tài liệu tổng quan nên đọc đầu tiên để nối học máy với kinh tế học: [Athey & Imbens (2019), *Machine Learning Methods That Economists Should Know About*](https://doi.org/10.1146/annurev-economics-080217-053433).

<details markdown="1"><summary>Câu hỏi tự kiểm tra 1: Một mô hình XGBoost dự báo doanh số rất chính xác và xếp biến "chi phí quảng cáo" có feature importance cao nhất. Ta có thể kết luận quảng cáo gây ra tăng doanh số không?</summary>
Không. XGBoost tối ưu cho dự báo `ŷ`, không ước lượng tác động nhân quả `β̂`. Khi các biến tương quan nhau, mô hình có thể dựa vào biến này hoặc biến kia mà dự báo vẫn gần như nhau. Vì vậy feature importance không phản ánh tác động nhân quả.
</details>

<details markdown="1"><summary>Câu hỏi tự kiểm tra 2: Khi chạy kiểm định Breusch-Pagan ra `p = 0,18`, ta có kết luận được rằng phương sai sai số chắc chắn không đổi không? Điều gì khác biệt với kiểm định ADF?</summary>
Không. Với kiểm định chẩn đoán như Breusch-Pagan, `p ≥ 0,05` chỉ nghĩa là chưa đủ bằng chứng bác bỏ `H₀`, không chứng minh giả định đúng. Riêng ADF là ngoại lệ vì nó đặt `H₀` là chuỗi không dừng (trạng thái vi phạm giả định).
</details>

## Phần 2. Từng nhóm mô hình

### 2.1. Hồi quy tuyến tính OLS: nền móng của mọi thứ

**Dùng khi nào:** Dùng khi biến mục tiêu `Y` là số liên tục (chi tiêu, doanh thu, giá). Bạn muốn đo `Y` thay đổi bao nhiêu khi `X` đổi, giữ nguyên các yếu tố khác.
{: .notice--primary}

**Mô hình tiêu biểu**

*Hồi quy bình phương tối thiểu thông thường* (OLS, Ordinary Least Squares) là điểm xuất phát của kinh tế lượng. Nó tìm đường thẳng có tổng bình phương khoảng lệch tới các điểm dữ liệu nhỏ nhất. Hầu hết các nhóm mô hình sau đều sinh ra để sửa một giả định của OLS. Phương trình cơ bản có dạng `Y = β₀ + β₁X + u`.

**Định lý Gauss-Markov** phát biểu rằng nếu 5 giả định đầu bên dưới đúng, OLS là ước lượng tuyến tính không chệch tốt nhất (BLUE, Best Linear Unbiased Estimator). Dữ liệu chéo cần mẫu ngẫu nhiên; chuỗi thời gian cần *ngoại sinh chặt* (sai số kỳ này không tương quan với `X` ở mọi kỳ). Giả định thứ 6 chỉ cần để kiểm định `t` và `F` chính xác khi mẫu nhỏ.

**Giả định cốt lõi**

1. **Đúng dạng hàm:** Mô hình tuyến tính theo tham số `β`.
2. **Ngoại sinh (exogeneity):** Kỳ vọng sai số có điều kiện bằng 0, tức `E(u|X) = 0`.
3. **Phương sai sai số không đổi (homoskedasticity):** Độ phân tán của sai số giống nhau ở mọi mức `X`.
4. **Không tự tương quan (no autocorrelation):** Sai số của các quan sát không tương quan với nhau.
5. **Không đa cộng tuyến hoàn hảo (no perfect multicollinearity):** Không có biến độc lập nào là tổ hợp tuyến tính chính xác của biến khác.
6. **Sai số phân phối chuẩn (normality):** Cần cho suy luận chính xác ở mẫu nhỏ; mẫu lớn vẫn xấp xỉ đúng nhờ *định lý giới hạn trung tâm* (central limit theorem).

*Nội sinh* (endogeneity, vi phạm giả định 2) nguy hiểm hơn nhiều so với phương sai thay đổi. Phương sai thay đổi chỉ làm hỏng sai số chuẩn, còn `β̂` trung bình vẫn đúng. Nội sinh làm hỏng chính `β̂` (sai độ lớn hoặc ngược dấu), và tăng mẫu hay đổi sai số chuẩn đều không cứu được.

Ba nguồn gây nội sinh gồm *bỏ sót biến* (omitted variable), *nhân quả ngược* (reverse causality, `Y` tác động lại `X`) và *sai số đo lường* (measurement error) ở `X`. Khi gặp nội sinh, bạn phải đổi thiết kế nghiên cứu (xem mục 2.3 và 2.5).

![Mùa Tết cùng đẩy quảng cáo và doanh thu lên nên ước lượng dốc hơn tác động thật](/notes/assets/img/nhom-mo-hinh/noi-sinh.svg)

*Hình 1. Cửa hàng tăng quảng cáo đúng mùa Tết. Khi bỏ sót mùa Tết, hồi quy cho dốc 3,1 trong khi tác động thật chỉ là 2 (dữ liệu mô phỏng).*
{: .text-center}

**Tự thử:** tăng cỡ mẫu lên 3.000 và xem khoảng tin cậy có tiến về giá trị thật không. Sau đó đưa mùa Tết vào mô hình.

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/mo-phong/noi-sinh/" title="Mô phỏng nội sinh do bỏ sót biến" loading="lazy" onload="this.style.height=(this.contentDocument.documentElement.scrollHeight+30)+'px'" style="width:100%;height:600px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/mo-phong/noi-sinh/){: target="_blank"}
{% raw %}

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-bien-kiem-soat-xau" %}

{% raw %}
| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| Ramsey RESET (`H₀`: không bỏ sót dạng phi tuyến) | Thêm lũy thừa của giá trị dự báo để tìm dạng phi tuyến bị sót | Sai dạng hàm làm `β̂` chệch và không vững. Kiểm định không phát hiện biến bị bỏ sót hoàn toàn; cách sửa là thêm `X²`, biến tương tác hoặc lấy log. |
| Durbin-Wu-Hausman (`H₀`: `X` ngoại sinh; cần biến công cụ) | Xem `X` có tương quan với sai số hay không | Phát hiện nội sinh làm hỏng chính `β̂`. Cách sửa là thêm biến kiểm soát hoặc dùng IV/2SLS, FE, DiD, RDD. |
| Breusch-Pagan, White (`H₀`: phương sai không đổi) | Sai số có phình to theo mức của `X` không | Vi phạm làm `β̂` kém hiệu quả và sai số chuẩn sai, khiến `t`, `F` không đáng tin. Cách sửa là sai số chuẩn vững White (robust SE), hoặc WLS (cho điểm ít nhiễu trọng số lớn hơn), hoặc FGLS (như WLS nhưng trọng số ước lượng từ dữ liệu). |
| Durbin-Watson (chỉ bậc 1, tránh khi có trễ của `Y`) | Sai số kỳ này có tương quan với kỳ trước không | Tự tương quan thường làm sai số chuẩn ước lượng quá thấp. Khi có biến trễ của `Y`, hệ số sẽ chệch và không vững; Newey-West không cứu được. |
| Breusch-Godfrey (`H₀`: không tự tương quan đến bậc `p`) | Tự tương quan sai số ở nhiều bậc trễ | Tổng quát hơn Durbin-Watson và dùng được khi có trễ của `Y`. Khắc phục bằng sai số chuẩn Newey-West (loại HAC: vững với cả phương sai thay đổi lẫn tự tương quan), sai số chuẩn theo cụm hoặc thêm biến trễ. |
| VIF (không phải kiểm định, không có `H₀`) | Đo mức độ tương quan giữa các biến giải thích (ngưỡng tham khảo 5 hoặc 10) | Đa cộng tuyến hoàn hảo khiến không ước lượng được; mức cao làm sai số chuẩn phình to. Chỉ bỏ biến nếu đo trùng khái niệm, tránh bỏ biến kiểm soát quan trọng. |
| Jarque-Bera (`H₀`: sai số phân phối chuẩn) | Độ lệch và độ nhọn của phần dư so với phân phối chuẩn | Vi phạm làm kiểm định `t`, `F` và khoảng tin cậy sai khi mẫu nhỏ. Cách sửa là xử lý ngoại lai, lấy log hoặc dùng bootstrap (lấy mẫu lại nhiều lần từ chính dữ liệu để ước lượng độ dao động). |

**Lỗi thường gặp:** (1) Coi `p < 0,05` là bằng chứng nhân quả, dù ý nghĩa thống kê không loại trừ nội sinh. (2) Chạy theo `R²` cao và nhồi *biến kiểm soát xấu* (bad controls, biến chịu tác động của chính `X`), khiến `β̂` thêm chệch. (3) Hiểu sai chữ "tuyến tính" là đường thẳng giữa `X` và `Y`, trong khi `Y = β₀ + β₁X + β₂X² + β₃ln(Z) + u` vẫn ước lượng bằng OLS.
{: .notice--warning}

**Đọc thêm:** [Ramsey (1969)](https://doi.org/10.1111/j.2517-6161.1969.tb00796.x); [Breusch & Pagan (1979)](https://doi.org/10.2307/1911963); [White (1980)](https://doi.org/10.2307/1912934); [Durbin & Watson (1950)](https://doi.org/10.1093/biomet/37.3-4.409); [Breusch (1978)](https://doi.org/10.1111/j.1467-8454.1978.tb00635.x); [Godfrey (1978)](https://doi.org/10.2307/1913830); [Jarque & Bera (1980)](https://doi.org/10.1016/0165-1765%2880%2990024-5); [Newey & West (1987)](https://doi.org/10.2307/1913610); [Hausman (1978)](https://doi.org/10.2307/1913827). Giáo trình nền: Wooldridge, *Introductory Econometrics: A Modern Approach* (chương 2–8 dữ liệu chéo, chương 10–12 chuỗi thời gian).

**Từ khóa:** hồi quy tuyến tính, OLS, định lý Gauss-Markov, BLUE, nội sinh, endogeneity, phương sai thay đổi, heteroskedasticity, tự tương quan, VIF.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Vì sao nội sinh được coi là nguy hiểm hơn phương sai sai số thay đổi?</summary>
Phương sai thay đổi chỉ làm hỏng sai số chuẩn, còn hệ số `β̂` trung bình vẫn đúng và có thể khắc phục bằng sai số chuẩn vững. Ngược lại, nội sinh làm chệch chính `β̂` (thậm chí ngược dấu) và không công thức sai số chuẩn nào hay việc tăng cỡ mẫu sửa được.
</details>

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-noi-sinh-hay-phuong-sai" %}

{% raw %}
### 2.2. Biến phụ thuộc giới hạn và phân tích sống sót

**Dùng khi nào:** Dùng khi `Y` không liên tục trên toàn trục số: nhị phân, đa lựa chọn, thứ bậc, số đếm, bị kiểm duyệt hoặc thời gian đến sự kiện.
{: .notice--primary}

**Mô hình tiêu biểu**

Ví dụ: khách có dùng ví điện tử không; chọn tiền mặt, thẻ hay QR; hài lòng từ 1 đến 5. Hai ví dụ khác là số giao dịch mỗi tháng và bao lâu thì rời bỏ. Khi `Y` nhị phân, chạy OLS gọi là *mô hình xác suất tuyến tính* (LPM, Linear Probability Model). LPM mắc 4 lỗi: dự báo ngoài khoảng `[0, 1]`, phương sai `p(1 - p)` luôn thay đổi, sai số không chuẩn và tác động bị ép không đổi. Lỗi cuối nghĩa là `X` tác động như nhau dù xác suất đang là 50% hay 99%.

LPM kèm sai số chuẩn vững vẫn thường được dùng để xấp xỉ hiệu ứng biên trung bình. Cách này tiện khi mô hình có nhiều hiệu ứng cố định hoặc biến công cụ. Với dữ liệu đếm, OLS có thể dự báo số âm và bỏ qua phương sai tăng theo trung bình. Với thời gian sống sót, vấn đề lớn nhất là *kiểm duyệt* (censoring): nhiều khách đến cuối kỳ vẫn chưa rời bỏ. Nếu xóa họ đi, ta mất nhóm "sống lâu nhất" và ước lượng thời gian gắn bó ngắn hơn thực tế.

Nhóm này dùng **ước lượng hợp lý cực đại** (MLE) thay cho OLS. MLE gắn đúng phân phối cho `Y` theo `X` (Bernoulli, Poisson, Negative Binomial...) rồi tối đa hóa xác suất xảy ra dữ liệu. Nhờ đó dự báo nằm đúng miền và giữ được quan sát kiểm duyệt, đồng thời dùng bộ ba LR, Wald, LM và pseudo `R²` thay cho `t`, `F`, `R²`.

* **Logit / Probit** (`Y` nhị phân 0/1): Đọc *tỷ số cược* (odds ratio `e^β` cho Logit) hoặc *hiệu ứng biên* (marginal effect), không đọc `β̂` trực tiếp.
* **Multinomial Logit** (nhiều lựa chọn không thứ tự): So sánh với nhóm cơ sở qua relative risk ratio hoặc hiệu ứng biên.
* **Ordered Logit** (thứ bậc, Likert): `β > 0` làm tăng xác suất mức cao nhất và giảm mức thấp nhất; mức ở giữa phải tính hiệu ứng biên.
* **Poisson / Negative Binomial** (`Y` đếm `0, 1, 2...`): Đọc `IRR = e^β` (số đếm kỳ vọng nhân `e^β` lần khi `X` tăng 1 đơn vị). Negative Binomial thêm tham số phân tán `α` khi dữ liệu *quá phân tán* (overdispersion, phương sai lớn hơn trung bình).
* **Zero-inflated (ZIP, ZINB)** (đếm quá nhiều số 0 từ hai cơ chế): Phần Logit tách nhóm "luôn bằng 0", phần đếm cho nhóm còn lại; đọc riêng từng phần.
* **Tobit:** Dùng cho biến liên tục bị kiểm duyệt hoặc nghiệm góc, như chi tiêu `≥ 0` vẫn thấy `X` khi `Y = 0`. Mô hình này không dùng cho mẫu cắt cụt. Hệ số `β` tác động lên biến tiềm ẩn `Y*`, nên cần tính hiệu ứng biên lên `Y` quan sát.
* **Cox proportional hazards** (thời gian đến sự kiện): Mô hình bán tham số ước lượng bằng *hợp lý riêng phần* (partial likelihood), không cần giả định dạng phân phối thời gian. Đọc *tỷ số rủi ro* `HR = e^β` (`HR > 1` nghĩa là sự kiện đến nhanh hơn).

**Xem thêm có mô phỏng:** [Logistic Regression](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/logistic-regression/) (chuyên đề KHDL).

**Giả định cốt lõi**

* **Logit / Probit:** Biến tiềm ẩn có sai số logistic hoặc chuẩn; các quan sát độc lập.
* **Multinomial Logit:** *Độc lập với phương án không liên quan* (IIA, Independence of Irrelevant Alternatives): tỉ lệ xác suất giữa A và B không đổi khi thêm hay bớt C.
* **Ordered Logit:** *Tỷ lệ cược tỷ lệ* (proportional odds): cùng một hệ số `β` cho mọi ngưỡng cắt.
* **Poisson:** *Đồng phân tán* (equidispersion): trung bình bằng phương sai. Nếu vi phạm nhưng dạng kỳ vọng đúng, Poisson vẫn vững, chỉ cần sai số chuẩn vững.
* **Tobit:** Sai số chuẩn và phương sai không đổi; vi phạm làm ước lượng không vững.
* **Cox:** Tỷ số rủi ro giữa hai đối tượng không đổi theo thời gian; kiểm duyệt không mang thông tin.

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| LR, Wald (`H₀`: các hệ số bằng 0) | Kiểm định ý nghĩa tổng thể mô hình MLE | Thay thế kiểm định `F` và `t` của OLS để xem mô hình có giải thích tốt hơn mô hình rỗng không. |
| Hosmer-Lemeshow (`H₀`: khớp tốt), AUC, pseudo `R²` McFadden | Mức độ khớp và khả năng phân biệt lớp của Logit/Probit | Đánh giá chất lượng dự đoán nhị phân (`AUC = 0,5` là ngẫu nhiên); chỉ số mô tả bổ sung chứ không chỉ dựa vào một thước đo. |
| Hausman-McFadden (`H₀`: giả định IIA đúng) | Bỏ bớt một phương án trong Multinomial Logit | Đảm bảo tỉ lệ lựa chọn giữa các phương án còn lại không bị méo khi thay đổi tập lựa chọn. |
| Brant (`H₀`: `β` bằng nhau giữa các ngưỡng) | Giả định proportional odds trong Ordered Logit | Nếu bác bỏ, một bộ hệ số chung không còn mô tả đúng bước chuyển giữa các mức thứ bậc. |
| Cameron-Trivedi (`H₀`: không quá phân tán) | Phương sai dữ liệu đếm có vượt xa trung bình không | Quá phân tán làm sai số chuẩn của Poisson bị ước lượng sai, cần robust SE hoặc chuyển sang Negative Binomial. |
| LR cho `α = 0` (`H₀`: Poisson đủ) | So sánh Poisson và Negative Binomial | Xác định có cần tham số phân tán `α` không. Vì `α = 0` nằm ở biên nên `p-value` cần chia đôi so với LR thường. |
| Vuong (trước đây dùng cho ZIP/ZINB) | So sánh mô hình đếm thường và zero-inflated | Wilson (2015) chỉ ra Vuong không hợp lệ cho mục đích này; nên so `AIC/BIC` và số lượng số 0 dự báo. |
| Kiểm định chuẩn, phương sai & LR với Cragg | Kiểm tra giả định Tobit; so sánh Tobit với mô hình hai phần Cragg | Mô hình Cragg (Probit + truncated normal) lồng Tobit bên trong để xem "có mua không" và "mua bao nhiêu" có cùng cơ chế không. |
| Schoenfeld residuals (`H₀`: tỷ lệ rủi ro không đổi) | Giả định tỷ lệ rủi ro của mô hình Cox | Vi phạm nghĩa là tác động của `X` thay đổi theo thời gian, làm `HR` trung bình bị diễn giải sai. |
| Log-rank (`H₀`: đường sống sót như nhau) & Kaplan-Meier | So sánh và mô tả xác suất sống sót giữa các nhóm | Kiểm tra trực quan và thống kê xem hai nhóm có rời bỏ với tốc độ khác nhau không. |

**Lỗi thường gặp:** (1) Đọc `β̂` của Logit như OLS: `β̂ = 0,5` là thay đổi trên *log-odds*, không phải xác suất tăng 50%. (2) Thấy nhiều số 0 liền chạy Tobit hoặc ZIP: Tobit ép chung cơ chế quyết định; dữ liệu đếm thường chỉ cần Negative Binomial, hoặc dùng mô hình hai phần. (3) Chỉ nhìn Hosmer-Lemeshow: kết quả dễ đổi theo cách chia nhóm và cỡ mẫu, nên xem cùng AUC và *biểu đồ hiệu chuẩn* (calibration plot).
{: .notice--warning}

**Đọc thêm:** [Tobin (1958)](https://doi.org/10.2307/1907382); [Cox (1972)](https://doi.org/10.1111/j.2517-6161.1972.tb00899.x); [Hosmer & Lemeshow (1980)](https://doi.org/10.1080/03610928008827941); [Hausman & McFadden (1984)](https://doi.org/10.2307/1910997); [Vuong (1989)](https://doi.org/10.2307/1912557); [Brant (1990)](https://doi.org/10.2307/2532457); [Cameron & Trivedi (1990)](https://doi.org/10.1016/0304-4076%2890%2990014-k); [Grambsch & Therneau (1994)](https://doi.org/10.1093/biomet/81.3.515); [Wilson (2015)](https://doi.org/10.1016/j.econlet.2014.12.029). Giáo trình nền: Cameron & Trivedi, *Regression Analysis of Count Data*; Train, *Discrete Choice Methods with Simulation* (bản miễn phí trực tuyến).

**Từ khóa:** Logit, Probit, Multinomial Logit, Ordered Logit, Poisson, Negative Binomial, Tobit, Cox, MLE, censoring.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Khi chạy kiểm định LR so sánh Poisson và Negative Binomial (giả thuyết H₀: α = 0), cách đọc p-value có gì khác bình thường?</summary>
Vì tham số phân tán `α` không thể âm, giá trị `α = 0` nằm ngay tại biên của miền tham số. Do đó, `p-value` cần được chia đôi so với kiểm định LR thông thường.
</details>

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-y-nhieu-so-0" %}

{% raw %}
### 2.3. Dữ liệu bảng (panel data)

**Dùng khi nào:** Dùng khi theo dõi nhiều đối tượng `i` qua nhiều thời điểm `t`, chẳng hạn 100 cửa hàng trong 24 tháng.
{: .notice--primary}

**Mô hình tiêu biểu**

Phương trình cơ bản là `Yᵢₜ = βXᵢₜ + αᵢ + uᵢₜ`, trong đó `αᵢ` là *hiệu ứng riêng không quan sát được* (unobserved heterogeneity). Ví dụ, đo tác động quảng cáo (`X`) lên doanh thu (`Y`): doanh nghiệp quản trị giỏi (`αᵢ`) thường vừa doanh thu cao vừa chi quảng cáo mạnh. Gộp hết chạy OLS sẽ khiến `αᵢ` nằm trong sai số và gây nội sinh.

![Pooled OLS cho đường dốc lên, Fixed Effects cho đường dốc xuống trong từng cửa hàng](/notes/assets/img/nhom-mo-hinh/pooled-fe.svg)

*Hình 2. Cửa hàng ở khu đắt đỏ vừa bán giá cao vừa đông khách. Gộp chung, giá cao trông như bán chạy hơn. So trong từng cửa hàng, tăng giá làm lượng bán giảm (dữ liệu mô phỏng).*
{: .text-center}

* **Pooled OLS:** Gộp mọi quan sát; chệch nếu `αᵢ` tương quan với `X`. Nếu không tương quan thì vẫn vững nhưng kém hiệu quả, cần sai số chuẩn theo cụm.
* **Fixed Effects (FE / within):** Trừ trung bình theo thời gian của từng đối tượng để khử `αᵢ`. Điểm yếu là mất các biến bất biến theo thời gian (vùng miền, giới tính). FE cũng không khử được biến bỏ sót đổi theo thời gian hay nhân quả ngược.
* **Random Effects (RE / GLS):** Trừ một phần trung bình. Hiệu quả hơn FE và giữ được biến bất biến, nhưng bị chệch nếu `αᵢ` tương quan với `X`.
* **First Difference:** Lấy sai phân `Yᵢₜ − Yᵢ,ₜ₋₁`. Cho kết quả như FE khi `T = 2` và tốt hơn FE khi sai số tự tương quan rất mạnh.
* **Two-way FE:** Khử thêm `λₜ` theo thời gian để loại cú sốc chung (dịch bệnh, lạm phát, thay đổi luật).
* **Dữ liệu bảng động (Difference GMM, System GMM):** Khi `Y` có quán tính (thêm `Yᵢ,ₜ₋₁` vào vế phải), FE bị chệch, gọi là **Nickell bias**. Phép trừ trung bình làm biến trễ tương quan với sai số; độ chệch cỡ `1/T` nên rất nặng khi `T` nhỏ. Difference GMM ([Arellano & Bond, 1991](https://doi.org/10.2307/2297968)) lấy sai phân và dùng trễ sâu (`t−2, t−3...`) làm biến công cụ. System GMM ([Blundell & Bond, 1998](https://doi.org/10.1016/s0304-4076%2898%2900009-8)) bổ sung phương trình dạng mức khi công cụ yếu, nhưng cần thêm giả định điều kiện ban đầu.

Với dữ liệu bảng vĩ mô có `T` dài (tỉnh, quốc gia), biến có thể không dừng như mục 2.4. Bạn cần kiểm định nghiệm đơn vị và đồng liên kết bảng trước khi chạy FE hay RE.

**Giả định cốt lõi**

* **Pooled OLS:** Không có `αᵢ`, hoặc `αᵢ` không tương quan với `X`.
* **FE / First Difference:** `αᵢ` được phép tương quan tùy ý với `X`, nhưng `X` cần ngoại sinh chặt với `uᵢₜ`.
* **RE:** `αᵢ` ngẫu nhiên và không tương quan với `X`.
* **System GMM:** Sai phân của các biến không tương quan với `αᵢ` (điều kiện ban đầu). Vi phạm sẽ làm ước lượng chệch.

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| F test (`H₀`: mọi `αᵢ` bằng nhau) | So sánh Pooled OLS và FE | Xem các đối tượng có hiệu ứng riêng khác biệt đáng kể không; bác bỏ `H₀` thì chọn FE. |
| Breusch-Pagan LM (`H₀`: `Var(αᵢ) = 0`) | So sánh Pooled OLS và RE | Xem phần dư Pooled có cấu trúc theo nhóm không; bác bỏ `H₀` thì chọn RE. |
| Hausman (`H₀`: `αᵢ` không tương quan `X`) | So sánh FE và RE | Nếu hai ước lượng lệch nhau nhiều nghĩa là RE đã chệch; bác bỏ `H₀` thì chọn FE. |
| Mundlak (1978) (bản vững của Hausman) | Thêm trung bình thời gian của `X` vào RE rồi kiểm định hệ số | Hausman gốc mất hiệu lực khi có phương sai thay đổi hoặc tự tương quan; cách Mundlak khắc phục điểm này. |
| Wooldridge (`H₀`: không tự tương quan) | Tự tương quan bậc 1 trong phần dư bảng | Phát hiện sai số phụ thuộc theo thời gian trong cùng đối tượng để sửa sai số chuẩn. |
| Modified Wald (`H₀`: phương sai như nhau) | Phương sai thay đổi giữa các đối tượng sau FE | Đảm bảo suy luận thống kê hợp lệ khi mức biến động giữa các đơn vị khác nhau. |
| Pesaran CD (`H₀`: các đối tượng độc lập chéo) | *Phụ thuộc chéo* (cross-sectional dependence): cú sốc lan sang đơn vị khác | Nếu chỉ có phương sai thay đổi và tự tương quan (`N` lớn, `T` nhỏ), dùng *sai số chuẩn theo cụm* (clustered SE). Nếu có thêm phụ thuộc chéo (`T` tương đối dài), dùng sai số chuẩn Driscoll-Kraay. |
| AR(1) và AR(2) trên `Δuᵢₜ` (GMM) | Tự tương quan bậc 1 và 2 của phần dư đã lấy sai phân | Kỳ vọng *bác bỏ* AR(1) (tất yếu do lấy sai phân) và *không bác bỏ* AR(2) (nếu bác bỏ thì trễ `t−2` hết hợp lệ). |
| Hansen (ưu tiên hơn Sargan) & số công cụ (GMM) | Tính hợp lệ của bộ biến công cụ (`H₀`: công cụ hợp lệ) | Hansen vững với phương sai thay đổi. Cần giữ số biến công cụ nhỏ hơn `N`, giới hạn trễ và dùng `collapse` để tránh quá khớp. |

**Lỗi thường gặp:** (1) Dùng Hausman gốc khi có phương sai thay đổi hoặc tự tương quan thay vì bản vững hoặc cách Mundlak. (2) Thấy `p-value` Hansen gần `1` tưởng GMM rất tốt: thực ra đây thường là dấu hiệu quá nhiều biến công cụ (Roodman, 2009). (3) Quên rằng FE chỉ khử phần nội sinh bất biến theo thời gian, không xử lý biến bỏ sót đổi theo thời gian hay nhân quả ngược.
{: .notice--warning}

**Đọc thêm:** [Hausman (1978)](https://doi.org/10.2307/1913827); [Mundlak (1978)](https://doi.org/10.2307/1913646); [Breusch & Pagan (1980)](https://doi.org/10.2307/2297111); [Nickell (1981)](https://doi.org/10.2307/1911408); [Arellano & Bond (1991)](https://doi.org/10.2307/2297968); [Blundell & Bond (1998)](https://doi.org/10.1016/s0304-4076%2898%2900009-8); [Driscoll & Kraay (1998)](https://doi.org/10.1162/003465398557825); [Pesaran (2004)](https://doi.org/10.2139/ssrn.572504); [Roodman (2009)](https://doi.org/10.1111/j.1468-0084.2008.00542.x). Giáo trình nền: Wooldridge, *Econometric Analysis of Cross Section and Panel Data*; Baltagi, *Econometric Analysis of Panel Data*.

**Từ khóa:** dữ liệu bảng, panel data, Fixed Effects, Random Effects, Hausman, Mundlak, Nickell bias, System GMM, Driscoll-Kraay, Pesaran CD.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Khi báo cáo mô hình System GMM, vì sao người ta kỳ vọng kiểm định AR(1) bác bỏ H₀ nhưng AR(2) lại không bác bỏ H₀?</summary>
Các kiểm định này chạy trên phần dư đã lấy sai phân `Δuᵢₜ`. Việc lấy sai phân tự tạo ra tự tương quan bậc 1 nên AR(1) bác bỏ `H₀` là bình thường. Ngược lại, nếu AR(2) bác bỏ `H₀` thì biến trễ `t−2` không còn độc lập với sai số và mất tư cách làm biến công cụ hợp lệ.
</details>

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-fe-tru-bi" %}

{% raw %}
### 2.4. Chuỗi thời gian

**Dùng khi nào:** Dùng khi dữ liệu có thứ tự thời gian. Ví dụ: dự báo doanh số tháng tới, đo tương tác lãi suất–lạm phát, hoặc theo dõi giá cổ phiếu có giai đoạn sóng gió nối tiếp nhau.
{: .notice--primary}

**Mô hình tiêu biểu**

Các quan sát chuỗi thời gian phụ thuộc lẫn nhau, phá vỡ giả định độc lập của OLS. Nếu hồi quy hai chuỗi không dừng và không đồng liên kết, bạn dễ nhận `R²` cao và `p-value` rất nhỏ giả tạo. Điều này xảy ra kể cả khi hai chuỗi độc lập và không cùng xu hướng tăng.

Ví dụ điển hình là hai *bước ngẫu nhiên* (random walk), tức chuỗi mà kỳ sau bằng kỳ trước cộng một cú sốc ngẫu nhiên. Đó là **hồi quy giả mạo** (spurious regression, [Granger & Newbold, 1974](https://doi.org/10.1016/0304-4076%2874%2990034-7)): thống kê `t`, `F` phình to theo cỡ mẫu dù không có quan hệ thật.

![Hai bước ngẫu nhiên độc lập và biểu đồ phân tán có đường hồi quy dốc lên](/notes/assets/img/nhom-mo-hinh/hoi-quy-gia-mao.svg)

*Hình 3. Hai chuỗi được sinh ra hoàn toàn độc lập, nhưng hồi quy vẫn cho `R²` 0,66 và `t` 16,8 (150 kỳ, dữ liệu mô phỏng).*
{: .text-center}

**Tự thử:** bấm "Chạy 1.000 lần" trên chuỗi gốc, rồi bật lấy sai phân và chạy lại. So hai tỉ lệ báo động giả.

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/mo-phong/hoi-quy-gia-mao/" title="Mô phỏng hồi quy giả mạo" loading="lazy" onload="this.style.height=(this.contentDocument.documentElement.scrollHeight+30)+'px'" style="width:100%;height:600px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/mo-phong/hoi-quy-gia-mao/){: target="_blank"}
{% raw %}

* **ARIMA / SARIMA (quy trình Box-Jenkins):** Dự báo một biến từ quá khứ của nó. Bước 1: lấy sai phân đến khi dừng và đọc ACF/PACF để đoán bậc. ACF là tương quan của chuỗi với chính nó ở các độ trễ. PACF là tương quan đó sau khi loại ảnh hưởng của các độ trễ ở giữa. Bước 2: so các mô hình cùng bậc sai phân bằng AIC/BIC (BIC phạt tham số nặng hơn). Bước 3: kiểm tra phần dư là *nhiễu trắng* (white noise).
* **VAR ([Sims, 1980](https://doi.org/10.2307/1912017)):** Coi mọi biến đều nội sinh và chạy trên chuỗi dừng. Sau khi chọn độ trễ (AIC, BIC, HQ), bạn xem *hàm phản ứng xung* (IRF, Impulse Response Function). IRF cho thấy phản ứng của các biến qua từng kỳ sau một cú sốc. Cholesky là cách tách cú sốc dựa vào thứ tự biến nào tác động trước. Vì vậy, IRF dạng Cholesky phụ thuộc thứ tự sắp xếp biến và cần lập luận rõ.
* **Đồng liên kết và VECM:** `I(0)` là chuỗi đã dừng, `I(1)` là chuỗi dừng sau một lần lấy sai phân, còn `I(2)` cần hai lần. Nếu các biến đều là `I(1)` nhưng một tổ hợp tuyến tính lại dừng, chúng có cân bằng dài hạn. Sai phân máy móc làm mất thông tin này nên cần ước lượng VECM. Ở phương trình của biến có hệ số chuẩn hóa bằng 1, hệ số hiệu chỉnh sai số (ECT) cần âm và có ý nghĩa. Giá trị này thường nằm trong `(-1, 0)`. Ở phương trình của biến còn lại, dấu có thể dương.
* **ARDL bounds test ([Pesaran, Shin & Smith, 2001](https://doi.org/10.1002/jae.616)):** Áp dụng khi dữ liệu lẫn lộn `I(0)` và `I(1)`, tuyệt đối không có biến `I(2)`. Thống kê `F` trên cận trên là có đồng liên kết, dưới cận dưới là không, nằm giữa thì chưa kết luận được.
* **ARCH / GARCH ([Engle, 1982](https://doi.org/10.2307/1912773); [Bollerslev, 1986](https://doi.org/10.1016/0304-4076%2886%2990063-1)):** Mô hình hóa hiện tượng *biến động tụ cụm* (volatility clustering, giai đoạn sóng gió nối tiếp nhau) thay vì chỉ sửa sai số chuẩn.

Khi đánh giá dự báo, không dùng `R²` trong mẫu và không chia mẫu ngẫu nhiên kẻo lộ tương lai. Hãy giữ đoạn cuối làm *tập kiểm tra* (holdout) hoặc *dịch dần gốc dự báo* (rolling origin). Các thước đo gồm MAE, RMSE, MAPE (hỏng khi `Y` gần 0) và MASE ([Hyndman & Koehler, 2006](https://doi.org/10.1016/j.ijforecast.2006.03.001), `MASE < 1` là thắng dự báo ngây thơ).

**Giả định cốt lõi**

* **Tính dừng (stationarity):** Kỳ vọng và phương sai không đổi theo thời gian; hiệp phương sai chỉ phụ thuộc khoảng cách giữa hai thời điểm.
* **Tính ổn định VAR:** Mọi trị riêng của ma trận đồng hành (companion matrix) phải nằm trong vòng tròn đơn vị. Có phần mềm báo nghiệm của đa thức đặc trưng, khi đó các nghiệm phải nằm *ngoài* vòng tròn.
* **Điều kiện ARDL:** Biến phụ thuộc nên là `I(1)`, không có biến `I(2)` và phần dư không tự tương quan.
* **Lựa chọn dạng hàm:** Vẽ đồ thị trước khi chọn đưa hằng số hay xu hướng vào các kiểm định nghiệm đơn vị.

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| ADF, Phillips-Perron (`H₀`: chuỗi không dừng) | Kiểm tra nghiệm đơn vị (ADF thêm trễ; PP chỉnh phi tham số) | Tránh hồi quy giả mạo. Nếu không bác bỏ `H₀`, cần lấy sai phân rồi kiểm tra lại. |
| KPSS (`H₀`: chuỗi dừng) | Kiểm chứng chéo với ADF/PP vì `H₀` đặt ngược chiều | Khi ADF bác bỏ và KPSS không bác bỏ thì chuỗi khá chắc là dừng. Hai kết quả mâu thuẫn gợi ý dừng quanh xu hướng, đứt gãy cấu trúc hoặc mẫu ngắn. |
| Ljung-Box (`H₀`: không tự tương quan đến bậc `m`) | Phần dư ARIMA đã là nhiễu trắng chưa | Nếu bác bỏ `H₀`, mô hình vẫn bỏ sót thông tin theo thời gian và cần chỉnh lại bậc. |
| Điều kiện ổn định VAR | Vị trí các trị riêng (hoặc nghiệm đặc trưng) so với vòng tròn đơn vị | Xác nhận hệ VAR không bùng nổ để các phân tích IRF có ý nghĩa. |
| Granger causality (`H₀`: các trễ của `X` bằng 0) | Quá khứ của `X` có giúp dự báo `Y` không | Chỉ dùng Wald/F trực tiếp khi chuỗi dừng; với chuỗi `I(1)` phải dùng Toda-Yamamoto (1995) hoặc VECM. |
| Engle-Granger, Johansen, ARDL bounds (`H₀`: không đồng liên kết) | Cân bằng dài hạn (Engle-Granger: chỉ tìm được một quan hệ, thường dùng với 2 biến; Johansen: tìm được nhiều quan hệ, kiểm định tuần tự số quan hệ `r`) | Xác định nên ước lượng mô hình sai phân thuần túy hay giữ cân bằng dài hạn qua VECM / ARDL-ECM. |
| ARCH-LM (`H₀`: không có hiệu ứng ARCH) | Biến động (phương sai sai số) có tụ cụm không | Nếu bác bỏ `H₀`, nên chuyển sang ước lượng mô hình ARCH/GARCH. |
| Diebold-Mariano (`H₀`: hai mô hình dự báo ngang nhau) | So sánh sai số dự báo của hai mô hình không lồng nhau | Kiểm tra mô hình A thắng B là do thực lực hay chỉ ngẫu nhiên. |

**Lỗi thường gặp:** (1) Nhầm *nhân quả Granger* (Granger causality) với nhân quả thực sự: nó chỉ đo khả năng dự báo. (2) So sánh AIC giữa mô hình trên chuỗi gốc với mô hình trên chuỗi đã lấy sai phân. (3) Chạy kiểm định Granger bằng Wald/F thường trên chuỗi `I(1)` mà không dùng Toda-Yamamoto hoặc VECM.
{: .notice--warning}

**Đọc thêm:** [Granger (1969)](https://doi.org/10.2307/1912791); [Granger & Newbold (1974)](https://doi.org/10.1016/0304-4076%2874%2990034-7); [Ljung & Box (1978)](https://doi.org/10.1093/biomet/65.2.297); [Dickey & Fuller (1979)](https://doi.org/10.1080/01621459.1979.10482531); [Sims (1980)](https://doi.org/10.2307/1912017); [Engle (1982)](https://doi.org/10.2307/1912773); [Bollerslev (1986)](https://doi.org/10.1016/0304-4076%2886%2990063-1); [Engle & Granger (1987)](https://doi.org/10.2307/1913236); [Johansen (1988)](https://doi.org/10.1016/0165-1889%2888%2990041-3); [Phillips & Perron (1988)](https://doi.org/10.1093/biomet/75.2.335); [Kwiatkowski et al. (1992)](https://doi.org/10.1016/0304-4076%2892%2990104-y); [Diebold & Mariano (1995)](https://doi.org/10.1080/07350015.1995.10524599); [Toda & Yamamoto (1995)](https://doi.org/10.1016/0304-4076%2894%2901616-8); [Pesaran, Shin & Smith (2001)](https://doi.org/10.1002/jae.616); [Hyndman & Koehler (2006)](https://doi.org/10.1016/j.ijforecast.2006.03.001). Giáo trình nền: Hyndman & Athanasopoulos, *Forecasting: Principles and Practice* (bản miễn phí trực tuyến); Enders, *Applied Econometric Time Series*; Hamilton, *Time Series Analysis*.

**Từ khóa:** chuỗi thời gian, time series, tính dừng, ADF, KPSS, ARIMA, VAR, đồng liên kết, VECM, ARDL, GARCH, Granger.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Vì sao nên chạy cả ADF và KPSS trên cùng một chuỗi thời gian thay vì chỉ chạy một kiểm định?</summary>
Vì hai kiểm định đặt giả thuyết không ngược nhau: ADF đặt `H₀` là không dừng, còn KPSS đặt `H₀` là dừng. Khi ADF bác bỏ và KPSS không bác bỏ thì khá chắc chuỗi dừng. Nếu mâu thuẫn, đó là dấu hiệu dừng quanh xu hướng, đứt gãy cấu trúc hoặc mẫu ngắn.
</details>

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-chuoi-khong-dung" %}

{% raw %}
### 2.5. Suy luận nhân quả

**Dùng khi nào:** Dùng khi cần xử lý nội sinh và ước lượng tác động nhân quả. Ví dụ: hoàn tiền có *làm tăng* giao dịch không, quy định mới có đổi hành vi không.
{: .notice--primary}

**Mô hình tiêu biểu**

Ví dụ, khách tự đăng ký hoàn tiền vốn đã giao dịch nhiều. So họ với khách không đăng ký sẽ thấy chênh lệch lớn, dù hoàn tiền có thể không có tác dụng gì. Đó là *sai lệch chọn* (selection bias).

Theo *khung kết quả tiềm năng* (potential outcomes, [Rubin, 1974](https://doi.org/10.1037/h0037350)), mỗi người `i` có `Yᵢ(1)` nếu nhận can thiệp và `Yᵢ(0)` nếu không. Ta chỉ thấy một kết quả; phần còn lại là *kịch bản phản thực* (counterfactual).

Nói bằng lời: chênh lệch nhìn thấy = tác động thật trên nhóm nhận (ATT) + phần hai nhóm vốn đã khác nhau (sai lệch chọn). Viết bằng ký hiệu, với `D=1` là nhận can thiệp và `E[·]` là trung bình:

`E[Y|D=1] − E[Y|D=0] = E[Y(1)−Y(0)|D=1] + (E[Y(0)|D=1] − E[Y(0)|D=0])`

*ATE* là tác động trung bình toàn tổng thể; *ATT* là tác động trên nhóm nhận can thiệp. *Nhận dạng* (identification) hỏi nhờ giả định nào ta tách được ATT khỏi sai lệch chọn. Câu hỏi này đứng trước ước lượng và cỡ mẫu. *Thử nghiệm ngẫu nhiên* (RCT) là chuẩn vàng vì triệt tiêu sai lệch chọn.

* **IV / 2SLS (biến công cụ):** Dùng biến `Z` tác động mạnh lên `D` nhưng chỉ ảnh hưởng `Y` thông qua `D`.
* **DiD (Difference-in-Differences, sai phân trong sai phân):** So mức thay đổi trước–sau của nhóm can thiệp với nhóm đối chứng. Khi các nhóm nhận can thiệp lệch thời điểm (*staggered adoption*), two-way FE có thể chệch hoặc sai dấu ([Goodman-Bacon, 2021](https://doi.org/10.1016/j.jeconom.2021.03.014)); nên thay bằng [Callaway & Sant'Anna (2021)](https://doi.org/10.1016/j.jeconom.2020.12.001).
* **RDD (Regression Discontinuity Design, hồi quy gián đoạn):** So các đối tượng sát hai bên ngưỡng cắt. *Sharp* khi `D` nhảy từ 0 lên 1; *fuzzy* khi xác suất nhận can thiệp nhảy vọt.
* **PSM (Propensity Score Matching, ghép điểm xu hướng):** Ghép mỗi đơn vị can thiệp với đơn vị đối chứng có xác suất nhận can thiệp gần nhất.
* **Synthetic Control (đối chứng tổng hợp):** Khi chỉ một đơn vị lớn bị can thiệp (một tỉnh, quốc gia), tạo "bản sao" bằng tổ hợp có trọng số các đơn vị khác.

Hình dưới minh họa ý tưởng của DiD, thiết kế hay dùng khi đánh giá khuyến mãi.

![Nhóm nhận hoàn tiền tăng vọt sau can thiệp, đường phản thực song song với nhóm đối chứng](/notes/assets/img/nhom-mo-hinh/did.svg)

*Hình 4. Nhóm nhận tăng từ 23 lên 30 (tăng 7), nhóm đối chứng tăng từ 17 lên 18 (tăng 1) giữa tháng 4 và tháng 5. Tác động ước lượng là 7 − 1 = 6. Đường nét đứt là giả định xu hướng song song, không quan sát được (số liệu minh họa).*
{: .text-center}

**Giả định cốt lõi**

Giả định chung của khung này là **SUTVA**: can thiệp không lan tỏa sang đơn vị khác và chỉ có một phiên bản can thiệp. Khách nhận hoàn tiền rủ bạn dùng ví là một ví dụ vi phạm. Nhiều giả định nhận dạng không thể kiểm định trực tiếp vì nói về thứ không quan sát được. Do đó cần 3 lớp bằng chứng: lập luận thể chế/lý thuyết, kiểm định gián tiếp và kiểm định *placebo* (giả dược)/độ vững.

* **IV / 2SLS:** Giả định gồm *liên quan* (relevance: `Z` mạnh với `D`) và *độc lập* (independence: `Z` như ngẫu nhiên). Ngoài ra còn *loại trừ* (exclusion: `Z` chỉ qua `D` mới chạm `Y`). Độc lập và loại trừ không kiểm định trực tiếp được. Nếu diễn giải kết quả là LATE, cần thêm *đơn điệu* (monotonicity: công cụ không đẩy ai đi ngược chiều). LATE là tác động trung bình trên nhóm chỉ đổi hành vi vì công cụ.
* **DiD:** *Xu hướng song song* (parallel trends: nếu không can thiệp, hai nhóm biến động giống nhau) và *không phản ứng trước* (no anticipation).
* **RDD:** Kết quả tiềm năng liên tục tại ngưỡng; không ai thao túng được chính xác biến chạy.
* **PSM:** Cần *độc lập có điều kiện*: không còn yếu tố ẩn sau khi kiểm soát `X`. Giả định này không kiểm định được. Ngoài ra còn cần *vùng chung* (common support). Với ATE, cần cả hai nhóm ở mọi mức `X`. Với ATT, chỉ cần mỗi đơn vị can thiệp có đối chứng.
* **Synthetic Control:** Bản sao khớp trước can thiệp phải phản ánh tốt phản thực sau đó. Ngoài ra, không có lan tỏa và không có phản ứng trước. Đơn vị can thiệp cũng cần nằm trong bao lồi (*convex hull*) của nhóm đối chứng. Nghĩa là có thể dựng lại nó bằng trung bình có trọng số của các đơn vị đối chứng, không phải ngoại suy.

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| `F` giai đoạn 1 / effective `F` (IV) | Độ mạnh biến công cụ (`F > 10` hoặc ngưỡng Stock-Yogo nếu phương sai không đổi) | Công cụ yếu gây chệch lớn. Khi có phương sai thay đổi hoặc dữ liệu cụm, dùng effective `F` của Montiel Olea & Pflueger (2013). |
| Sargan / Hansen (IV thừa công cụ) | Tính hợp lệ chung của bộ công cụ | Cần ít nhất một công cụ hợp lệ và tác động đồng nhất; khi tác động dị biệt, kiểm định có thể bác bỏ dù mọi công cụ đều hợp lệ. |
| Khoảng tin cậy Anderson-Rubin & placebo (IV) | Suy luận khi công cụ yếu; hồi quy `Y` theo `Z` trên mẫu `Z` không tác động `D` | Giữ suy luận tin cậy với công cụ yếu và kiểm chứng gián tiếp giả định loại trừ. |
| Event study (DiD) | Các hệ số trước can thiệp có gần 0 không | Kiểm chứng gián tiếp xu hướng song song. Kiểm định này thường yếu, và chỉ giữ thiết kế "qua" kiểm định còn gây chệch ([Roth, 2022](https://doi.org/10.1257/aeri.20210236)). |
| Placebo DiD & Rambachan-Roth (2023) | Dời ngày can thiệp giả, dùng `Y` không liên quan, phân tích độ nhạy | Xác nhận thiết kế không báo tác động giả và đánh giá kết luận chịu được mức lệch xu hướng bao nhiêu. |
| Mật độ McCrary (RDD) | Dữ liệu có dồn cục bất thường quanh ngưỡng không | Phát hiện hành vi thao túng biến chạy để lách vào hoặc né khỏi can thiệp. |
| Cân bằng biến nền & độ nhạy bandwidth (RDD) | Biến nền có nhảy tại ngưỡng không; đổi bandwidth, ngưỡng giả, bỏ điểm sát ngưỡng | Kiểm tra tính tương đồng quanh ngưỡng. Bandwidth là khoảng quanh ngưỡng được đưa vào so sánh. Dùng bandwidth tối ưu kèm hiệu chỉnh chệch vững (Calonico, Cattaneo & Titiunik, 2014). |
| Phân phối propensity score & chênh lệch chuẩn hóa (PSM) | Kiểm tra vùng chung và cân bằng biến nền (thường yêu cầu `< 0,1`) | Đảm bảo hai nhóm thực sự so sánh được sau khi ghép. |
| Rosenbaum bounds & so sánh IPW / doubly robust (PSM) | Độ nhạy với nhiễu ẩn; đối chiếu với IPW (gán trọng số nghịch với xác suất nhận can thiệp) và doubly robust (chỉ cần một trong hai mô hình kết quả hoặc xác suất đúng) | Ghép thuần bằng điểm xu hướng có thể làm tăng mất cân bằng ([King & Nielsen, 2019](https://doi.org/10.1017/pan.2019.11)). |
| RMSPE trước can thiệp & placebo không gian (Synthetic Control) | RMSPE là sai lệch trung bình giữa đơn vị thật và bản sao; `p-value` thực nghiệm khi gán giả cho từng đơn vị khác | Đánh giá chất lượng bản sao và thử bỏ từng đơn vị trọng số lớn để kiểm tra độ vững. |

**Lỗi thường gặp:** (1) Tin rằng *event study* đẹp đã chứng minh xu hướng song song: xu hướng sau can thiệp không bao giờ kiểm định được. (2) Dùng two-way FE mặc định cho DiD lệch thời điểm can thiệp. (3) Coi PSM xử lý được yếu tố ẩn, trong khi nó chỉ cân bằng các biến đã quan sát được.
{: .notice--warning}

**Đọc thêm:** [Rubin (1974)](https://doi.org/10.1037/h0037350); [Rosenbaum & Rubin (1983)](https://doi.org/10.1093/biomet/70.1.41); [Imbens & Angrist (1994)](https://doi.org/10.2307/2951620); [Stock & Yogo (2005)](https://doi.org/10.1017/cbo9780511614491.006); [McCrary (2008)](https://doi.org/10.1016/j.jeconom.2007.05.005); [Imbens & Lemieux (2008)](https://doi.org/10.1016/j.jeconom.2007.05.001); [Abadie, Diamond & Hainmueller (2010)](https://doi.org/10.1198/jasa.2009.ap08746); [Montiel Olea & Pflueger (2013)](https://doi.org/10.1080/00401706.2013.806694); [Calonico, Cattaneo & Titiunik (2014)](https://doi.org/10.3982/ecta11757); [King & Nielsen (2019)](https://doi.org/10.1017/pan.2019.11); [Callaway & Sant'Anna (2021)](https://doi.org/10.1016/j.jeconom.2020.12.001); [Goodman-Bacon (2021)](https://doi.org/10.1016/j.jeconom.2021.03.014); [Roth (2022)](https://doi.org/10.1257/aeri.20210236); [Rambachan & Roth (2023)](https://doi.org/10.1093/restud/rdad018). Giáo trình nền: Angrist & Pischke, *Mostly Harmless Econometrics*; Cunningham, *Causal Inference: The Mixtape* (bản miễn phí trực tuyến); Huntington-Klein, *The Effect* (bản miễn phí trực tuyến).

**Từ khóa:** suy luận nhân quả, causal inference, ATT, sai lệch chọn, SUTVA, IV/2SLS, DiD, RDD, PSM, Synthetic Control.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Vì sao kiểm định event study không có khác biệt trước can thiệp vẫn chưa đủ để chứng minh giả định xu hướng song song của DiD?</summary>
Xu hướng song song nói về diễn biến của nhóm can thiệp *sau* thời điểm can thiệp trong kịch bản phản thực không bao giờ quan sát được. Event study chỉ kiểm tra giai đoạn *trước* can thiệp nên chỉ là bằng chứng gián tiếp và thường có lực kiểm định yếu.
</details>

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-event-study-phang" %}

{% raw %}
### 2.6. Machine learning có giám sát

**Dùng khi nào:** Dùng khi cần dự báo `ŷ` chính xác từ dữ liệu dòng–cột (tabular) có nhiều biến, như khách sắp rời bỏ hay gian lận.
{: .notice--primary}

**Mô hình tiêu biểu**

Mục tiêu của *học máy có giám sát* (supervised learning) đổi từ `β̂` sang `ŷ`. Tiêu chuẩn duy nhất là dự báo tốt trên dữ liệu chưa từng thấy. Ví dụ khác là dự báo doanh số tuần tới cho từng cửa hàng.

Nhóm này không dùng `p-value` vì thường có hàng trăm biến và quan hệ phi tuyến. Không có công thức sai số chuẩn quen thuộc. Hơn nữa, mô hình khớp tốt trong mẫu vẫn có thể dự báo tệ ngoài mẫu.

* **Ridge, LASSO, Elastic Net:** Thêm *hình phạt* (regularization) vào OLS để thu nhỏ hệ số; LASSO ép hệ số thừa về `0`. *Siêu tham số* (hyperparameter) gồm cường độ phạt `λ` và tỉ lệ trộn. Trong scikit-learn, `λ` là tham số `alpha` (các chuyên đề KHDL viết là α), còn tỉ lệ trộn là `l1_ratio`. Mạnh: chống *quá khớp* (overfitting), giữ hệ số ổn định hơn khi có đa cộng tuyến, tự chọn biến (LASSO), chạy nhanh. Yếu: vẫn tuyến tính, khó bắt tương tác phức tạp. Cần chuẩn hóa biến, và thông số chuẩn hóa chỉ học trên phần `train` của từng fold.
* **Cây quyết định (decision tree):** Chia dữ liệu bằng chuỗi câu hỏi có/không. Siêu tham số gồm độ sâu cây và số mẫu tối thiểu ở lá. Mạnh: trực quan, tự bắt phi tuyến. Yếu: rất dễ quá khớp và kém ổn định.
* **Random Forest:** Trung bình hàng trăm cây học trên mẫu *bootstrap* (lấy mẫu có hoàn lại) và tập biến ngẫu nhiên. Siêu tham số gồm số cây và số biến xét mỗi nút. Mạnh: giảm mạnh phương sai, ít nhạy siêu tham số. Yếu: khó diễn giải, *ngoại suy* (extrapolation) kém.
* **Gradient Boosting (XGBoost, LightGBM):** Xây cây tuần tự theo gradient âm hàm mất mát (với MSE chính là phần dư). Siêu tham số gồm tốc độ học, số cây, độ sâu và hình phạt. Mạnh: thường rất chính xác trên dữ liệu dòng–cột. Yếu: nhiều siêu tham số, dễ quá khớp khi mẫu nhỏ.

**Xem thêm có mô phỏng (chuyên đề KHDL):** [Bias–variance và quá khớp](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/), [Xác thực chéo](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/xac-thuc-cheo/), [Rò rỉ dữ liệu và Pipeline](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/ro-ri-du-lieu-pipeline/), [OLS, Ridge, Lasso](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/ols-ridge-lasso/).

**Giả định cốt lõi**

* **Đánh đổi độ chệch – phương sai (bias-variance tradeoff):** Sai số bình phương kỳ vọng ngoài mẫu gồm bình phương độ chệch, phương sai và nhiễu bất khả kháng. Mô hình quá phức tạp sẽ học thuộc cả nhiễu.
* **Chia dữ liệu chuẩn:** Tập `train` để học tham số; `validation` để chọn mô hình và siêu tham số; `test` giữ kín, chỉ dùng một lần.
* **Không rò rỉ dữ liệu (data leakage):** Học thông số chuẩn hóa, điền khuyết, chọn biến trên phần `train`, rồi áp nguyên thông số đó cho `validation` và `test`. Khi xác thực chéo, bạn phải làm lại trong từng fold và nên gói bằng `Pipeline`. Lấy mẫu lại chỉ thực hiện trên phần `train`. Nếu rò rỉ từ `test`, kết quả chỉ đẹp giả tạo.
* **Tôn trọng cấu trúc dữ liệu:** Chuỗi thời gian không xáo trộn mà dùng cửa sổ mở rộng hoặc trượt. Dữ liệu nhóm (nhiều giao dịch cùng khách) phải chia theo nhóm (`GroupKFold`).

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| `k-fold cross-validation` (`k = 5` hoặc `10`) | Chia `train` thành `k` phần, xoay vòng kiểm tra rồi lấy trung bình | Đo khả năng tổng quát hóa ngoài mẫu. `k = 5` hay `10` là thói quen thực hành, không phải quy tắc bắt buộc. Kết hợp cửa sổ trượt cho chuỗi thời gian hoặc `GroupKFold` cho dữ liệu nhóm. |
| `MAE` (hồi quy) | Sai số tuyệt đối trung bình ngoài mẫu | Hợp khi mọi sai số nghiêm trọng như nhau và cần ít nhạy ngoại lai. |
| `RMSE` (hồi quy) | Căn trung bình bình phương sai số | Phạt nặng sai số lớn. Hợp bài toán rủi ro cao như quản lý tồn kho. |
| `Accuracy` (phân loại) | Tỉ lệ dự báo đúng tổng thể | Chỉ hợp khi các lớp cân bằng và chi phí hai loại sai lầm tương đương. |
| `Precision` (phân loại) | Độ chính xác trong nhóm bị gắn cờ | Quan trọng khi báo động giả tốn kém, ví dụ khóa nhầm tài khoản tốt. |
| `Recall` (phân loại) | Tỉ lệ bắt trúng trường hợp thật | Quan trọng khi bỏ sót tốn kém, ví dụ bỏ sót giao dịch gian lận. |
| `F1` (phân loại) | Chỉ số cân bằng `precision` và `recall` | Dùng khi cả báo động giả lẫn bỏ sót đều cần kiểm soát. |
| `ROC-AUC` / `PR-AUC` (phân loại) | Khả năng xếp hạng qua mọi ngưỡng | `ROC-AUC` dễ lạc quan giả tạo khi mất cân bằng nặng. Khi đó hãy xem `PR-AUC`. |
| `Log loss` (phân loại) | Chất lượng xác suất dự báo | Dùng khi cần đầu ra là xác suất đáng tin cậy. |
| `Feature importance` & `SHAP` | Đóng góp từng biến vào dự báo (`SHAP` có cả chiều) | Dựa trên giá trị Shapley để giải thích mô hình. **Không** được hiểu là tác động nhân quả. |

Với dữ liệu mất cân bằng (gian lận chỉ `1%`), đoán toàn bộ "không gian lận" vẫn đạt `accuracy` `99%` nhưng vô dụng. Hãy gán trọng số lớp hoặc lấy mẫu lại trên tập `train`. Sau đó cần *hiệu chuẩn* (calibration) hoặc dời ngưỡng nếu cần xác suất đúng.

**Lỗi thường gặp:** (1) Hiểu `SHAP` hay `feature importance` là tác động nhân quả. Nếu `X` tương quan yếu tố ẩn `U` gây ra `Y`, `SHAP` vẫn gán giá trị lớn cho `X` (nhắc lại Mullainathan & Spiess, Phần 1). (2) Rò rỉ dữ liệu do chuẩn hóa, điền khuyết, chọn biến trước khi chia mẫu, hoặc xáo trộn chuỗi thời gian. (3) Dùng `accuracy` trên dữ liệu mất cân bằng nặng.
{: .notice--warning}

**Đọc thêm:** [Lundberg & Lee (2017)](https://doi.org/10.48550/arxiv.1705.07874). Giáo trình nền: James, Witten, Hastie & Tibshirani, *An Introduction to Statistical Learning* (bản miễn phí trực tuyến); Hastie, Tibshirani & Friedman, *The Elements of Statistical Learning*.

**Từ khóa:** học máy có giám sát, supervised learning, Ridge, LASSO, Elastic Net, Random Forest, XGBoost, cross-validation, data leakage, SHAP.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Vì sao việc chuẩn hóa biến hoặc lấy mẫu lại trên toàn bộ dữ liệu trước khi chia train/test lại nguy hiểm?</summary>
Đó là *rò rỉ dữ liệu* (data leakage) vì thông tin từ tập `test` đã lọt vào quá trình huấn luyện. Kết quả đánh giá sẽ đẹp giả tạo và mô hình dễ thất bại khi triển khai thực tế.
</details>

### 2.7. Causal machine learning

**Dùng khi nào:** Dùng khi cần ước lượng tác động nhân quả với hàng trăm biến kiểm soát hoặc tìm nhóm khách phản ứng mạnh nhất.
{: .notice--primary}

**Mô hình tiêu biểu**

Nhóm này nối suy luận nhân quả (2.5) với học máy (2.6). Ví dụ: hoàn tiền tăng giao dịch bao nhiêu khi kiểm soát hàng trăm đặc điểm khách hàng? Không thể đưa thẳng ML vào vì chính quy hóa cố ý tạo chệch, làm `θ̂` chệch và khoảng tin cậy sai.

* **Double/Debiased ML (DML)** ([Chernozhukov et al., 2018](https://doi.org/10.1111/ectj.12097)): Mở rộng định lý Frisch-Waugh-Lovell trong OLS qua ba bước cho mô hình tuyến tính từng phần. Bước 1: dùng ML dự báo `Y` từ `X`, lấy phần dư `Ỹ`. Bước 2: dùng ML dự báo `D` từ `X`, lấy phần dư `D̃`. Bước 3: hồi quy `Ỹ` theo `D̃` để nhận `θ̂`. Khi `D` nhị phân và tác động dị biệt theo `X`, DML dùng hàm điểm `AIPW` để ước lượng `ATE`. Hàm này *doubly robust*: vẫn đúng nếu một trong hai mô hình phụ đúng.
* **Causal Forest** ([Wager & Athey, 2018](https://doi.org/10.1080/01621459.2017.1319839); [Athey, Tibshirani & Wager, 2019](https://doi.org/10.1214/18-aos1709)): Ước lượng *tác động nhân quả có điều kiện* (`CATE`), thay đổi theo từng đối tượng. Cây chia nhánh để tách nhóm có tác động khác nhau chứ không dự báo `Y`. Tính *trung thực* (honesty) dùng *lấy mẫu con không hoàn lại* (subsampling): một nửa chia nhánh, nửa kia ước lượng trong lá.

**Giả định cốt lõi**

* **Trực giao Neyman (Neyman orthogonality) và khớp chéo (cross-fitting):** Dùng phần dư hai vế giúp `θ̂` ít nhạy sai số nhỏ của mô hình ML phụ. Huấn luyện mô hình phụ trên một phần mẫu rồi tính phần dư ở phần khác giúp tránh chệch do quá khớp.
* **Không có nhiễu ẩn (unconfoundedness):** Sau khi kiểm soát `X`, biến can thiệp `D` như được phân bổ ngẫu nhiên.
* **Chồng lấn (overlap):** Mọi mức `X` đều có cả đối tượng nhận lẫn không nhận can thiệp.
* **Mẫu lớn và tốc độ hội tụ:** Mô hình ML phụ phải hội tụ đủ nhanh; riêng trực giao và khớp chéo chưa đủ. Cả hai phương pháp thường cần hàng nghìn quan sát; vài trăm quan sát sẽ rất nhiễu khi chia mẫu.

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| Kiểm tra không có nhiễu ẩn | Sau khi kiểm soát `X` còn yếu tố ẩn nào không | Không kiểm định trực tiếp được, giống PSM. Phải dựa vào thiết kế (RCT) hoặc lập luận rằng `X` đã đủ. |
| Phân phối `propensity score` | Điều kiện *overlap* giữa hai nhóm | Nhiều điểm sát `0` hoặc `1` báo hiệu vi phạm vùng chung, khiến so sánh mất tin cậy. |
| Hiệu chuẩn `best linear predictor` (Chernozhukov et al.) | `CATE` có thật hay chỉ là nhiễu | Hệ số phần chênh lệch khác `0` có ý nghĩa thì tác động dị biệt là thật; gần `1` là hiệu chuẩn tốt. Bản gốc (NBER 2018, Econometrica 2025) cho RCT; dữ liệu quan sát vẫn cần giả định không nhiễu ẩn. |

**Lỗi thường gặp:** (1) Tưởng học máy nhân quả giải quyết được nhiễu ẩn. Nó chỉ kiểm soát biến quan sát linh hoạt hơn; nếu nghi có yếu tố ẩn, vẫn cần RCT hoặc thiết kế mục 2.5 (IV, DiD, RDD). (2) Chạy DML hay Causal Forest trên vài trăm quan sát khiến ước lượng rất nhiễu. (3) Bỏ qua bước kiểm tra *overlap* trước khi diễn giải.
{: .notice--warning}

**Đọc thêm:** [Chernozhukov et al. (2018)](https://doi.org/10.1111/ectj.12097); [Wager & Athey (2018)](https://doi.org/10.1080/01621459.2017.1319839); [Athey, Tibshirani & Wager (2019)](https://doi.org/10.1214/18-aos1709); [Chernozhukov, Demirer, Duflo & Fernández-Val (NBER 2018, Econometrica 2025)](https://doi.org/10.3386/w24678).

**Từ khóa:** học máy nhân quả, causal ML, Double ML, DML, Causal Forest, CATE, Neyman orthogonality, cross-fitting, AIPW, unconfoundedness.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Double ML có thay thế được thiết kế IV, DiD hay RDD khi nghi ngờ tồn tại yếu tố nhiễu ẩn không?</summary>
Không. Double ML và Causal Forest ở dạng cơ bản chỉ kiểm soát các biến quan sát `X` linh hoạt hơn mà không khử được nhiễu ẩn. Khi nghi ngờ có yếu tố ẩn, bạn vẫn cần thí nghiệm ngẫu nhiên (RCT) hoặc các thiết kế nhân quả ở mục 2.5. Double ML có biến thể kết hợp với IV hay DiD, nhưng khi đó chính thiết kế IV hay DiD mới xử lý nhiễu ẩn.
</details>

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-mu-truoc-yeu-to-an" %}

{% raw %}
### 2.8. Học không giám sát và phân tích nhân tố

**Dùng khi nào:** Dùng khi không có biến mục tiêu `Y`, cần phân khúc hành vi khách hàng hoặc rút gọn hàng chục câu hỏi khảo sát.
{: .notice--primary}

**Mô hình tiêu biểu**

Vì không có `Y`, không có "đáp án đúng" để đo sai số dự báo. Thay vào đó, ta đánh giá bằng *cấu trúc nội tại* (trong cụm gần, giữa cụm xa), *độ ổn định* và *ý nghĩa kinh tế*. Một vài kiểm định phụ trợ như Bartlett vẫn có `p-value`.

* **K-means:** Chia dữ liệu thành `K` cụm để tổng bình phương khoảng cách đến tâm cụm nhỏ nhất.
* **Phân cụm thứ bậc (hierarchical clustering):** Không cần chọn `K` trước. Thuật toán gộp dần điểm gần nhau thành *biểu đồ cây* (dendrogram), rồi cắt ở độ cao phù hợp.
* **PCA và EFA:** Hai phương pháp giảm chiều nhưng khác bản chất và mục tiêu.

| Tiêu chí | PCA | EFA |
| :--- | :--- | :--- |
| Mục tiêu | Nén dữ liệu, giảm số biến | Tìm khái niệm tiềm ẩn đứng sau biến |
| Hướng quan hệ | Thành phần là tổ hợp biến quan sát | Biến quan sát là hệ quả của nhân tố ẩn |
| Phương sai phân tích | Toàn bộ phương sai | Chỉ phương sai chung, tách sai số đo |
| Dùng khi | Gộp nhiều biến tương quan thành ít chỉ số | Xây dựng, kiểm tra thang đo khảo sát |

**Giả định cốt lõi**

* **Hình dạng cụm (K-means):** Ngầm giả định cụm dạng hình cầu và kích thước tương đương. Thuật toán yếu khi cụm dài, cong hoặc lồng nhau.
* **Chuẩn hóa thang đo:** Bắt buộc chuẩn hóa khi các biến khác đơn vị. Nếu không, biến có đơn vị lớn (thu nhập tính bằng đồng) sẽ chi phối hoàn toàn khoảng cách.
* **Đủ tương quan chung (EFA):** Các biến quan sát cần tương quan đủ mạnh để tồn tại nhân tố tiềm ẩn phía sau.

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| `Elbow` | Điểm gãy của tổng bình phương khoảng cách nội cụm | Gợi ý số cụm `K` hợp lý trước khi thêm cụm mới không giảm sai số đáng kể. |
| `Silhouette` (Rousseeuw, 1987) | Mức gắn kết nội cụm so với cụm khác (`−1` đến `1`) | Giá trị càng gần `1`, các cụm càng tách bạch rõ ràng. |
| `Gap statistic` (Tibshirani et al., 2001) | So sánh cụm tìm được với dữ liệu ngẫu nhiên đều | Tránh chia cụm giả trên dữ liệu vốn không có cấu trúc. |
| Độ ổn định mẫu con | Chạy lại trên mẫu con có ra nhóm tương tự không | Đảm bảo cụm ổn định chứ không sinh ra do nhiễu ngẫu nhiên. |
| `KMO` (Kaiser, 1970) | Dữ liệu có đủ phù hợp để rút nhân tố không | Dưới `0,5` là không dùng được; `0,5`–`0,6` vẫn rất yếu; từ `0,8` trở lên là tốt. |
| `Bartlett's test of sphericity` (`H₀`: ma trận tương quan là ma trận đơn vị) | Các biến có tương quan với nhau không | Nên bác bỏ `H₀` trước khi chạy EFA; nếu không, chưa đủ bằng chứng là các biến có tương quan để rút nhân tố. Mẫu lớn gần như luôn bác bỏ, nên xem kèm `KMO`. |

**Lỗi thường gặp:** (1) Quên chuẩn hóa biến trước `K-means`, để biến đơn vị lớn như thu nhập tính bằng đồng chi phối khoảng cách. (2) Nhầm `PCA` với `EFA`, dùng `PCA` để kiểm định thang đo khảo sát. (3) Chọn số cụm theo cảm tính mà bỏ qua kiểm tra độ ổn định và ý nghĩa kinh tế.
{: .notice--warning}

**Đọc thêm:** [Kaiser (1970)](https://doi.org/10.1007/bf02291817); [Rousseeuw (1987)](https://doi.org/10.1016/0377-0427%2887%2990125-7); [Tibshirani, Walther & Hastie (2001)](https://doi.org/10.1111/1467-9868.00293). Giáo trình nền: James et al., *An Introduction to Statistical Learning* (chương về học không giám sát).

**Từ khóa:** học không giám sát, unsupervised learning, K-means, phân cụm thứ bậc, dendrogram, PCA, EFA, silhouette, gap statistic, KMO.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Vì sao nên dùng EFA thay vì PCA khi xây dựng và kiểm tra thang đo khảo sát?</summary>
Vì EFA giả định biến quan sát là hệ quả của nhân tố tiềm ẩn và chỉ phân tích phương sai chung (tách riêng sai số đo lường). Ngược lại, PCA phân tích toàn bộ phương sai chỉ nhằm nén dữ liệu thành ít chỉ số.
</details>

### 2.9. Mô hình phương trình cấu trúc (SEM)

**Dùng khi nào:** Dùng khi biến cần nghiên cứu không đo trực tiếp được, như niềm tin, sự hài lòng hay ý định dùng ví điện tử.
{: .notice--primary}

**Mô hình tiêu biểu**

Khái niệm ẩn được đo gián tiếp qua nhiều câu hỏi (*chỉ báo*, indicator). Ví dụ điển hình là TAM (mô hình chấp nhận công nghệ) hay UTAUT2 (bản mở rộng cho người tiêu dùng). Các khái niệm thường gồm hữu ích cảm nhận, dễ sử dụng và ảnh hưởng xã hội.

Nếu lấy trung bình câu hỏi rồi chạy OLS, sai số đo gây *chệch suy giảm* (attenuation bias, thường kéo hệ số về `0`). CB-SEM hiệu chỉnh sai số đo, còn PLS-SEM thường không hiệu chỉnh hết. Bản PLSc (consistent PLS) mới sửa điểm này cho thang đo *dạng kết quả* (reflective).

* **CB-SEM (dựa trên hiệp phương sai):** Ước lượng sao cho ma trận hiệp phương sai mô hình khớp dữ liệu. Dùng khi *kiểm định* lý thuyết đã có, mẫu lớn, dữ liệu gần chuẩn.
* **PLS-SEM (dựa trên phương sai):** Tối đa hóa phần giải thích của biến nội sinh. Dùng khi *khám phá* hoặc dự báo, mô hình phức tạp, hay có thang đo *dạng nguyên nhân* (formative). Mẫu nhỏ không phải lý do đủ để chọn PLS-SEM.

**Giả định cốt lõi**

* **Đánh giá hai bước bắt buộc:** Phải qua bước 1 (*mô hình đo lường*: câu hỏi đo đúng khái niệm không) thì bước 2 (*mô hình cấu trúc*) mới có nghĩa.
* **Phân biệt loại thang đo:** Bảng ngưỡng chính áp dụng cho thang đo *dạng kết quả* (reflective). Thang đo *dạng nguyên nhân* (formative) không dùng alpha, `CR`, `AVE` hay `HTMT`.
* **Điều kiện CB-SEM và giới hạn nhân quả:** CB-SEM cần mẫu lớn, dữ liệu gần chuẩn. SEM trên khảo sát cắt ngang không tự chứng minh nhân quả (mục 2.5).

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| `Outer loading` (Bước 1, reflective) | Từng câu hỏi có đo đúng khái niệm không (`≥ 0,708`) | Sàng lọc chỉ báo yếu để bảo đảm chất lượng đo lường (Hair et al., 2019). |
| `Cronbach's alpha`, `CR` (Bước 1) | *Độ tin cậy nhất quán nội tại* (`0,70` đến `0,95`) | Kiểm tra độ đồng nhất câu hỏi; trên `0,95` là dấu hiệu câu hỏi trùng lặp. |
| `AVE` (Bước 1) | *Giá trị hội tụ*: phương sai câu hỏi được giải thích (`≥ 0,50`) | Xác nhận khái niệm gom đủ thông tin từ các chỉ báo. |
| `Fornell-Larcker` (Bước 1) | *Giá trị phân biệt* truyền thống (căn `AVE` > tương quan khác) | Đảm bảo các khái niệm đo những nội dung tách biệt (Fornell & Larcker, 1981). |
| `HTMT` (Bước 1) | Giá trị phân biệt hiện đại (`< 0,85`, gần nhau `< 0,90`) | Nhạy hơn Fornell-Larcker trong việc phát hiện trùng lắp (Henseler et al., 2015). |
| `VIF` cấu trúc (Bước 2) | Đa cộng tuyến giữa các khái niệm (`< 3` lý tưởng, `< 5` chấp nhận) | Tránh méo mó hệ số đường dẫn và sai số chuẩn. |
| Hệ số đường dẫn + `bootstrap` (Bước 2) | Độ lớn, dấu và ý nghĩa (CI `95%` không chứa `0`) | Kiểm định giả thuyết tác động giữa các khái niệm. |
| `R²` và `f²` (Bước 2) | Giải thích trong mẫu (`0,25 / 0,50 / 0,75`) và đóng góp riêng (`0,02 / 0,15 / 0,35`) | Đánh giá mức yếu / vừa / mạnh tùy lĩnh vực (`f²` theo Cohen). |
| `Q²` và `PLSpredict` (Bước 2) | Năng lực dự báo (`Q² > 0`; `0 / 0,25 / 0,50`) | `Q²` (blindfolding) pha trong và ngoài mẫu. Dùng `PLSpredict` để đo dự báo ngoài mẫu thật (Shmueli et al., 2019). |
| Đánh giá thang đo *formative* | *Redundancy analysis*, `VIF` chỉ báo, ý nghĩa trọng số ngoài | Bắt buộc dùng riêng vì thang đo nguyên nhân không hợp alpha, `CR`, `AVE`, `HTMT`. |
| Chỉ số phù hợp `CB-SEM` (`CFA` trước) | `Chi-square` (`H₀`: khớp hoàn hảo); `CFI`, `TLI ≥ 0,95`; `RMSEA ≤ 0,06`; `SRMR ≤ 0,08` | `Chi-square` dễ bác bỏ khi mẫu lớn nên xem kèm ngưỡng Hu & Bentler (1999); thực tế hay nhận `CFI ≥ 0,90`, `RMSEA ≤ 0,08`. |
| *Sai lệch phương pháp chung* (common method bias) | `Full collinearity VIF ≤ 3,3` (Kock, 2015); kiểm định một nhân tố Harman | Cùng một người trả lời cùng bảng hỏi dễ thổi phồng tương quan. Tốt nhất tách thời điểm/nguồn (Podsakoff et al., 2003); Harman nhiều hạn chế. |

**Lỗi thường gặp:** (1) Kết luận SEM trên khảo sát cắt ngang chứng minh nhân quả, dù nó không loại trừ nhiễu ẩn. (2) Áp dụng alpha, `CR`, `AVE`, `HTMT` cho thang đo *formative*. (3) Chỉ dựa vào kiểm định Harman cho sai lệch phương pháp chung, hoặc bỏ qua dấu hiệu câu hỏi trùng lặp khi alpha vượt `0,95`.
{: .notice--warning}

**Đọc thêm:** [Fornell & Larcker (1981)](https://doi.org/10.1177/002224378101800104); [Hu & Bentler (1999)](https://doi.org/10.1080/10705519909540118); [Podsakoff et al. (2003)](https://doi.org/10.1037/0021-9010.88.5.879); [Henseler, Ringle & Sarstedt (2015)](https://doi.org/10.1007/s11747-014-0403-8); [Kock (2015)](https://doi.org/10.4018/ijec.2015100101); [Hair et al. (2019)](https://doi.org/10.1108/ebr-11-2018-0203); [Shmueli et al. (2019)](https://doi.org/10.1108/ejm-02-2019-0189). Giáo trình nền: Hair et al., *A Primer on Partial Least Squares Structural Equation Modeling (PLS-SEM)*; Kline, *Principles and Practice of Structural Equation Modeling*.

**Từ khóa:** phương trình cấu trúc, SEM, PLS-SEM, CB-SEM, CFA, AVE, HTMT, PLSpredict, formative, common method bias.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Khi đánh giá dự báo ngoài mẫu thật trong PLS-SEM, nên dùng chỉ số Q² từ blindfolding hay PLSpredict? Vì sao?</summary>
Nên dùng `PLSpredict` (Shmueli et al., 2019). Chỉ số `Q²` từ blindfolding pha trộn cả thông tin trong mẫu lẫn ngoài mẫu nên không phản ánh thuần túy năng lực dự báo ngoài mẫu thật.
</details>

{% endraw %}

{% include memo.html id="ktl-ban-do-mo-hinh-got-cau-hoi-ave" %}

{% raw %}
### 2.10. Deep learning

**Dùng khi nào:** Dùng khi dự báo trên dữ liệu rất lớn hoặc *phi cấu trúc* (unstructured) như văn bản, ảnh vệ tinh và chuỗi tần suất cao.
{: .notice--primary}

**Mô hình tiêu biểu**

*Học sâu* (deep learning) không phải mục tiêu nghiên cứu riêng mà là công cụ dự báo thuộc nhóm 2.4 và 2.6. Tiêu chuẩn đánh giá vẫn là sai số ngoài mẫu.

* **Văn bản** (tin tức, báo cáo, đánh giá khách hàng): `BERT`, hoặc `PhoBERT` cho tiếng Việt.
* **Hình ảnh** (ảnh vệ tinh, ảnh ánh sáng ban đêm): `CNN`.
* **Chuỗi rất dài, tần suất cao, nhiều chuỗi cùng lúc:** `LSTM`, `Transformer`.

**Giả định cốt lõi**

* **Quy mô và dạng dữ liệu:** Chỉ đáng dùng khi dữ liệu đủ lớn hoặc phi cấu trúc. Mạng nơ-ron tự huấn luyện không phù hợp với bảng dòng–cột nhỏ–vừa hay chuỗi vĩ mô ngắn (vài chục đến vài trăm quan sát).
* **Không dùng cho giải thích cơ chế:** Học sâu tối ưu dự báo, không phục vụ suy luận cơ chế kinh tế.
* **Phức tạp hơn chưa chắc tốt hơn:** Cuộc thi M4 (100.000 chuỗi đơn biến, không biến ngoại sinh) cho thấy ML thuần thua thống kê. Mô hình thắng là lai làm mượt hàm mũ với mạng nơ-ron. Ngược lại, ở cuộc thi M5 (chuỗi bán lẻ phân cấp có biến ngoại sinh), `LightGBM` dẫn đầu.
* **Ngoại lệ mới trên bảng dòng–cột nhỏ:** TabPFN là một *mô hình nền tảng* (foundation model), tức đã huấn luyện sẵn. Nhóm tác giả báo cáo nó thắng cây tăng cường trên bảng tới 10.000 dòng ([Hollmann et al., 2025](https://doi.org/10.1038/s41586-024-08328-6)). Vì vậy, lời khuyên "ưu tiên `XGBoost`" chủ yếu đúng khi so với mạng nơ-ron tự huấn luyện từ đầu.

| Kiểm định | Kiểm tra điều gì | Vì sao cần |
| :--- | :--- | :--- |
| So với *dự báo ngây thơ* (kỳ sau bằng kỳ trước) | Mô hình có thắng mốc đơn giản nhất không | Nhiều chuỗi kinh tế gần *bước ngẫu nhiên* (random walk); không thắng mốc này là vô dụng. |
| So với `ARIMA`, `ETS` | Chuẩn mực mạnh cho chuỗi đơn biến có mùa vụ | Đảm bảo độ phức tạp của học sâu đem lại lợi ích thực chất. |
| So với `XGBoost`, `LightGBM` | Chuẩn mực mạnh cho dữ liệu dòng–cột | Hai mô hình này thường nhanh và chính xác hơn mạng nơ-ron tự huấn luyện từ đầu. Nên so thêm với mô hình nền tảng như TabPFN khi bảng nhỏ. |
| Kiểm định `Diebold-Mariano` (mục 2.4) | Chênh lệch sai số chuỗi thời gian có ý nghĩa không | Phân biệt học sâu thắng thật hay chỉ do ngẫu nhiên. |
| Chỉ số trên tập `test` (`RMSE`, `F1`, `AUC`) | Hiệu năng ngoài mẫu cho văn bản, ảnh hay chuỗi | So sánh công bằng với *mô hình nền* (baseline) trên dữ liệu chưa từng thấy. |

**Lỗi thường gặp:** (1) Tin rằng mạng nơ-ron tự huấn luyện luôn thắng `XGBoost` hay thống kê trên bảng dòng–cột nhỏ và chuỗi vĩ mô ngắn. (2) Bỏ qua bước so sánh với *mô hình nền*, tốn công xây mô hình thua cả dự báo ngây thơ. (3) Dùng mạng nơ-ron khi mục tiêu là giải thích cơ chế kinh tế.
{: .notice--warning}

**Đọc thêm:** [Makridakis, Spiliotis & Assimakopoulos (2018)](https://doi.org/10.1016/j.ijforecast.2018.06.001); [Makridakis, Spiliotis & Assimakopoulos (2022)](https://doi.org/10.1016/j.ijforecast.2021.11.013); [Hollmann et al. (2025)](https://doi.org/10.1038/s41586-024-08328-6). Giáo trình nền: Goodfellow, Bengio & Courville, *Deep Learning* (bản miễn phí trực tuyến).

**Từ khóa:** học sâu, deep learning, BERT, PhoBERT, CNN, LSTM, Transformer, baseline, M4 competition, Diebold-Mariano.

<details markdown="1"><summary>Câu hỏi tự kiểm tra: Khi so sánh mô hình học sâu dự báo chuỗi thời gian với ARIMA, bước nào giúp xác định cải thiện là thật hay do ngẫu nhiên?</summary>
Hãy chạy kiểm định `Diebold-Mariano` (mục 2.4) trên sai số dự báo ngoài mẫu. Ngoài ra, mô hình học sâu bắt buộc phải thắng các mô hình nền như dự báo ngây thơ và `ARIMA`/`ETS`.
</details>

## Phần 3. Bảng tra cứu tổng hợp

Khi có dữ liệu trong tay, hãy đi qua bốn câu hỏi ở Phần 1 để chọn nhánh. Bảng này chỉ là điểm khởi đầu, không phải luật cứng. Một đề tài thực tế thường nối nhiều nhánh, như phân cụm khách hàng (2.8) rồi đo tác động khuyến mãi từng cụm (2.5).

![Cây quyết định chọn nhóm mô hình](/notes/assets/img/cay-chon-mo-hinh.svg)

*Cây quyết định: đi từ trên xuống, trả lời lần lượt từng câu hỏi để tới nhóm mô hình phù hợp. Số ở cuối mỗi ô là mục tương ứng trong Phần 2; bảng bên dưới cho biết cần báo cáo kiểm định nào.*

| Dạng dữ liệu, kiểu biến `Y` và câu hỏi | Nhóm | Mô hình tiêu biểu | Kiểm định và chỉ số cốt lõi cần báo cáo |
| :--- | :--- | :--- | :--- |
| Dữ liệu chéo, `Y` liên tục, giải thích quan hệ | 2.1 | OLS, WLS | RESET, Breusch-Pagan hoặc White, Breusch-Godfrey (nếu có thứ tự thời gian), VIF |
| `Y` nhị phân, nhiều lựa chọn, thứ bậc | 2.2 | Logit, Probit, Multinomial, Ordered | LR test, Hosmer-Lemeshow, AUC, Hausman-McFadden (IIA), Brant |
| `Y` đếm (`0, 1, 2...`) | 2.2 | Poisson, Negative Binomial | Kiểm định *quá phân tán* (overdispersion) |
| Thời gian đến sự kiện | 2.2 | Kaplan-Meier, Cox | Log-rank, Schoenfeld residuals |
| Dữ liệu bảng (nhiều đối tượng qua nhiều kỳ) | 2.3 | FE, RE, System GMM | `F` test, Breusch-Pagan LM, Hausman; Wooldridge, modified Wald, Pesaran CD; AR(1), AR(2), Hansen, số biến công cụ |
| Chuỗi thời gian (một hoặc vài biến) | 2.4 | ARIMA, VAR, VECM, ARDL, GARCH | ADF và KPSS, Ljung-Box, điều kiện ổn định VAR, Johansen hoặc bounds test, ARCH-LM, Diebold-Mariano |
| Đánh giá tác động chính sách, khuyến mãi | 2.5 | IV, DiD, RDD, PSM, Synthetic Control | `F` giai đoạn 1, Sargan/Hansen; event study; McCrary; common support và cân bằng biến nền; placebo |
| Dự báo trên *dữ liệu dòng–cột lớn* (tabular) | 2.6 | LASSO, Random Forest, XGBoost | Cross-validation; RMSE hoặc AUC ngoài mẫu; so với *mô hình nền* (baseline) |
| Tác động nhân quả với nhiều biến kiểm soát, tác động dị biệt | 2.7 | Double ML, Causal Forest | Overlap; kiểm định hiệu chuẩn |
| Không có `Y`, cần phân khúc hoặc giảm chiều | 2.8 | K-means, phân cụm thứ bậc, PCA, EFA | Silhouette, gap statistic; KMO, Bartlett |
| Khảo sát thang đo Likert, khái niệm tiềm ẩn | 2.9 | PLS-SEM, CB-SEM | Outer loading, alpha, CR, AVE, HTMT; VIF, bootstrap, `R²`, `f²`, `Q²` hoặc PLSpredict; CB-SEM thêm CFI, RMSEA, SRMR |
| Văn bản, ảnh, chuỗi rất dài | 2.10 | BERT, CNN, LSTM | Đánh giá ngoài mẫu (RMSE, F1, AUC); so với mô hình nền; Diebold-Mariano cho chuỗi thời gian |

## Phần 4. Những ngộ nhận thường gặp

Hầu hết ngộ nhận đều xuất phát từ một lỗi gốc: dùng công cụ của mục tiêu này để trả lời mục tiêu khác.

| Ngộ nhận → Thực tế | Xem mục |
| :--- | :--- |
| "`p < 0,05` nên `X` gây ra `Y`" → Ý nghĩa thống kê không loại trừ nội sinh. Nhân quả cần một thiết kế nhận dạng. | 2.1, 2.5 |
| "`R²` cao là mô hình tốt" → Giải thích cần `β̂` không chệch; dự báo cần sai số ngoài mẫu thấp. `R²` trong mẫu không đo cả hai. | 1.1, 2.6 |
| "Feature importance hay SHAP cho biết tác động" → Chúng chỉ mô hình đang dựa vào biến nào, không đo `Y` đổi bao nhiêu khi `X` đổi. | 2.6, 2.7 |
| "Không bác bỏ `H₀` nghĩa là giả định đúng" → Chỉ là chưa đủ bằng chứng bác bỏ. Mẫu nhỏ thường khó phát hiện vi phạm. | 1.3 |
| "Granger causality là nhân quả" → Chỉ có nghĩa quá khứ của `X` giúp dự báo `Y` tốt hơn. | 2.4 |
| "Hausman chọn RE thì cứ dùng RE" → Hausman gốc sai khi có phương sai thay đổi hay tự tương quan; cần bản vững hoặc Mundlak. | 2.3 |
| "Hansen `p = 0,99` là GMM rất tốt" → Giá trị `p` gần `1` thường là dấu hiệu quá nhiều biến công cụ. | 2.3 |
| "Event study không lệch trước nên xu hướng song song đã chứng minh" → Xu hướng sau can thiệp không kiểm định trực tiếp được; kiểm tra trước chỉ mang tính gián tiếp. | 2.5 |
| "Nhiều số `0` là phải chạy Tobit hay zero-inflated" → Cần xem cơ chế sinh số `0`; Negative Binomial hoặc mô hình hai phần thường hợp hơn. | 2.2 |
| "SEM chứng minh nhân quả" → SEM trên dữ liệu cắt ngang chỉ kiểm tra mức khớp lý thuyết, không tự loại trừ nhiễu ẩn. | 2.9 |
| "Deep learning lúc nào cũng mạnh hơn" → Trên dữ liệu dòng–cột (tabular) và chuỗi ngắn, thống kê và XGBoost thường thắng mạng nơ-ron tự huấn luyện. Mô hình huấn luyện sẵn như TabPFN là ngoại lệ đáng thử. | 2.10 |

## Phần 5. Lộ trình đọc và tự kiểm tra

### Lộ trình đọc theo thứ tự

1. **Nền tư duy:** [Shmueli (2010)](https://doi.org/10.1214/10-sts330), [Breiman (2001)](https://doi.org/10.1214/ss/1009213726), [Mullainathan & Spiess (2017)](https://doi.org/10.1257/jep.31.2.87). Ba bài ngắn, nên đọc đầu tiên.
2. **Kinh tế lượng căn bản:** Wooldridge, *Introductory Econometrics: A Modern Approach* (OLS, chuỗi thời gian cơ bản, dữ liệu bảng nhập môn, IV).
3. **Suy luận nhân quả:** Cunningham, *Causal Inference: The Mixtape*, rồi Angrist & Pischke, *Mostly Harmless Econometrics*.
4. **Dự báo chuỗi thời gian:** Hyndman & Athanasopoulos, *Forecasting: Principles and Practice* (bản miễn phí trực tuyến).
5. **Học máy:** James, Witten, Hastie & Tibshirani, *An Introduction to Statistical Learning*, rồi [Athey & Imbens (2019)](https://doi.org/10.1146/annurev-economics-080217-053433) để nối ML với kinh tế học.
6. **Chuyên sâu theo đề tài:** Các bài báo gốc dẫn trong Phần 2 và danh mục cuối bài.

**Mẹo tìm bài mẫu:** Ghép tên mô hình với bối cảnh trên Google Scholar, ví dụ "difference-in-differences mobile payment", "panel data digital payment adoption", "PLS-SEM UTAUT2 e-wallet" hoặc "nowcasting retail sales card transactions". Đọc mục phương pháp xem họ báo cáo kiểm định nào, rồi đối chiếu Phần 3.
{: .notice--info}

### Câu hỏi tự kiểm tra tổng hợp

Mở từng câu khi bạn có thể tự giải thích bằng lời của mình:

<details markdown="1"><summary>1. Hệ số `β̂` và giá trị `ŷ` khác nhau thế nào? Vì sao mô hình dự báo tốt chưa chắc cho `β̂` đáng tin?</summary>
`β̂` phục vụ giải thích quan hệ, cần ước lượng không chệch hoặc vững. `ŷ` phục vụ dự báo, chấp nhận một chút chệch để giảm phương sai và sai số ngoài mẫu. Khi các biến tương quan, nhiều tổ hợp hệ số khác nhau vẫn dự báo tương tự.
</details>

<details markdown="1"><summary>2. Vì sao mỗi nhóm mô hình lại có một bộ kiểm định riêng?</summary>
Mỗi mô hình là một tập giả định. Bộ kiểm định là phần giả định kiểm tra được, viết thành giả thuyết thống kê. Phần không kiểm tra trực tiếp được, như ngoại sinh, phải dựa vào thiết kế nghiên cứu.
</details>

<details markdown="1"><summary>3. Có ba loại kiểm định nào? Cách đọc `p-value` trong kiểm định chẩn đoán ra sao?</summary>
Gồm kiểm định giả thuyết về tham số (`t`, `F`, Wald/LR/LM), kiểm định chẩn đoán giả định (Breusch-Pagan, ADF, Hansen...) và kiểm định lựa chọn mô hình (Hausman, Vuong). Trong chẩn đoán, `H₀` thường là giả định đúng nên `p < 0,05` báo hiệu vi phạm. Còn `p ≥ 0,05` chỉ là chưa đủ bằng chứng bác bỏ (ADF và Phillips-Perron đặt ngược `H₀` là không dừng).
</details>

<details markdown="1"><summary>4. Giả định nào của OLS khi vi phạm làm hỏng `β̂`, giả định nào chỉ làm hỏng sai số chuẩn?</summary>
Sai dạng hàm và nội sinh (`E(u|X) ≠ 0`) làm `β̂` chệch và không vững. Phương sai sai số thay đổi và tự tương quan (khi không có biến trễ của `Y`) chủ yếu làm hỏng sai số chuẩn. Riêng tự tương quan kèm biến trễ `Y` sẽ làm `β̂` chệch.
</details>

<details markdown="1"><summary>5. Vì sao `Y` nhị phân, đếm và sống sót cần MLE? Diễn giải hệ số của chúng thế nào?</summary>
OLS có thể dự báo xác suất ngoài `[0, 1]`, số đếm âm hoặc bỏ sót dữ liệu bị *kiểm duyệt* (censoring). MLE gắn đúng phân phối cho `Y` (riêng Cox dùng hợp lý riêng phần). Đọc kết quả qua tỷ số cược `e^β` hoặc hiệu ứng biên (Logit), `IRR = e^β` (Poisson/NB) và `HR = e^β` (Cox).
</details>

<details markdown="1"><summary>6. Nêu logic chọn mô hình của `F` test, Breusch-Pagan LM và Hausman trong dữ liệu bảng.</summary>
`F` test so Pooled và FE (mọi `αᵢ` bằng nhau không). Breusch-Pagan LM so Pooled và RE (phương sai `αᵢ` bằng `0` không). Hausman so FE và RE (`αᵢ` có tương quan `X` không); nếu lệch nhau nhiều nghĩa là RE chệch nên chọn FE.
</details>

<details markdown="1"><summary>7. Nickell bias là gì và cần báo cáo bốn điều gì sau khi chạy GMM?</summary>
Khi thêm biến trễ `Yᵢ,ₜ₋₁` vào FE, phép trừ trung bình tạo tương quan giữa biến trễ và sai số (bậc `1/T`), gọi là *Nickell bias*. Sau GMM cần báo cáo AR(1) (kỳ vọng bác bỏ) và AR(2) (kỳ vọng không bác bỏ). Báo cáo thêm Hansen (ưu tiên hơn Sargan, kỳ vọng không bác bỏ) và số biến công cụ (giữ nhỏ hơn `N`, dùng `collapse`).
</details>

<details markdown="1"><summary>8. Hồi quy giả mạo là gì? Vì sao nên chạy cả ADF lẫn KPSS?</summary>
*Hồi quy giả mạo* (spurious regression) xảy ra khi hồi quy hai chuỗi không dừng và không đồng liên kết, kể cả khi chúng độc lập với nhau. Kết quả là `R²` cao và `p-value` nhỏ giả tạo. Nên chạy cả ADF (`H₀`: không dừng) và KPSS (`H₀`: dừng) để kiểm chứng chéo; nếu mâu thuẫn có thể do dừng quanh xu hướng, đứt gãy hoặc mẫu ngắn.
</details>

<details markdown="1"><summary>9. Phân biệt đồng liên kết với tương quan, và Granger causality với nhân quả.</summary>
Đồng liên kết là tổ hợp tuyến tính của các chuỗi `I(1)` lại dừng, phản ánh cân bằng dài hạn chứ không chỉ biến động cùng chiều tạm thời. Granger causality chỉ nói quá khứ của `X` giúp dự báo `Y`, không chứng minh tác động nhân quả thực sự.
</details>

<details markdown="1"><summary>10. Viết phân rã "chênh lệch quan sát = ATT + sai lệch chọn" và giải thích vai trò của RCT.</summary>
`E[Y|D=1] − E[Y|D=0] = E[Y(1)−Y(0)|D=1] + (E[Y(0)|D=1] − E[Y(0)|D=0])`. Thử nghiệm ngẫu nhiên (RCT) làm `D` độc lập với các kết quả tiềm năng, nhờ đó triệt tiêu sai lệch chọn.
</details>

<details markdown="1"><summary>11. Với IV, DiD, RDD và PSM: đâu là giả định nhận dạng chính, phần nào kiểm tra được, phần nào không?</summary>
IV: kiểm tra độ mạnh `Z` qua `F` giai đoạn 1; độc lập và loại trừ không kiểm định trực tiếp được. DiD: kiểm tra xu hướng trước bằng event study; xu hướng song song sau can thiệp không kiểm định được. RDD: kiểm tra mật độ McCrary và cân bằng biến nền. PSM: kiểm tra *vùng chung* (common support) và cân bằng biến nền; độc lập có điều kiện không kiểm định được.
</details>

<details markdown="1"><summary>12. Vì sao học máy dùng đánh giá ngoài mẫu thay cho `p-value`, và làm sao tránh rò rỉ dữ liệu?</summary>
Mô hình ML có nhiều biến, quan hệ phi tuyến và không có công thức sai số chuẩn cổ điển; khớp tốt trong mẫu dễ gây quá khớp. Để tránh *rò rỉ dữ liệu* (data leakage), hãy chia dữ liệu trước. Các bước chuẩn hóa, điền khuyết, chọn biến chỉ học thông số trên phần `train`, rồi áp nguyên thông số đó cho phần còn lại. Khi xác thực chéo, làm lại việc này trong từng fold bằng `Pipeline`.
</details>

<details markdown="1"><summary>13. Vì sao SHAP không phải tác động nhân quả? Double ML sửa điểm yếu gì của ML thường?</summary>
SHAP chỉ tách đóng góp của từng biến vào dự báo của mô hình, kể cả khi biến đó chỉ đi cùng một yếu tố ẩn. Double ML dùng *trực giao Neyman* (lấy phần dư cả `Y` và `D`) cùng *khớp chéo* (cross-fitting) để khử chệch do hình phạt của ML. Nhờ đó suy luận vẫn hợp lệ cho tham số nhân quả, miễn là không có nhiễu ẩn.
</details>

<details markdown="1"><summary>14. Phân biệt PCA với EFA, và CB-SEM với PLS-SEM.</summary>
PCA nén toàn bộ phương sai thành ít chỉ số; EFA chỉ phân tích phương sai chung để tìm khái niệm ẩn sau bảng hỏi. CB-SEM (hiệp phương sai) hợp kiểm định lý thuyết với mẫu lớn gần chuẩn. PLS-SEM (phương sai) hợp khám phá, dự báo, mô hình phức tạp hoặc thang đo *formative*. CB-SEM hiệu chỉnh sai số đo; PLS-SEM thường cần bản PLSc để làm việc này.
</details>

<details markdown="1"><summary>15. Khi gặp một bài toán mới, làm sao dùng Phần 3 để định vị mô hình và kiểm định?</summary>
Đi qua bốn câu hỏi Phần 1: mục tiêu (`β̂`, `ŷ` hay cấu trúc), có nhãn `Y` không, cấu trúc dữ liệu (chéo, bảng, thời gian, phi cấu trúc) và kiểu biến `Y`. Sau đó tra đúng dòng tương ứng ở bảng Phần 3 để lấy mô hình tiêu biểu và bộ kiểm định cốt lõi cần báo cáo.
</details>

## Tóm lại

**1. Câu hỏi quyết định mô hình:** Xác định cần `β̂` (giải thích), `ŷ` (dự báo) hay cấu trúc trước khi chọn thuật toán.  
**2. Mô hình là tập giả định:** Kiểm định cho biết một phần giả định có đứng vững trên dữ liệu thật không. Giả định ngoại sinh thường phải bảo vệ bằng thiết kế và lập luận.  
**3. Nội sinh nguy hiểm nhất:** Vi phạm này làm sai chính `β̂`; đổi sai số chuẩn hay thêm dữ liệu đều khó cứu được.  
**4. Đánh giá đúng mục tiêu:** Giải thích dựa vào nhận dạng và độ vững; dự báo dựa vào sai số ngoài mẫu và so mô hình nền.  
**5. Ngưỡng số chỉ là quy ước:** Các mốc như `p < 0,05`, `F > 10` hay `HTMT < 0,85` là quy ước thực hành, nên ghi rõ nguồn khi viết luận văn.  
**6. Bẫy cần tránh:** Đừng đọc `p < 0,05` hay SHAP thành nhân quả, và đừng coi `p ≥ 0,05` là giả định đúng. Đừng xử lý dữ liệu trước khi chia tập, hay chọn mô hình phức tạp khi chưa so với mô hình nền.
{: .notice--success}

## Tài liệu tham khảo

Mọi bài báo dưới đây đều đã được đối chiếu trên OpenAlex (tác giả, năm, tên bài) và dẫn trực tiếp bằng DOI. Các ngưỡng như `VIF > 10`, `F > 10` hay `HTMT < 0,85` là quy ước thực hành, không phải luật cứng.
{: .notice--info}

### Bài báo gốc (theo thứ tự bảng chữ cái)

* [Abadie, Diamond & Hainmueller (2010)](https://doi.org/10.1198/jasa.2009.ap08746) — mục 2.5
* [Arellano & Bond (1991)](https://doi.org/10.2307/2297968) — mục 2.3
* [Athey & Imbens (2019), *Machine Learning Methods That Economists Should Know About*](https://doi.org/10.1146/annurev-economics-080217-053433) — Phần 1, 5
* [Athey, Tibshirani & Wager (2019)](https://doi.org/10.1214/18-aos1709) — mục 2.7
* [Blundell & Bond (1998)](https://doi.org/10.1016/s0304-4076%2898%2900009-8) — mục 2.3
* [Bollerslev (1986)](https://doi.org/10.1016/0304-4076%2886%2990063-1) — mục 2.4
* [Brant (1990)](https://doi.org/10.2307/2532457) — mục 2.2
* [Breiman (2001)](https://doi.org/10.1214/ss/1009213726) — mục 1.1, 5
* [Breusch (1978)](https://doi.org/10.1111/j.1467-8454.1978.tb00635.x) — mục 2.1
* [Breusch & Pagan (1979)](https://doi.org/10.2307/1911963) — mục 2.1
* [Breusch & Pagan (1980)](https://doi.org/10.2307/2297111) — mục 1.3, 2.3
* [Callaway & Sant'Anna (2021)](https://doi.org/10.1016/j.jeconom.2020.12.001) — mục 2.5
* [Calonico, Cattaneo & Titiunik (2014)](https://doi.org/10.3982/ecta11757) — mục 2.5
* [Cameron & Trivedi (1990)](https://doi.org/10.1016/0304-4076%2890%2990014-k) — mục 2.2
* [Chernozhukov et al. (2018)](https://doi.org/10.1111/ectj.12097) — mục 2.7
* [Chernozhukov, Demirer, Duflo & Fernández-Val (NBER 2018, Econometrica 2025)](https://doi.org/10.3386/w24678) — mục 2.7
* [Cox (1972)](https://doi.org/10.1111/j.2517-6161.1972.tb00899.x) — mục 2.2
* [Dickey & Fuller (1979)](https://doi.org/10.1080/01621459.1979.10482531) — mục 2.4
* [Diebold & Mariano (1995)](https://doi.org/10.1080/07350015.1995.10524599) — mục 2.4
* [Driscoll & Kraay (1998)](https://doi.org/10.1162/003465398557825) — mục 2.3
* [Durbin & Watson (1950)](https://doi.org/10.1093/biomet/37.3-4.409) — mục 2.1
* [Engle (1982)](https://doi.org/10.2307/1912773) — mục 2.4
* [Engle & Granger (1987)](https://doi.org/10.2307/1913236) — mục 2.4
* [Fornell & Larcker (1981)](https://doi.org/10.1177/002224378101800104) — mục 2.9
* [Godfrey (1978)](https://doi.org/10.2307/1913830) — mục 2.1
* [Goodman-Bacon (2021)](https://doi.org/10.1016/j.jeconom.2021.03.014) — mục 2.5
* [Grambsch & Therneau (1994)](https://doi.org/10.1093/biomet/81.3.515) — mục 2.2
* [Granger (1969)](https://doi.org/10.2307/1912791) — mục 2.4
* [Granger & Newbold (1974)](https://doi.org/10.1016/0304-4076%2874%2990034-7) — mục 2.4
* [Hair et al. (2019)](https://doi.org/10.1108/ebr-11-2018-0203) — mục 2.9
* [Hausman (1978)](https://doi.org/10.2307/1913827) — mục 2.1, 2.3
* [Hausman & McFadden (1984)](https://doi.org/10.2307/1910997) — mục 2.2
* [Henseler, Ringle & Sarstedt (2015)](https://doi.org/10.1007/s11747-014-0403-8) — mục 2.9
* [Hollmann et al. (2025)](https://doi.org/10.1038/s41586-024-08328-6) — mục 2.10
* [Hosmer & Lemeshow (1980)](https://doi.org/10.1080/03610928008827941) — mục 2.2
* [Hu & Bentler (1999)](https://doi.org/10.1080/10705519909540118) — mục 2.9
* [Hyndman & Koehler (2006)](https://doi.org/10.1016/j.ijforecast.2006.03.001) — mục 2.4
* [Imbens & Angrist (1994)](https://doi.org/10.2307/2951620) — mục 2.5
* [Imbens & Lemieux (2008)](https://doi.org/10.1016/j.jeconom.2007.05.001) — mục 2.5
* [Jarque & Bera (1980)](https://doi.org/10.1016/0165-1765%2880%2990024-5) — mục 2.1
* [Johansen (1988)](https://doi.org/10.1016/0165-1889%2888%2990041-3) — mục 2.4
* [Kaiser (1970)](https://doi.org/10.1007/bf02291817) — mục 2.8
* [King & Nielsen (2019)](https://doi.org/10.1017/pan.2019.11) — mục 2.5
* [Kock (2015)](https://doi.org/10.4018/ijec.2015100101) — mục 2.9
* [Kwiatkowski et al. (1992)](https://doi.org/10.1016/0304-4076%2892%2990104-y) — mục 2.4
* [Ljung & Box (1978)](https://doi.org/10.1093/biomet/65.2.297) — mục 2.4
* [Lundberg & Lee (2017)](https://doi.org/10.48550/arxiv.1705.07874) — mục 2.6
* [Makridakis, Spiliotis & Assimakopoulos (2018)](https://doi.org/10.1016/j.ijforecast.2018.06.001) — mục 2.10
* [Makridakis, Spiliotis & Assimakopoulos (2022)](https://doi.org/10.1016/j.ijforecast.2021.11.013) — mục 2.10
* [McCrary (2008)](https://doi.org/10.1016/j.jeconom.2007.05.005) — mục 2.5
* [Montiel Olea & Pflueger (2013)](https://doi.org/10.1080/00401706.2013.806694) — mục 2.5
* [Mullainathan & Spiess (2017)](https://doi.org/10.1257/jep.31.2.87) — mục 1.1, 5
* [Mundlak (1978)](https://doi.org/10.2307/1913646) — mục 2.3
* [Newey & West (1987)](https://doi.org/10.2307/1913610) — mục 2.1
* [Nickell (1981)](https://doi.org/10.2307/1911408) — mục 2.3
* [Pesaran (2004)](https://doi.org/10.2139/ssrn.572504) — mục 2.3
* [Pesaran, Shin & Smith (2001)](https://doi.org/10.1002/jae.616) — mục 2.4
* [Phillips & Perron (1988)](https://doi.org/10.1093/biomet/75.2.335) — mục 2.4
* [Podsakoff et al. (2003)](https://doi.org/10.1037/0021-9010.88.5.879) — mục 2.9
* [Rambachan & Roth (2023)](https://doi.org/10.1093/restud/rdad018) — mục 2.5
* [Ramsey (1969)](https://doi.org/10.1111/j.2517-6161.1969.tb00796.x) — mục 2.1
* [Roodman (2009)](https://doi.org/10.1111/j.1468-0084.2008.00542.x) — mục 2.3
* [Rosenbaum & Rubin (1983)](https://doi.org/10.1093/biomet/70.1.41) — mục 2.5
* [Roth (2022)](https://doi.org/10.1257/aeri.20210236) — mục 2.5
* [Rousseeuw (1987)](https://doi.org/10.1016/0377-0427%2887%2990125-7) — mục 2.8
* [Rubin (1974)](https://doi.org/10.1037/h0037350) — mục 2.5
* [Shmueli (2010)](https://doi.org/10.1214/10-sts330) — mục 1.1, 5
* [Shmueli et al. (2019)](https://doi.org/10.1108/ejm-02-2019-0189) — mục 2.9
* [Sims (1980)](https://doi.org/10.2307/1912017) — mục 2.4
* [Stock & Yogo (2005)](https://doi.org/10.1017/cbo9780511614491.006) — mục 2.5
* [Tibshirani, Walther & Hastie (2001)](https://doi.org/10.1111/1467-9868.00293) — mục 2.8
* [Tobin (1958)](https://doi.org/10.2307/1907382) — mục 2.2
* [Toda & Yamamoto (1995)](https://doi.org/10.1016/0304-4076%2894%2901616-8) — mục 2.4
* [Vuong (1989)](https://doi.org/10.2307/1912557) — mục 2.2
* [Wager & Athey (2018)](https://doi.org/10.1080/01621459.2017.1319839) — mục 2.7
* [White (1980)](https://doi.org/10.2307/1912934) — mục 2.1
* [Wilson (2015)](https://doi.org/10.1016/j.econlet.2014.12.029) — mục 2.2

### Giáo trình nền

* Angrist & Pischke, *Mostly Harmless Econometrics* — mục 2.5, 5
* Baltagi, *Econometric Analysis of Panel Data* — mục 2.3
* Cameron & Trivedi, *Regression Analysis of Count Data* — mục 2.2
* Cunningham, *Causal Inference: The Mixtape* (bản miễn phí trực tuyến) — mục 2.5, 5
* Enders, *Applied Econometric Time Series* — mục 2.4
* Goodfellow, Bengio & Courville, *Deep Learning* (bản miễn phí trực tuyến) — mục 2.10
* Hair et al., *A Primer on Partial Least Squares Structural Equation Modeling (PLS-SEM)* — mục 2.9
* Hamilton, *Time Series Analysis* — mục 2.4
* Hastie, Tibshirani & Friedman, *The Elements of Statistical Learning* — mục 2.6
* Huntington-Klein, *The Effect* (bản miễn phí trực tuyến) — mục 2.5
* Hyndman & Athanasopoulos, *Forecasting: Principles and Practice* (bản miễn phí trực tuyến) — mục 2.4, 5
* James, Witten, Hastie & Tibshirani, *An Introduction to Statistical Learning* (bản miễn phí trực tuyến) — mục 2.6, 2.8, 5
* Kline, *Principles and Practice of Structural Equation Modeling* — mục 2.9
* Train, *Discrete Choice Methods with Simulation* (bản miễn phí trực tuyến) — mục 2.2
* Wooldridge, *Econometric Analysis of Cross Section and Panel Data* — mục 2.3
* Wooldridge, *Introductory Econometrics: A Modern Approach* — mục 2.1, 5
{% endraw %}
