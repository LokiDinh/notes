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
Một mô hình hồi quy có thể đạt $R^2 = 0{,}98$ trên dữ liệu huấn luyện nhưng chỉ còn $0{,}40$ trên dữ liệu mới. Chuyện này không hiếm trong thực hành. Nguyên nhân nằm ở khác biệt giữa **học thuộc lòng** và **học quy luật**. Một mô hình đủ phức tạp có thể uốn lượn để đi qua gần như mọi điểm đã thấy. Khi đó nó học cả sai số đo lường và những biến động ngẫu nhiên chỉ có ở mẫu đó.

Hãy nghĩ đến chuyện ôn thi. Sinh viên học thuộc từng đáp án của bộ đề cũ sẽ đạt điểm tuyệt đối nếu gặp lại đúng đề cũ. Nhưng gặp đề mới, bạn ấy sẽ lúng túng. Người hiểu quy luật có thể không nhớ từng chi tiết, nhưng làm tốt cả đề cũ lẫn đề mới. Mục tiêu của mô hình dự báo cũng vậy: không phải ghi điểm cao trên dữ liệu quá khứ, mà là **khái quát hóa tốt (generalize)** trên dữ liệu mới.

Mô hình đủ linh hoạt để ghi nhớ dữ liệu huấn luyện gần như luôn đạt điểm rất cao trên chính dữ liệu đó. Con số này chỉ cho biết mô hình "thuộc bài", không cho biết nó sẽ chạy ra sao khi gặp khách hàng, đơn hàng hay mẫu đo mới.
{: .notice--info}

## Phân rã lỗi dự báo: chệch, phương sai và nhiễu không giảm được

Câu hỏi thực tế đặt ra là: khi mô hình dự báo sai, nó sai **theo kiểu nào**? Biết kiểu sai thì mới biết cách sửa.

Người làm hóa phân tích đã quen với hai khái niệm: **độ đúng** và **độ chụm**. Một cân bị lệch chuẩn cho kết quả lặp lại rất sát nhau nhưng đều lệch khỏi giá trị thật: chụm nhưng không đúng. Một phép chuẩn độ làm vội cho kết quả xoay quanh giá trị thật nhưng tản mát: đúng trung bình nhưng không chụm. Học máy có hai khái niệm tương tự:

* **Độ chệch (bias)** giống độ đúng: trung bình các dự báo có lệch khỏi giá trị thật không.
* **Phương sai (variance)** giống độ chụm: dự báo thay đổi bao nhiêu khi ta huấn luyện lại trên một mẫu dữ liệu khác.

![Bia bắn minh họa bốn tổ hợp chệch thấp/cao và phương sai thấp/cao](/notes/assets/img/khdl/bias-variance-qua-khop-bia-ban.svg)
*Hình 1. Chệch là trung tâm cụm dự báo lệch khỏi tâm bia; phương sai là độ tản mát của cụm.*
{: .text-center}

Hình ảnh này có một giới hạn. Trong phòng thí nghiệm, "lặp lại" là đo lại cùng một mẫu. Trong học máy, "lặp lại" là **lấy một mẫu dữ liệu huấn luyện khác rồi huấn luyện lại** mô hình. Và trong phòng thí nghiệm, một thiết bị tốt hơn có thể cải thiện cả độ đúng lẫn độ chụm cùng lúc. Với một lượng dữ liệu cố định, mô hình học máy thường phải đánh đổi giữa hai thứ này (xem mục sau).
{: .notice--info}

Ngoài hai kiểu sai trên còn một phần thứ ba: **nhiễu (noise)**, tức những biến động không đo được, giống nhiễu nền của máy đo. Ba phần này cộng lại thành lỗi dự báo. Đọc bằng lời:

> Lỗi dự báo trung bình = (độ lệch hệ thống)² + độ dao động khi đổi mẫu + nhiễu nền.

Ở đây "trung bình" mang nghĩa **kỳ vọng (expectation)**: giá trị trung bình ta sẽ thu được nếu lặp lại việc lấy mẫu và huấn luyện rất nhiều lần. Ký hiệu kỳ vọng là $\mathbb{E}[\cdot]$.

Viết bằng ký hiệu toán: giả sử quy luật thật giữa đầu vào $x$ và kết quả $y$ là

$$y = f(x) + \varepsilon$$

trong đó $f(x)$ là phần quy luật ta muốn tìm, còn $\varepsilon$ là nhiễu có trung bình bằng 0 và phương sai $\sigma^2$. Ta không biết $f$, nên dùng dữ liệu huấn luyện để ước lượng một hàm $\hat{f}$ (đọc là "f mũ"). Tại một điểm mới $x_0$, lỗi dự báo kỳ vọng tách đúng thành ba phần:

$$\mathbb{E}\left[(y_0 - \hat{f}(x_0))^2 \vert X = x_0\right] = \left(\operatorname{Bias}[\hat{f}(x_0)]\right)^2 + \operatorname{Var}[\hat{f}(x_0)] + \sigma^2$$

Mỗi phần mang một ý nghĩa riêng và cần cách xử lý riêng:

* **Độ chệch (bias), $\operatorname{Bias}[\hat{f}(x_0)] = \mathbb{E}[\hat{f}(x_0)] - f(x_0)$:** sai số có hệ thống, sinh ra khi mô hình giả định quá đơn giản. Ví dụ: dùng đường thẳng để mô tả một quan hệ hình chữ U. Thu thêm bao nhiêu dữ liệu thì đường thẳng vẫn lệch.
* **Phương sai (variance), $\operatorname{Var}[\hat{f}(x_0)] = \mathbb{E}\left[\left(\hat{f}(x_0) - \mathbb{E}[\hat{f}(x_0)]\right)^2\right]$:** mức dao động của dự báo khi dữ liệu huấn luyện thay đổi. Mô hình có phương sai cao rất nhạy: chỉ cần đổi vài dòng dữ liệu là hình dạng mô hình đổi mạnh.
* **Nhiễu không giảm được (irreducible noise), $\sigma^2$:** phần bất định vốn có của thế giới thực, do những yếu tố không đo được. Không thuật toán nào kéo được lỗi kỳ vọng xuống dưới mức $\sigma^2$.

Một lưu ý cho người học kinh tế lượng: chữ *bias* mang sắc thái khác nhau giữa hai lĩnh vực. Trong kinh tế lượng, *bias* là độ chệch của ước lượng hệ số $\hat{\beta}$ so với tham số thật $\beta$. Mục tiêu thường là ước lượng không chệch để diễn giải hệ số. Trong học máy, *bias* là sai số dự báo có hệ thống. Người làm mô hình sẵn sàng **chấp nhận một chút chệch** nếu nhờ đó phương sai giảm mạnh và tổng lỗi dự báo nhỏ hơn.

{% endraw %}

{% include memo.html id="khdl-bias-variance-lech-tam-run-tay" %}

{% raw %}
## Độ phức tạp mô hình và đường cong lỗi hình chữ U

Nếu tổng lỗi gồm chệch, phương sai và nhiễu, sao không giảm cả chệch lẫn phương sai về 0? Câu trả lời nằm ở **sự đánh đổi chệch–phương sai (bias–variance tradeoff)**, gắn với độ phức tạp của mô hình.

Hãy hình dung việc viết nội dung quảng cáo. Một thông điệp chung cho mọi khách hàng thì ổn định nhưng bỏ sót khác biệt giữa các nhóm: chệch cao. Một thông điệp "may đo" theo đúng 10 khách cũ thì khớp 10 người đó, nhưng đổi sang 10 khách khác là phải viết lại hoàn toàn: phương sai cao.

Với mô hình cũng vậy:

* Khi mô hình **rất đơn giản** (ít tham số, ít biến, ràng buộc chặt), nó không đủ linh hoạt để bám theo hình dạng thật của $f(x)$. Chệch cao, nhưng kết quả khá ổn định giữa các mẫu: phương sai thấp.
* Khi **tăng độ phức tạp**, chẳng hạn nâng bậc đa thức từ 1 lên 2, 3 rồi 10, mô hình mềm dẻo hơn. Chệch giảm nhanh vì mô hình bắt được độ cong của dữ liệu. Nhưng phương sai bắt đầu tăng, vì mô hình đủ tự do để chạy theo cả nhiễu $\varepsilon$.

![Đường cong lỗi train, lỗi validation, bias bình phương và variance theo độ phức tạp mô hình](/notes/assets/img/khdl/bias-variance-qua-khop-duong-cong-loi.svg)
*Hình 2. Lỗi train giảm dần; lỗi validation bằng tổng chệch², phương sai và nhiễu nên có hình chữ U; điểm tối ưu nằm giữa vùng thiếu khớp và quá khớp.*
{: .text-center}

Sự đánh đổi này tạo nên hình ảnh kinh điển của **đường cong validation (validation curve)** theo độ phức tạp:

* **Lỗi huấn luyện (training error)** thường giảm dần khi mô hình phức tạp hơn. Với một họ mô hình lồng nhau, như đa thức có bậc tăng dần khớp bằng bình phương tối thiểu, lỗi huấn luyện về lý thuyết không bao giờ tăng. Ở mức rất phức tạp, nó có thể tiến sát 0 vì mô hình học thuộc từng điểm.
* **Lỗi validation (validation error)**, tức lỗi trên phần dữ liệu để riêng không dùng khi học, có **hình chữ U**. Ban đầu nó giảm cùng lỗi huấn luyện vì mô hình bớt đơn giản hóa quá mức. Đến một ngưỡng, phần giảm của chệch không còn bù được phần tăng của phương sai, và lỗi validation đi lên. Nếu vẽ theo điểm số như $R^2$ hay AUC (càng cao càng tốt) thì đường validation có dạng chữ U ngược.

Đáy của đường lỗi validation là **điểm cân bằng tối ưu** giữa chệch và phương sai. Tăng độ phức tạp vượt quá đáy này chỉ làm đẹp kết quả trên dữ liệu huấn luyện và làm hại trên dữ liệu mới.
{: .notice--info}

<details markdown="1">
<summary>Mở rộng: hiện tượng "double descent" ở mô hình rất lớn</summary>

Với các mô hình cực lớn như mạng nơ-ron sâu, nhiều nghiên cứu ghi nhận một hiện tượng gọi là "double descent". Khi số tham số vượt xa số quan sát, lỗi trên dữ liệu mới có thể giảm thêm lần thứ hai. Hiện tượng này nằm ngoài phạm vi môn học. Với các mô hình trong môn (hồi quy, kNN, cây quyết định, Ridge/Lasso), hình chữ U vẫn là hướng dẫn đúng để chọn độ phức tạp.

</details>

## Dấu hiệu nhận biết thiếu khớp và quá khớp

Trước khi chỉnh bất kỳ tham số nào, hãy chẩn đoán đúng "bệnh" của mô hình. Cách làm: đặt **lỗi huấn luyện** cạnh **lỗi validation** (hoặc điểm huấn luyện cạnh điểm validation). Đừng bao giờ chỉ nhìn một con số.

| Trạng thái mô hình | Lỗi huấn luyện (Điểm train) | Lỗi validation (Điểm validation) | Khoảng cách train – validation | Nguyên nhân cốt lõi |
| --- | --- | --- | --- | --- |
| **Thiếu khớp (Underfitting)** | Cao (Điểm thấp) | Cao (Điểm thấp) | Nhỏ, hai đường sát nhau | Chệch cao: mô hình quá đơn giản, bỏ sót quy luật thật |
| **Cân bằng (Good fit)** | Thấp (Điểm cao) | Thấp (Điểm cao) | Nhỏ đến vừa phải | Chệch và phương sai hài hòa, khái quát tốt |
| **Quá khớp (Overfitting)** | Rất thấp (Điểm rất cao) | Cao hơn hẳn (Điểm tụt mạnh) | Lớn, hai đường tách xa nhau | Phương sai cao: mô hình bám nhiễu và biến động riêng của tập train |

Trong hồi quy có một dấu hiệu cảnh báo rất mạnh: **$R^2$ trên dữ liệu mới có thể âm**. Nhắc lại, $R^2 = 1 - \text{RSS}/\text{TSS}$. Trong đó RSS (residual sum of squares) là tổng bình phương sai số của mô hình. TSS (total sum of squares) là tổng bình phương sai số nếu ta chỉ đoán bằng giá trị trung bình.

* Trên tập huấn luyện, hồi quy bình phương tối thiểu (OLS) có hệ số chặn luôn làm ít nhất tốt bằng việc đoán trung bình. Vì vậy $\text{RSS} \le \text{TSS}$ và $R^2 \ge 0$.
* Trên dữ liệu mới, các hệ số đã cố định. Nếu mô hình quá khớp và dự báo văng xa giá trị thực, RSS có thể lớn hơn TSS. Khi đó $R^2 < 0$: mô hình còn tệ hơn đoán bằng trung bình.

Vì vậy, luôn đọc $R^2$ kèm một thước đo sai số theo đơn vị gốc. Hai thước đo hay dùng là RMSE (căn của trung bình bình phương sai số) và MAE (trung bình trị tuyệt đối sai số).

{% endraw %}

{% include memo.html id="khdl-bias-variance-doc-cap-loi" %}

{% raw %}
## Quy trình chẩn đoán và xử lý từng bước

![Lược đồ quy trình chẩn đoán thiếu khớp và quá khớp](/notes/assets/img/khdl/bias-variance-qua-khop-quy-trinh-chan-doan.svg)
*Hình 3. Quy trình chẩn đoán: so lỗi train với lỗi validation rồi chọn hướng xử lý.*
{: .text-center}

Khi mô hình dự báo kém trên dữ liệu mới, phản xạ sai phổ biến là lập tức đổi sang thuật toán phức tạp hơn. Một phản xạ sai khác là đi thu thêm dữ liệu một cách cảm tính. Cách làm đúng là chẩn đoán chệch–phương sai theo bốn bước.

### Bước 1: Thiết lập mốc đo trung thực bằng xác thực chéo

Tách riêng **tập kiểm tra (test)** ngay từ đầu và "niêm phong" nó: chỉ dùng một lần duy nhất để chấm điểm sau cùng. Trên tập huấn luyện, dùng **xác thực chéo $k$ phần (k-fold cross-validation)**. Cách này chia dữ liệu thành $k$ phần, lần lượt để riêng một phần làm validation, rồi lấy trung bình điểm train và điểm validation qua $k$ lần. Mọi bước tiền xử lý như chuẩn hóa hay tạo biến đa thức phải nằm trong `Pipeline` để tránh rò rỉ dữ liệu (xem chuyên đề 5).

### Bước 2: Đối chiếu với mô hình cơ sở để xác định "bệnh"

So kết quả với một **mô hình cơ sở (baseline)**: luôn đoán trung bình (hồi quy) hoặc luôn đoán lớp chiếm đa số (phân loại). Rồi xem khoảng cách giữa train và validation:

* Lỗi train vẫn cao, gần bằng lỗi validation, và cả hai chưa đạt yêu cầu nghiệp vụ: mô hình đang **chệch cao (thiếu khớp)**.
* Lỗi train rất thấp nhưng lỗi validation cao hơn rõ rệt: mô hình đang **phương sai cao (quá khớp)**.

### Bước 3: Chọn đúng biện pháp theo chẩn đoán

* **Khi thiếu khớp (chệch cao):** cần tăng sức biểu diễn của mô hình. Có thể tăng độ phức tạp (thêm bậc đa thức, tăng độ sâu cây, chuyển sang mô hình phi tuyến). Có thể thêm biến đầu vào giàu thông tin hơn hoặc tạo biến tương tác. Có thể giảm mức phạt điều chuẩn. Lưu ý: **thu thêm dòng dữ liệu thường không chữa được thiếu khớp.** Một đường thẳng vẽ trên 100.000 điểm dữ liệu cong vẫn là đường thẳng lệch quy luật.
* **Khi quá khớp (phương sai cao):** cần kìm độ nhạy của mô hình. Có thể **thu thêm quan sát huấn luyện**, để mô hình khó học thuộc nhiễu lẻ tẻ. Có thể **giảm độ phức tạp** (hạ bậc đa thức, cắt tỉa cây, bỏ biến vô ích). Có thể dùng **điều chuẩn (regularization)** để phạt hệ số lớn. Hoặc dùng **tổ hợp mô hình (ensemble)** như Bagging, Random Forest để lấy trung bình nhiều mô hình có phương sai cao.

### Bước 4: Tinh chỉnh siêu tham số bằng validation

**Siêu tham số (hyperparameter)** là các "nút vặn" ta đặt trước khi huấn luyện, như bậc đa thức hay số láng giềng $k$. Dùng `GridSearchCV` trên cùng bộ fold xác thực chéo để thử nhiều giá trị và chọn giá trị tốt nhất. Nếu giá trị tốt nhất nằm sát rìa lưới thử, hãy mở rộng lưới về phía đó rồi chạy lại. Tuyệt đối không dùng tập test để dò siêu tham số. Làm vậy biến tập test thành một phần của quá trình học, và ta mất thước đo khách quan.

{% endraw %}

{% include memo.html id="khdl-bias-variance-bay-them-du-lieu" %}

{% raw %}
## Liên hệ với kNN, cây quyết định và Ridge/Lasso

Mỗi thuật toán có cơ chế riêng, nhưng thuật toán nào cũng có những nút vặn siêu tham số quyết định vị trí của mô hình trên trục đánh đổi chệch–phương sai.

### 1. Thuật toán kNN và số láng giềng $k$

kNN dự báo cho điểm mới bằng cách hỏi ý kiến $k$ quan sát huấn luyện gần nhất. Ở đây **độ phức tạp ngược chiều với $k$**:

* Khi $k = 1$, mô hình chỉ nhìn đúng một người gần nhất. Nếu người đó mang nhiễu hoặc nhãn bất thường, dự báo sai theo. Ranh giới phân loại răng cưa và quá khớp nặng. Trên dữ liệu vỡ nợ thẻ tín dụng của môn học, $k = 1$ đạt AUC huấn luyện $1{,}000$ nhưng AUC validation chỉ còn $0{,}608$.
* Khi tăng $k$ lên mức vừa phải, ý kiến số đông làm ranh giới mượt hơn và phương sai giảm rõ. Trên cùng bộ dữ liệu, vùng $k = 200$ đến $500$ cho AUC validation ổn định quanh $0{,}745$.
* Khi $k$ quá lớn, gần bằng cỡ mẫu, mô hình hỏi ý kiến cả những điểm rất xa. Nó thoái hóa thành mô hình ngây thơ luôn đoán theo lớp đa số: chệch cao.

### 2. Cây quyết định và độ sâu tối đa (`max_depth`)

Cây quyết định chia dữ liệu bằng chuỗi câu hỏi có/không, sao cho các nút lá ngày càng "thuần" một nhãn. Nếu không giới hạn độ sâu, cây chẻ nhánh đến khi mỗi lá chỉ còn vài quan sát, thậm chí một người. Khi đó nó học thuộc toàn bộ nhiễu. Trên cùng bộ dữ liệu vỡ nợ, cây mọc tự do đạt AUC $1{,}000$ trên tập học nhưng chỉ $0{,}610$ trên phần chưa thấy.

Để chữa quá khớp, có hai cách. **Cắt tỉa trước**: giới hạn `max_depth`, tăng `min_samples_leaf`. **Cắt tỉa sau**: cho cây mọc đủ rồi tỉa ngược các nhánh ít đóng góp. Nhưng cắt quá tay, như cây chỉ còn một nút gốc, sẽ bỏ sót thông tin quan trọng và làm chệch tăng mạnh.

### 3. Hồi quy Ridge, Lasso và mức phạt $\alpha$

Khi hồi quy có nhiều biến hoặc nhiều bậc đa thức, số cột tăng rất nhanh. Ví dụ, 7 biến gốc nâng lên bậc 3 tạo ra 119 cột. Khi đó OLS không phạt dễ sinh ra hệ số rất lớn và dao động dữ dội theo mẫu. **Điều chuẩn** thêm một khoản "tiền phạt" vào mục tiêu tối ưu để kìm độ lớn của các hệ số $\beta_j$:

* **Ridge (phạt L2):** tối thiểu hóa $\text{RSS} + \alpha \sum_{j=1}^{p} \beta_j^2$. Đọc bằng lời: "mức lệch của đường khớp + tiền phạt cho bình phương hệ số". Ridge kéo mọi hệ số về phía 0 nhưng hiếm khi bằng đúng 0. Nó rất hữu ích khi các biến tương quan mạnh với nhau.
* **Lasso (phạt L1):** tối thiểu hóa $\text{RSS} + \alpha \sum_{j=1}^{p} \vert \beta_j \vert$. Tiền phạt tính theo trị tuyệt đối, nên Lasso có thể ép hệ số của các biến ít hữu ích về đúng 0.

Tham số $\alpha \ge 0$ điều khiển độ phức tạp. $\alpha = 0$ là OLS không phạt: chệch thấp, phương sai cao. Tăng $\alpha$ làm hệ số co lại, chấp nhận chệch tăng nhẹ để phương sai giảm mạnh. Nếu $\alpha$ quá lớn, mọi hệ số bị ép sát 0 và mô hình thiếu khớp. Vì tiền phạt tính trên độ lớn hệ số, các biến phải được **chuẩn hóa về cùng thang đo trước khi phạt** (đặt `StandardScaler` trong `Pipeline`, xem chuyên đề 2 và 6).

| Thuật toán | Siêu tham số chính | Chiều tăng độ phức tạp | Cực quá khớp (Phương sai cao) | Cực thiếu khớp (Chệch cao) |
| --- | --- | --- | --- | --- |
| **kNN** | Số láng giềng $k$ | Giảm $k$ | $k = 1$ (bám nhiễu cục bộ) | $k$ quá lớn (đoán số đông) |
| **Cây quyết định** | `max_depth`, `min_samples_leaf` | Tăng độ sâu, giảm cỡ lá | Cây mọc tự do không cắt tỉa | Cây quá nông (1–2 tầng) |
| **Ridge / Lasso** | Mức phạt $\alpha$ | Giảm $\alpha$ | $\alpha$ tiến về $0$ (như OLS) | $\alpha$ quá lớn (hệ số về sát $0$) |

## Đoạn code mẫu

Đoạn mã dưới đây tạo 40 điểm dữ liệu cong có nhiễu. Sau đó nó dùng `validation_curve` với một `Pipeline` gồm chuẩn hóa, `PolynomialFeatures` và `LinearRegression`. Kết quả là đường cong RMSE trên phần train và phần validation theo bậc đa thức từ 1 đến 10.

~~~python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

# 1. Tạo 40 điểm dữ liệu cong có nhiễu (độ lệch chuẩn nhiễu = 0.3)
rng = np.random.default_rng(42)
X = np.sort(rng.uniform(-3, 3, size=40)).reshape(-1, 1)
y = np.sin(X).ravel() + rng.normal(0, 0.3, size=40)

# 2. Pipeline: chuẩn hóa x -> tạo các cột x, x^2, ..., x^d -> chuẩn hóa lại -> hồi quy
#    (chuẩn hóa giúp tính toán ổn định khi lũy thừa bậc cao)
pipe = make_pipeline(
    StandardScaler(),
    PolynomialFeatures(include_bias=False),
    StandardScaler(),
    LinearRegression(),
)
degrees = [1, 2, 3, 4, 5, 6, 8, 10]
cv = KFold(n_splits=5, shuffle=True, random_state=42)

# 3. Tính RMSE trên phần train và phần validation cho từng bậc đa thức
train_scores, val_scores = validation_curve(
    pipe,
    X,
    y,
    param_name="polynomialfeatures__degree",
    param_range=degrees,
    cv=cv,
    scoring="neg_root_mean_squared_error",
)

# scikit-learn trả về RMSE mang dấu âm, đổi dấu để có RMSE dương (càng nhỏ càng tốt)
train_rmse = -train_scores.mean(axis=1)
val_rmse = -val_scores.mean(axis=1)

# 4. Vẽ đường cong validation (hình chữ U)
plt.figure(figsize=(8, 4.5))
plt.plot(degrees, train_rmse, marker="o", label="Lỗi huấn luyện (Train RMSE)")
plt.plot(degrees, val_rmse, marker="s", label="Lỗi validation (Validation RMSE)")
plt.xlabel("Bậc đa thức (độ phức tạp mô hình)")
plt.ylabel("RMSE")
plt.title("Validation curve: đánh đổi chệch–phương sai theo bậc đa thức")
plt.xticks(degrees)
plt.legend()
plt.grid(alpha=0.3)
plt.tight_layout()
plt.show()
~~~

`scikit-learn` quy ước "điểm càng cao càng tốt", nên RMSE được trả về dưới dạng số âm (`neg_root_mean_squared_error`). Vì vậy ta đổi dấu trước khi vẽ.

Kết quả khi chạy (scikit-learn 1.9):

| Bậc đa thức | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RMSE train | 0,435 | 0,431 | 0,217 | 0,216 | 0,205 | 0,202 | 0,192 | 0,188 |
| RMSE validation | 0,461 | 0,484 | **0,241** | 0,249 | 0,285 | 0,326 | 0,367 | 0,517 |

* Bậc 1 và 2 **thiếu khớp**: cả hai đường đều cao, khoảng 0,43–0,48. Đường thẳng hay parabol không bắt được hình sóng.
* Bậc 3 là **đáy**: RMSE validation 0,241, sát mức nhiễu 0,3 của dữ liệu.
* Từ bậc 4 trở đi, lỗi train tiếp tục giảm nhưng lỗi validation tăng dần. Đến bậc 10, lỗi validation đã cao gấp đôi đáy: **quá khớp**.

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/mo-phong/" title="Mô phỏng bias–variance và quá khớp" loading="lazy" style="width:100%;height:720px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/mo-phong/){: target="_blank"}
{% raw %}
## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Một mô hình hồi quy có RMSE trên tập huấn luyện là $1{,}2$ và trên tập validation là $1{,}3$, nhưng nghiệp vụ yêu cầu sai số dưới $0{,}5$. Mô hình đang gặp vấn đề gì? Thu thêm gấp đôi số dòng dữ liệu có phải giải pháp ưu tiên không?</summary>

Mô hình đang **thiếu khớp (chệch cao)**: lỗi huấn luyện và lỗi validation đều cao và sát nhau, cho thấy mô hình quá đơn giản. Thu thêm dòng dữ liệu không phải giải pháp ưu tiên. Thêm quan sát không giúp một hàm quá đơn giản bẻ cong theo quy luật thật. Nên tăng độ phức tạp mô hình hoặc thêm biến đầu vào có thông tin hơn.

</details>

<details markdown="1">
<summary>Câu hỏi: Vì sao một mô hình có thể đạt $R^2$ rất cao trên tập huấn luyện nhưng lại cho $R^2 < 0$ trên tập kiểm tra?</summary>

Trên tập huấn luyện, OLS chọn hệ số để sai số nhỏ nhất, nên luôn làm ít nhất tốt bằng việc đoán trung bình, tức $R^2 \ge 0$. Trên dữ liệu mới, các hệ số đã cố định. Nếu mô hình quá khớp và dự báo lệch mạnh theo nhiễu, tổng bình phương sai số $\text{RSS}$ có thể vượt tổng bình phương độ lệch quanh trung bình $\text{TSS}$. Khi đó $R^2 = 1 - \text{RSS}/\text{TSS}$ âm.

</details>

<details markdown="1">
<summary>Câu hỏi: Khi tăng $k$ trong kNN và tăng $\alpha$ trong hồi quy Ridge, độ chệch và phương sai thay đổi theo chiều nào?</summary>

Cả hai thao tác đều **giảm độ phức tạp** của mô hình, nên cùng làm **phương sai giảm** và **độ chệch tăng**. Với kNN, $k$ lớn hơn nghĩa là lấy trung bình trên nhiều hàng xóm hơn: mượt hơn nhưng dễ bỏ sót chi tiết cục bộ. Với Ridge, $\alpha$ lớn hơn nghĩa là phạt hệ số $\beta_j$ mạnh hơn: mô hình ổn định hơn nhưng lệch xa hơn khỏi nghiệm OLS không phạt.

</details>

## Tóm lại

1. **Mục tiêu là dữ liệu mới:** điểm cao trên tập huấn luyện chỉ chứng minh mô hình nhớ bài tốt. Nó không bảo đảm mô hình khái quát hóa được.
2. **Ba nguồn gây lỗi:** lỗi kỳ vọng gồm bình phương độ chệch (sai có hệ thống, giống độ đúng) và phương sai (nhạy với mẫu, giống độ chụm). Cộng thêm nhiễu không giảm được $\sigma^2$.
3. **Đường cong chữ U:** tăng độ phức tạp làm giảm chệch nhưng tăng phương sai. Đáy của đường lỗi validation là điểm cân bằng tốt nhất.
4. **Chẩn đoán trước khi sửa:** thiếu khớp thì tăng độ phức tạp hoặc thêm biến tốt. Quá khớp thì thêm dữ liệu, giảm độ phức tạp, điều chuẩn hoặc dùng tổ hợp mô hình.
5. **Việc cần làm:** chỉnh các nút vặn như $k$ (kNN), `max_depth` (cây) hay $\alpha$ (Ridge/Lasso) bằng xác thực chéo trong `Pipeline`. **Bẫy cần tránh:** dùng tập test để dò siêu tham số. Hãy giữ kín tập test cho lần chấm điểm duy nhất sau cùng.
{% endraw %}
