---
title: "Chuyên đề 6 · Hồi quy OLS và điều chuẩn Ridge, Lasso"
excerpt: "OLS tối thiểu tổng bình phương sai số và vì sao nó bất ổn khi có đa cộng tuyến, biến nhiễu; phạt L2 (Ridge) và L1 (Lasso), vai trò của alpha, góc nhìn hình học hình tròn và hình thoi giải thích vì sao Lasso tự loại biến; chuẩn hóa và chọn alpha bằng xác thực chéo. Kèm mô phỏng tương tác."
permalink: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/ols-ridge-lasso/
tags:
  - chuyên đề KHDL
  - Khoa học dữ liệu ứng dụng
  - hồi quy tuyến tính
  - OLS
  - Ridge
  - Lasso
  - Elastic Net
  - điều chuẩn
  - regularization
  - đa cộng tuyến
  - chọn biến
  - alpha
  - RidgeCV
  - LassoCV
  - chuẩn hóa
  - scikit-learn
chuyen_de_stt: 6
ban_nhap: true
mathjax: true
toc: true
toc_label: "Trong bài"
toc_sticky: true
---

[‹ Khoa học dữ liệu ứng dụng](/notes/thong-ke-kinh-te/khdl-ung-dung/)

**Bản nháp:** bài do AI soạn từ tài liệu bài giảng môn Khoa học dữ liệu ứng dụng, chưa được duyệt. Chuyên đề 6/22, chặng 2 (hồi quy, phân loại và thước đo quyết định), liên quan Buổi 4 (ôn ở Buổi 5, 9).
{: .notice--warning}

{% raw %}
Trong các bài toán dự báo biến mục tiêu liên tục như lãi suất cho vay, doanh thu hay giá nhà, hồi quy tuyến tính bình phương tối thiểu thường (Ordinary Least Squares – OLS) gần như luôn là điểm xuất phát đầu tiên. Mô hình này dễ hiểu, chạy rất nhanh và cho ra các hệ số có ý nghĩa trực quan rõ ràng. Tuy nhiên, khi dữ liệu thực tế có hàng chục đến hàng trăm biến đầu vào, nhiều biến tương quan chặt với nhau hoặc xen lẫn biến nhiễu, OLS rất dễ rơi vào tình trạng quá khớp (overfitting): khớp gần như hoàn hảo trên dữ liệu huấn luyện nhưng dự báo sai lệch nặng khi gặp dữ liệu mới.

Điều chuẩn (regularization) với hai đại diện kinh điển là **Ridge** và **Lasso** ra đời để giải quyết chính giới hạn đó. Thay vì để mô hình tự do đẩy các hệ số lên quá lớn nhằm bám sát từng điểm nhiễu, điều chuẩn bổ sung một "mức phạt" lên độ lớn của hệ số ngay trong hàm mục tiêu. Bài chuyên đề này giải thích *vì sao* OLS trở nên bất ổn, cơ chế toán học và hình học phía sau phạt L2 (Ridge) và L1 (Lasso), lý do bắt buộc phải chuẩn hóa trước khi phạt, cùng quy trình áp dụng chuẩn mực trong `scikit-learn`.

Điều chuẩn chấp nhận đánh đổi một chút độ chệch (bias) để kéo giảm mạnh phương sai (variance), giúp mô hình tuyến tính ổn định hơn và dự báo chính xác hơn trên dữ liệu ngoài mẫu.
{: .notice--info}

## Hồi quy OLS và giới hạn khi có đa cộng tuyến, biến nhiễu

Xét mô hình hồi quy tuyến tính với $p$ biến giải thích $x_1, x_2, \dots, x_p$:

$$\hat{y}_i = \beta_0 + \sum_{j=1}^{p} \beta_j x_{ij}$$

Hồi quy OLS tìm bộ hệ số $(\beta_0, \beta_1, \dots, \beta_p)$ sao cho **tổng bình phương sai số phần dư** (Residual Sum of Squares – $\text{RSS}$) trên tập huấn luyện $n$ quan sát là nhỏ nhất:

$$\min_{\beta_0, \beta_1, \dots, \beta_p} \; \text{RSS} = \sum_{i=1}^{n} \left(y_i - \beta_0 - \sum_{j=1}^{p} \beta_j x_{ij}\right)^2$$

Trên tập huấn luyện, vì OLS có hệ số chặn $\beta_0$, mô hình luôn có ít nhất lựa chọn dự báo bằng giá trị trung bình $\bar{y}$, nên $\text{RSS} \le \text{TSS}$ và $R^2 = 1 - \text{RSS}/\text{TSS} \ge 0$. Nhưng những tính chất đẹp đó chỉ bảo đảm trong mẫu học. Khi đem bộ hệ số đã cố định sang tập kiểm tra, mô hình quá khớp có thể đẩy $\text{RSS}$ vượt quá $\text{TSS}$, khiến $R^2$ nhận giá trị âm — tức còn tệ hơn cả việc đoán bằng trung bình.

Vậy *vì sao* OLS lại dễ hỏng khi dữ liệu phức tạp hơn? Có hai nguyên nhân cốt lõi thường gặp trong thực hành:

* **Đa cộng tuyến (multicollinearity):** Khi hai hay nhiều biến đầu vào tương quan rất chặt với nhau — chẳng hạn tổng dư nợ các tháng liên tiếp, hay các bậc đa thức được tạo ra khi mở rộng từ 7 biến gốc lên bậc 2 (35 cột) và bậc 3 (119 cột) — mô hình không phân biệt rạch ròi được tác động riêng của từng biến. Để giữ tổng dự báo gần khớp với $y$, OLS có xu hướng phóng đại một hệ số lên rất dương (ví dụ $+1.000$) và kéo hệ số của biến tương quan còn lại xuống rất âm (ví dụ $-998$). Hai con số khổng lồ triệt tiêu nhau trên tập huấn luyện, nhưng chỉ cần dữ liệu mới lệch đi một chút, tổng dự báo sẽ văng rất xa.
* **Nhiều biến nhiễu và tỷ lệ $p/n$ cao:** Khi ta đưa vào nhiều biến thực chất không liên quan đến $y$, OLS vẫn cố gán cho chúng các hệ số khác $0$ để tận dụng những trùng hợp ngẫu nhiên trong tập huấn luyện. Hệ quả là phương sai của các ước lượng hệ số tăng vọt; chỉ cần đổi vài dòng dữ liệu huấn luyện, dấu và độ lớn hệ số đã đảo lộn mạnh.

Cần phân biệt rõ mục tiêu giữa kinh tế lượng và học máy ở điểm này. Kinh tế lượng thường ưu tiên ước lượng hệ số $\hat{\beta}$ không chệch để suy luận nhân quả trên số biến $p$ nhỏ và được chọn từ lý thuyết. Ngược lại, khoa học dữ liệu đặt trọng tâm vào **sai số dự báo ngoài mẫu**. Một ước lượng không chệch nhưng có phương sai khổng lồ như OLS trong bối cảnh đa cộng tuyến thường dự báo kém hơn nhiều so với một ước lượng có chút độ chệch nhưng ổn định. Hơn nữa, chấp nhận chệch ở cỡ mẫu hữu hạn không mâu thuẫn với tính nhất quán (consistency): khi cỡ mẫu $n$ đủ lớn và mức phạt giảm phù hợp, ước lượng điều chuẩn vẫn có thể hội tụ về giá trị thật.

## Điều chuẩn Ridge (L2), Lasso (L1) và vai trò của alpha


![Đường đi hệ số của Ridge và Lasso theo log alpha](/notes/assets/img/khdl/ols-ridge-lasso-duong-di-he-so.svg)
*Hình 1. Đường đi hệ số theo $\log \alpha$: Ridge co dần mọi hệ số nhưng không chạm 0; Lasso đưa lần lượt từng hệ số về đúng 0.*
{: .text-center}


Để ngăn các hệ số phình to và dao động bất ổn, ý tưởng tự nhiên là phạt mô hình mỗi khi nó sử dụng các hệ số $\beta_j$ có độ lớn cao. Hãy hình dung điều chuẩn giống như quy định trần ngân sách thưởng trong một đội dự án: tổng quỹ bị giới hạn nên không thành viên nào có thể nhận mức quá chênh lệch bất thường.

### 1. Hồi quy Ridge (phạt L2)

Ridge cộng thêm vào $\text{RSS}$ tổng **bình phương** của các hệ số góc, nhân với một siêu tham số không âm $\alpha \ge 0$:

$$\min_{\beta_0, \beta} \left\{ \sum_{i=1}^{n} \left(y_i - \beta_0 - \sum_{j=1}^{p} \beta_j x_{ij}\right)^2 + \alpha \sum_{j=1}^{p} \beta_j^2 \right\}$$

Do dùng bình phương $\beta_j^2$, Ridge phạt đặc biệt nặng các hệ số phình to bất thường. Khi hai biến tương quan mạnh, Ridge ép cả hai cùng chia sẻ trọng số với độ lớn vừa phải thay vì cho một biến dương lớn, một biến âm lớn. Ridge giữ lại toàn bộ các biến trong mô hình nhưng co nhỏ hệ số về gần $0$, giúp mô hình ổn định rõ rệt trước đa cộng tuyến.

### 2. Hồi quy Lasso (phạt L1)

Lasso (Least Absolute Shrinkage and Selection Operator) thay tổng bình phương bằng tổng **giá trị tuyệt đối** của các hệ số góc:

$$\min_{\beta_0, \beta} \left\{ \sum_{i=1}^{n} \left(y_i - \beta_0 - \sum_{j=1}^{p} \beta_j x_{ij}\right)^2 + \alpha \sum_{j=1}^{p} \vert \beta_j \vert \right\}$$

Thay đổi nhỏ từ bình phương sang giá trị tuyệt đối tạo ra một tính chất rất mạnh: Lasso không chỉ co hệ số mà còn có thể **ép hệ số của các biến nhiễu hoặc ít đóng góp về đúng bằng $0$**. Nhờ vậy, Lasso đồng thời làm hai việc: điều chuẩn chống quá khớp và **chọn biến tự động dạng nhúng (embedded feature selection)** ngay trong quá trình huấn luyện.

Lưu ý rằng cả Ridge lẫn Lasso đều **không phạt hệ số chặn $\beta_0$**. Hệ số chặn chỉ dịch chuyển mặt bằng chung của dự báo $y$ (ví dụ mức giá nhà trung bình); phạt $\beta_0$ sẽ làm dự báo bị kéo lệch một cách vô lý về gốc $0$.

### 3. Vai trò của siêu tham số $\alpha$

Tham số $\alpha \ge 0$ điều khiển trực tiếp cường độ phạt và vị trí của mô hình trên trục đánh đổi chệch–phương sai:

* Khi $\alpha = 0$: số hạng phạt biến mất, cả Ridge và Lasso đều quay về đúng hồi quy OLS.
* Khi $\alpha$ tăng dần: mức phạt nặng hơn, các hệ số bị co sâu hơn về $0$; phương sai giảm xuống nhưng độ chệch tăng dần.
* Khi $\alpha \to \infty$: mọi hệ số góc $\beta_j$ bị ép về $0$, mô hình chỉ còn lại hệ số chặn $\beta_0 = \bar{y}$ (dự báo bằng trung bình), rơi vào trạng thái thiếu khớp (underfitting).

Một điểm rất dễ nhầm khi thực hành `scikit-learn`: trong `Ridge` và `Lasso`, **`alpha` càng lớn thì phạt càng mạnh**. Điều này **ngược chiều** với tham số `C` trong `LogisticRegression` (nơi $C$ là nghịch đảo cường độ phạt, tức $C$ càng nhỏ phạt càng mạnh).

### 4. Elastic Net: kết hợp L1 và L2

Trong trường hợp dữ liệu có một nhóm gồm nhiều biến tương quan rất chặt với nhau, Lasso thường có xu hướng chọn ngẫu nhiên một biến trong nhóm và loại thẳng các biến còn lại về $0$. **Elastic Net** khắc phục điểm này bằng cách kết hợp đồng thời cả hai loại phạt L1 và L2 trong hàm mục tiêu, dùng thêm tỷ lệ pha trộn $\rho \in [0, 1]$ (`l1_ratio` trong `scikit-learn`):

$$\min_{\beta_0, \beta} \left\{ \frac{1}{2n}\text{RSS} + \alpha \rho \sum_{j=1}^{p} \vert \beta_j \vert + \frac{\alpha(1 - \rho)}{2} \sum_{j=1}^{p} \beta_j^2 \right\}$$

Nhờ đó, Elastic Net vừa có khả năng loại bỏ biến nhiễu về $0$ như Lasso, vừa giữ được sự ổn định và chia sẻ trọng số cho nhóm biến đa cộng tuyến như Ridge.

| Tiêu chí | OLS (`LinearRegression`) | Ridge (`Ridge`) | Lasso (`Lasso`) | Elastic Net (`ElasticNet`) |
| --- | --- | --- | --- | --- |
| Dạng phạt | Không có | L2: $\sum \beta_j^2$ | L1: $\sum \vert \beta_j \vert$ | Kết hợp L1 và L2 |
| Đưa hệ số về đúng $0$? | Không | Không (chỉ co sát $0$) | Có (tự chọn biến) | Có |
| Xử lý đa cộng tuyến | Kém (hệ số bất ổn) | Rất tốt (chia sẻ trọng số) | Thường giữ 1 biến, bỏ biến kia | Tốt (ổn định theo nhóm) |
| Khi nào ưu tiên dùng | Ít biến, ít tương quan, làm mốc | Nhiều biến tương quan cần giữ đủ | Nhiều biến nhiễu, cần mô hình gọn | Nhiều biến vừa nhiễu vừa tương quan |

## Góc nhìn hình học: vì sao Lasso đưa hệ số về đúng 0 còn Ridge chỉ co


![Đường đồng mức sai số chạm vùng ràng buộc hình tròn và hình thoi](/notes/assets/img/khdl/ols-ridge-lasso-hinh-hoc.svg)
*Hình 2. Đường đồng mức sai số chạm hình tròn (Ridge) ở điểm có cả hai hệ số khác 0, còn chạm hình thoi (Lasso) ở góc nằm trên trục nên $\beta_1 = 0$.*
{: .text-center}


Nhiều người học thắc mắc: cả L2 và L1 đều phạt hệ số lớn, *tại sao chỉ có L1 (Lasso) mới tạo ra các hệ số bằng đúng $0$?* Câu trả lời sáng rõ nhất đến từ góc nhìn hình học.

Bài toán tối thiểu hóa $\text{RSS}$ cộng thêm phạt $\alpha$ hoàn toàn tương đương với bài toán tối ưu có ràng buộc ngân sách: tìm $(\beta_1, \beta_2)$ làm nhỏ nhất $\text{RSS}$ nhưng phải nằm trong một vùng cho phép có kích thước $t$ (trong đó $\alpha$ càng lớn thì vùng $t$ càng thu hẹp):

* Với **Ridge (L2):** vùng ràng buộc là $\beta_1^2 + \beta_2^2 \le t$ — một **hình tròn** (hình cầu ở không gian nhiều chiều) tâm tại gốc tọa độ.
* Với **Lasso (L1):** vùng ràng buộc là $\vert \beta_1 \vert + \vert \beta_2 \vert \le t$ — một **hình thoi** (hình đa diện chóp nhọn ở nhiều chiều) có các đỉnh nhọn nằm ngay trên các trục tọa độ.

Trong khi đó, trên mặt phẳng $(\beta_1, \beta_2)$, tập hợp các điểm cho cùng một mức sai số $\text{RSS}$ tạo thành các **đường đồng mức hình elip** đồng tâm xoay quanh điểm nghiệm không phạt $\hat{\beta}\_{\text{OLS}}$. Nghiệm của Ridge hay Lasso chính là **điểm chạm đầu tiên** khi các vòng elip từ $\hat{\beta}\_{\text{OLS}}$ nở rộng dần cho đến lúc tiếp xúc với biên của vùng ràng buộc.

* **Với hình tròn (Ridge):** Đường biên hình tròn trơn đều ở mọi hướng và không có góc nhọn. Do đó, vòng elip hầu như luôn chạm vào một điểm nằm trên cung tròn, nơi cả $\beta_1$ lẫn $\beta_2$ đều khác $0$. Hệ số bị kéo ngắn lại gần gốc tọa độ hơn so với $\hat{\beta}_{\text{OLS}}$, nhưng hầu như không bao giờ rơi trúng trục tọa độ để bằng đúng $0$.
* **Với hình thoi (Lasso):** Hình thoi có các đỉnh nhọn nhô ra nằm chính xác trên các trục tọa độ (chẳng hạn đỉnh $(0, t)$ có $\beta_1 = 0$, hoặc đỉnh $(t, 0)$ có $\beta_2 = 0$). Khi vòng elip mở rộng, xác suất nó va trúng ngay một đỉnh nhọn trước khi chạm vào cạnh phẳng là rất cao. Ở không gian nhiều chiều, số đỉnh và cạnh nằm trên các mặt phẳng tọa độ càng lớn, khiến Lasso dễ dàng triệt tiêu hàng loạt hệ số biến kém hữu ích về đúng $0$.

Hình tròn trơn nhẵn nên Ridge chỉ co mượt mọi hệ số; hình thoi có đỉnh nhọn nằm trên trục tọa độ nên Lasso cắt gọn hệ số về đúng $0$.
{: .notice--info}

## Vì sao phải chuẩn hóa trước khi điều chuẩn

Trong hồi quy OLS không phạt, việc bạn đo thu nhập bằng đồng hay bằng triệu đồng không hề làm thay đổi dự báo $\hat{y}$: nếu biến $x_j$ giảm đi $1.000$ lần, hệ số $\beta_j$ tự động tăng lên $1.000$ lần để tích $\beta_j x_j$ giữ nguyên.

Nhưng với Ridge và Lasso, tính bất biến theo đơn vị đo lập tức biến mất. Lý do là tổng phạt $\sum \beta_j^2$ hoặc $\sum \vert \beta_j \vert$ cộng trực tiếp độ lớn của các hệ số với nhau bằng cùng một hệ số $\alpha$. Giả sử $x_1$ là thu nhập tính bằng **đồng** (giá trị hàng chục triệu) còn $x_2$ là số năm kinh nghiệm (giá trị từ $1$ đến $30$). Dù hai biến quan trọng như nhau, hệ số tự nhiên của $x_1$ sẽ rất nhỏ (cỡ $10^{-6}$), còn hệ số của $x_2$ lại lớn hơn nhiều (cỡ hàng chục hoặc hàng trăm). Nếu không chuẩn hóa trước, mức phạt sẽ đánh rất nặng lên $x_2$ trong khi gần như bỏ qua $x_1$ chỉ vì khác biệt đơn vị ghi chép.

Vì vậy, **bắt buộc phải chuẩn hóa các biến đầu vào** (mặc định là `StandardScaler` đưa về trung bình $0$, độ lệch chuẩn $1$) trước khi đưa vào Ridge, Lasso hay Elastic Net. Đồng thời, để chống rò rỉ dữ liệu (data leakage), bước chuẩn hóa không bao giờ được chạy trên toàn bộ bảng dữ liệu trước khi chia tập huấn luyện–kiểm tra, mà phải đặt gọn bên trong `Pipeline` để chỉ học trung bình và độ lệch chuẩn trên phần huấn luyện của từng fold.

## Quy trình các bước áp dụng Ridge và Lasso


![Quy trình 5 bước áp dụng Ridge và Lasso](/notes/assets/img/khdl/ols-ridge-lasso-quy-trinh.svg)
*Hình 3. Quy trình 5 bước áp dụng Ridge và Lasso.*
{: .text-center}


Để triển khai hồi quy tuyến tính và điều chuẩn bài bản, tránh rò rỉ dữ liệu và chọn đúng mô hình, bạn nên tuân theo quy trình 5 bước sau:

1. **Chia tách dữ liệu và lập mốc so sánh:** Tách và niêm phong tập kiểm tra (ví dụ 20% dữ liệu) ngay từ đầu, chỉ dùng duy nhất một lần ở bước cuối. Trên tập huấn luyện, thiết lập hai mốc tham chiếu: mô hình cơ sở luôn đoán giá trị trung bình của $y_{\text{train}}$ và mô hình hồi quy OLS (`LinearRegression`).
2. **Xây dựng `Pipeline` chống rò rỉ:** Đóng gói tuần tự mọi bước tiền xử lý — điền khuyết (`SimpleImputer`), tạo biến đa thức nếu quan hệ có độ cong (`PolynomialFeatures(include_bias=False)` để tránh thừa cột hằng số), chuẩn hóa (`StandardScaler`) — nối tiếp với mô hình điều chuẩn. Nếu dùng chung một cấu trúc tiền xử lý cho nhiều mô hình khác nhau, hãy bọc bằng `clone()` để tránh mô hình chạy sau ghi đè tham số của mô hình trước.
3. **Chọn $\alpha$ bằng xác thực chéo (cross-validation):** Không chọn $\alpha$ theo cảm tính hay trên tập test. Hãy thiết lập một lưới $\alpha$ trải rộng theo thang lũy thừa của $10$ (chẳng hạn từ $10^{-3}$ đến $10^{3}$) và dò bằng `RidgeCV`, `LassoCV` hoặc `GridSearchCV` với `KFold`. Nếu muốn ưu tiên mô hình đơn giản hơn nữa (đặc biệt với Lasso để lọc biến gọn), có thể áp dụng quy tắc 1 độ lệch chuẩn: chọn $\alpha$ lớn nhất mà điểm kiểm định chéo vẫn nằm trong khoảng $1$ độ lệch chuẩn so với điểm tốt nhất.
4. **Kiểm tra rìa lưới và đánh giá đa chỉ tiêu:** Luôn đối chiếu xem `alpha` tối ưu có rơi sát đầu mút nhỏ nhất hay lớn nhất của lưới không; nếu có, hãy mở rộng lưới về phía đó rồi chạy lại. Khi so sánh OLS, Ridge và Lasso trên tập kiểm định chéo, đọc $R^2$ đi kèm với **RMSE** hoặc **MAE** (cùng đơn vị với $y$) để nắm rõ sai số thực tế.
5. **Huấn luyện lại và chấm test một lần:** Sau khi chốt mô hình và $\alpha$ tốt nhất từ kiểm định chéo, huấn luyện lại pipeline trên toàn bộ tập train và dự báo trên tập test đúng một lần duy nhất. Lưu ý rằng các hệ số từ Ridge và Lasso đã bị co lại nên không dùng để diễn giải nhân quả như hệ số không chệch; nếu mục tiêu là chọn biến bằng Lasso rồi diễn giải, bạn có thể giữ tập biến có hệ số khác $0$ để ước lượng lại mô hình tham chiếu riêng (như đã ôn ở chuyên đề lựa chọn biến).

`RidgeCV` và `LassoCV` tích hợp sẵn xác thực chéo ngay bên trong bộ ước lượng nên chạy rất nhanh (riêng `RidgeCV` mặc định còn hỗ trợ kiểm định Leave-One-Out hiệu quả). Dù dùng `RidgeCV`/`LassoCV` hay `GridSearchCV`, hãy luôn đặt chúng sau `StandardScaler` trong `Pipeline` và kiểm tra xem giá trị $\alpha$ tốt nhất có chạm rìa lưới hay không.
{: .notice--info}

## Đoạn code mẫu

Đoạn mã dưới đây tạo một bộ dữ liệu hồi quy tổng hợp có $15$ biến đầu vào khác hẳn đơn vị đo, trong đó có nhóm biến đa cộng tuyến chặt và nhiều biến nhiễu hoàn toàn không liên quan đến $y$. Sau đó, ta so sánh OLS, `RidgeCV` và `LassoCV` trong cùng một `Pipeline` chuẩn hóa.

~~~python
import numpy as np
from sklearn.linear_model import LassoCV, LinearRegression, RidgeCV
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.model_selection import KFold, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# 1. Tạo dữ liệu mô phỏng: biến có tín hiệu, biến đa cộng tuyến và biến nhiễu
rng = np.random.default_rng(42)
n_samples = 250

x1 = rng.normal(0, 1, n_samples)
x2 = x1 + rng.normal(0, 0.05, n_samples)     # Tương quan rất mạnh với x1
x3 = x1 * 0.9 + rng.normal(0, 0.08, n_samples)  # Đa cộng tuyến với x1, x2
x4 = rng.normal(0, 1, n_samples) * 1000      # Khác thang đo lớn gấp 1000 lần
x_noise = rng.normal(0, 1, size=(n_samples, 11))  # 11 biến nhiễu thuần túy

X = np.column_stack([x1, x2, x3, x4, x_noise])
y = 3.0 * x1 - 0.002 * x4 + rng.normal(0, 1.5, n_samples)

# 2. Tách tập train và niêm phong tập test
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42
)

# 3. Khai báo lưới alpha theo thang log và bộ chia CV thống nhất
alphas = np.logspace(-3, 3, 40)
cv = KFold(n_splits=5, shuffle=True, random_state=42)

models = {
    "OLS": make_pipeline(StandardScaler(), LinearRegression()),
    "RidgeCV": make_pipeline(StandardScaler(), RidgeCV(alphas=alphas, cv=cv)),
    "LassoCV": make_pipeline(
        StandardScaler(), LassoCV(alphas=alphas, cv=cv, random_state=42)
    ),
}

# 4. Huấn luyện trên train và đối chiếu kết quả trên test
for name, pipe in models.items():
    pipe.fit(X_train, y_train)
    y_pred = pipe.predict(X_test)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)

    est = pipe[-1]
    alpha_info = f", alpha={est.alpha_:.4f}" if hasattr(est, "alpha_") else ""
    n_zero = int(np.sum(np.isclose(est.coef_, 0.0)))
    print(f"{name:8s} | RMSE={rmse:.3f} | R2={r2:.3f} | Hệ số bằng 0: {n_zero:2d}/15{alpha_info}")
~~~

Khi chạy đoạn mã trên, bạn sẽ quan sát rõ ba hiện tượng: OLS bị các biến nhiễu và đa cộng tuyến kéo sai số ngoài mẫu lên cao; `RidgeCV` giữ nguyên $0/15$ hệ số bằng $0$ nhưng co các trọng số lại giúp RMSE giảm rõ rệt; còn `LassoCV` tự động đưa phần lớn trong số 11 biến nhiễu về đúng $0$ trong khi vẫn cải thiện mạnh độ chính xác dự báo.

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/ols-ridge-lasso/mo-phong/" title="Mô phỏng OLS, Ridge và Lasso" loading="lazy" style="width:100%;height:660px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/ols-ridge-lasso/mo-phong/){: target="_blank"}
{% raw %}

## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Từ góc nhìn hình học, vì sao Lasso (phạt L1) có thể đưa hệ số của biến nhiễu về đúng bằng $0$ còn Ridge (phạt L2) chỉ co hệ số lại gần $0$?</summary>

Vùng ràng buộc của Ridge ($\sum \beta_j^2 \le t$) có dạng hình tròn (hình cầu) trơn nhẵn không có góc nhọn, nên các đường đồng mức elip của hàm sai số $\text{RSS}$ hầu như luôn chạm vào một điểm trên cung tròn nơi các hệ số đều khác $0$. Ngược lại, vùng ràng buộc của Lasso ($\sum \vert \beta_j \vert \le t$) có dạng hình thoi với các đỉnh nhọn nằm trực tiếp trên các trục tọa độ; khi đường elip nở rộng, nó rất dễ chạm trúng ngay một đỉnh nhọn, làm cho tọa độ ứng với biến còn lại bằng chính xác $0$.

</details>

<details markdown="1">
<summary>Câu hỏi: Chuyện gì sẽ xảy ra nếu bạn chạy Ridge hoặc Lasso trực tiếp lên dữ liệu có biến thu nhập đo bằng đồng và biến tuổi đo bằng năm mà quên bước chuẩn hóa?</summary>

Mức phạt L2 và L1 cộng trực tiếp độ lớn của các hệ số $\beta_j$ bằng cùng một tham số $\alpha$. Do biến thu nhập tính bằng đồng có giá trị số rất lớn nên hệ số tự nhiên của nó rất nhỏ, còn biến tuổi có giá trị nhỏ nên hệ số lớn hơn nhiều lần. Nếu không chuẩn hóa bằng `StandardScaler` trước, thuật toán sẽ phạt rất nặng và co mạnh hệ số của biến tuổi trong khi gần như không phạt biến thu nhập, làm sai lệch hoàn toàn kết quả điều chuẩn chỉ vì sự khác biệt đơn vị đo.

</details>

<details markdown="1">
<summary>Câu hỏi: Khi dò tham số cho Ridge trên lưới $\alpha \in \{0{,}01;\; 0{,}1;\; 1;\; 10;\; 100\}$ và nhận được $\alpha$ tốt nhất là $0{,}01$, bạn nên xử lý thế nào? Ngoài ra, chiều tác động của $\alpha$ khác gì với tham số `C` trong `LogisticRegression`?</summary>

Vì $\alpha = 0{,}01$ nằm ngay sát rìa nhỏ nhất của lưới thử, bạn nên mở rộng lưới về phía các giá trị nhỏ hơn (chẳng hạn thêm $0{,}001$ và $0{,}0001$) rồi chạy kiểm định chéo lại để chắc chắn không bỏ sót điểm tối ưu thực sự. Về chiều tác động, trong `Ridge` và `Lasso`, $\alpha$ càng lớn thì mức phạt càng mạnh; ngược lại, trong `LogisticRegression`, `C` là nghịch đảo của độ mạnh phạt nên `C` càng nhỏ thì phạt mới càng mạnh.

</details>

## Tóm lại

1. **Giới hạn của OLS:** Hồi quy OLS tối thiểu hóa $\text{RSS}$ rất tốt khi ít biến và ít tương quan, nhưng khi gặp đa cộng tuyến hoặc nhiều biến nhiễu, các hệ số dễ phình to, bất ổn và gây quá khớp nặng ngoài mẫu.
2. **Ridge (L2) vs. Lasso (L1):** Ridge phạt theo $\sum \beta_j^2$ (vùng hình tròn) nên giữ lại tất cả biến và co mượt hệ số để ổn định đa cộng tuyến; Lasso phạt theo $\sum \vert \beta_j \vert$ (vùng hình thoi có đỉnh nhọn trên trục) nên có khả năng đưa hệ số biến nhiễu về đúng $0$ để tự động lọc biến; Elastic Net kết hợp cả hai khi vừa cần lọc biến vừa có nhóm biến tương quan mạnh.
3. **Vai trò của $\alpha$:** Tham số $\alpha \ge 0$ điều khiển sự đánh đổi chệch–phương sai ($\alpha = 0$ là OLS, $\alpha$ tăng làm giảm phương sai và tăng độ chệch) và ngược chiều với `C` trong `LogisticRegression`.
4. **Chuẩn hóa và chống rò rỉ:** Bắt buộc chuẩn hóa biến đầu vào bằng `StandardScaler` bên trong `Pipeline` trước khi điều chuẩn để mức phạt công bằng giữa các biến và không gây rò rỉ thông tin giữa các fold.
5. **Chọn $\alpha$ bằng xác thực chéo:** Luôn dùng `RidgeCV`, `LassoCV` hoặc `GridSearchCV` với lưới thang log trên tập huấn luyện, mở rộng lưới nếu nghiệm chạm rìa, đọc $R^2$ kèm RMSE/MAE và chỉ chấm tập test duy nhất một lần sau cùng.
{% endraw %}
