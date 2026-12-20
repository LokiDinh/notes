---
title: "Chuyên đề 4 · Xác thực chéo (k-fold, Stratified) và random_state"
excerpt: "Vì sao một lần chia train/test cho điểm không đáng tin; cơ chế k-fold và cách đọc trung bình ± độ lệch chuẩn; chọn k; Stratified k-fold cho dữ liệu lệch lớp; random_state để tái lập chứ không chọn seed cho đẹp; quy trình chọn mô hình bằng CV rồi chấm test một lần. Kèm mô phỏng tương tác."
permalink: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/xac-thuc-cheo/
tags:
  - chuyên đề KHDL
  - Khoa học dữ liệu ứng dụng
  - xác thực chéo
  - cross-validation
  - k-fold
  - Stratified k-fold
  - random_state
  - holdout
  - tập validation
  - tập test
  - mất cân bằng lớp
  - tái lập kết quả
  - TimeSeriesSplit
  - GroupKFold
  - chọn siêu tham số
chuyen_de_stt: 4
ban_nhap: true
mathjax: true
toc: true
toc_label: "Trong bài"
toc_sticky: true
---

[‹ Khoa học dữ liệu ứng dụng](/notes/thong-ke-kinh-te/khdl-ung-dung/)

**Bản nháp:** bài do AI soạn từ tài liệu bài giảng môn Khoa học dữ liệu ứng dụng, chưa được duyệt. Chuyên đề 4/22, chặng 1 (nền tảng và chống bẫy), liên quan Buổi 1, 4, 5, 6, 10.
{: .notice--warning}

{% raw %}
## Vì sao một lần chia train/test duy nhất cho điểm không đáng tin?

Đánh giá mô hình trên chính dữ liệu mà nó vừa học là sai lầm cơ bản nhất trong học máy: một mô hình phức tạp có thể "học thuộc lòng" cả nhiễu ngẫu nhiên để đạt điểm gần tuyệt đối trên tập huấn luyện, nhưng lại dự báo kém trên dữ liệu mới. Vì vậy, nguyên tắc cốt lõi là phải chấm điểm mô hình trên dữ liệu chưa từng xuất hiện khi huấn luyện.

Tuy nhiên, chỉ tách dữ liệu một lần duy nhất thành tập huấn luyện (train) và tập kiểm tra (test) vẫn chưa đủ để tin vào con số kết quả. Lý do nằm ở tính may rủi của mẫu ngẫu nhiên: điểm số thu được phụ thuộc mạnh vào việc những quan sát "dễ đoán" hay "khó đoán" (hoặc ngoại lai) vô tình rơi vào tập kiểm tra. Trong thí nghiệm ở Buổi 4 trên bộ dữ liệu 300 quan sát (tách 20% làm tập kiểm tra), khi lặp lại việc tách ngẫu nhiên 300 lần khác nhau với cùng một mô hình, hệ số $R^2$ dao động quanh trung bình $0{,}730$ với độ lệch chuẩn lên tới $0{,}067$. Nói cách khác, chỉ cần đổi cách cắt dữ liệu, cùng một mô hình có thể trông rất xuất sắc ở lần chạy này nhưng lại tầm thường ở lần chạy khác. Nếu dựa vào một lần chia duy nhất để kết luận mô hình A giỏi hơn mô hình B, rất có thể bạn chỉ đang ghi nhận sự may rủi của phép chia.

## Phương pháp Holdout và hai hạn chế cốt lõi

Cách chia dữ liệu một lần thành tập huấn luyện (thường 70%–80%) và tập kiểm định giữ lại (20%–30%) được gọi là phương pháp **holdout**. Holdout đơn giản và chạy rất nhanh, nhưng khi dùng để so sánh mô hình hoặc chọn siêu tham số, nó bộc lộ hai hạn chế lớn:

* **Phương sai ước lượng cao:** Khi cỡ mẫu nhỏ hoặc trung bình, tập giữ lại chỉ chứa một số lượng quan sát hạn chế. Một vài điểm dữ liệu bất thường rơi vào tập này có thể kéo điểm đánh giá lên hoặc xuống đáng kể, khiến thước đo hiệu năng thiếu ổn định.
* **Lãng phí dữ liệu và rò rỉ do chọn lựa:** Phần dữ liệu giữ lại không được dùng để mô hình học quy luật, trong khi phần dùng để học lại không đóng góp vào việc đo sai số ngoài mẫu. Nguy hiểm hơn, nếu bạn chạy thử hàng chục cấu hình mô hình trên cùng một tập holdout rồi chọn cấu hình có điểm cao nhất, mô hình đó sẽ dần "khớp" vào chính đặc thù ngẫu nhiên của tập holdout, làm điểm đánh giá trở nên lạc quan giả tạo.

Để khắc phục cả hai điểm yếu này mà vẫn giữ được tính trung thực của đánh giá ngoài mẫu, ta cần đến **xác thực chéo (cross-validation – CV)**.

## Cơ chế xác thực chéo k-fold và cách đọc điểm

![So sánh một lần chia holdout 80/20 với xác thực chéo 5-fold](/notes/assets/img/khdl/xac-thuc-cheo-holdout-kfold.svg)
*Hình 1. Holdout chỉ cho một điểm số; 5-fold xoay vòng phần validation để mỗi quan sát được kiểm định đúng một lần, rồi báo trung bình ± độ lệch chuẩn.*
{: .text-center}


Thay vì đặt cược vào một lần cắt duy nhất, xác thực chéo $k$-fold tận dụng toàn bộ tập huấn luyện (sau khi đã tách và khóa riêng tập test cuối cùng) để mọi quan sát đều vừa được tham gia huấn luyện, vừa được chấm điểm ngoài mẫu đúng một lần.

Cơ chế thực hiện gồm bốn bước:

1. Chia tập huấn luyện thành $k$ phần (gọi là $k$ **fold**) có kích thước xấp xỉ bằng nhau.
2. Ở vòng lặp thứ $i$ ($i = 1, \dots, k$), giữ riêng fold $i$ làm tập kiểm định (validation), dùng $k - 1$ fold còn lại để huấn luyện trọn vẹn pipeline (từ tiền xử lý đến mô hình).
3. Chấm điểm mô hình trên fold $i$ theo chỉ tiêu đã chọn (như $R^2$, MAE hay ROC-AUC) để thu được điểm $s_i$.
4. Lặp lại đủ $k$ vòng rồi tổng hợp $k$ điểm số $s_1, s_2, \dots, s_k$.

Khi đọc kết quả xác thực chéo, tuyệt đối không chỉ nhìn một con số trung bình đơn lẻ. Bạn phải luôn đọc song hành **trung bình** ($\bar{s}$) và **độ lệch chuẩn** ($\hat{\sigma}_s$) giữa các fold:

$$\bar{s} = \frac{1}{k}\sum_{i=1}^{k} s_i, \qquad \hat{\sigma}_s = \sqrt{\frac{1}{k}\sum_{i=1}^{k}(s_i - \bar{s})^2}$$

Trung bình cho biết mức hiệu năng kỳ vọng, còn độ lệch chuẩn cho biết hiệu năng đó dao động mạnh hay ổn định khi dữ liệu thay đổi. Khi so sánh hai mô hình A và B, bắt buộc phải chạy cả hai trên **cùng một bộ chia fold** để loại bỏ nhiễu từ cách chia. Lúc này, ta xét hiệu điểm từng fold $d_i = s_i^{(B)} - s_i^{(A)}$. Theo quy tắc kinh nghiệm trong bài giảng, một mô hình phức tạp hơn chỉ thực sự "xứng đáng" vượt trội khi mức cải thiện trung bình lớn hơn độ dao động giữa các fold, chẳng hạn $\vert\bar{d}\vert > \hat{\sigma}_d$ (và với ROC-AUC thường đòi hỏi $\vert\bar{d}\vert \ge 0{,}005$).

Mỗi vòng $k$-fold không chỉ giúp ước lượng trung bình đáng tin hơn mà còn cho bạn thước đo độ bất định. Hai mô hình có AUC trung bình lần lượt là $0{,}742 \pm 0{,}015$ và $0{,}745 \pm 0{,}015$ thực chất không có khác biệt rõ rệt; mức chênh $0{,}003$ nằm gọn trong biên độ dao động tự nhiên giữa các fold.
{: .notice--info}

## Chọn giá trị k: 5 hay 10 và đánh đổi chệch – phương sai

Câu hỏi thực hành đầu tiên khi dùng $k$-fold là nên chọn $k$ bằng bao nhiêu. Lựa chọn $k$ trực tiếp chi phối ba yếu tố: thời gian tính toán, độ chệch (bias) và phương sai (variance) của ước lượng sai số ngoài mẫu.

* **Chi phí tính toán:** Toàn bộ pipeline phải huấn luyện lại $k$ lần. Do đó, $k = 10$ tốn thời gian gấp đôi $k = 5$. Khi kết hợp với tìm kiếm lưới siêu tham số (ví dụ 20 cấu hình), việc tăng $k$ làm tổng số lần huấn luyện tăng theo cấp số nhân.
* **Độ chệch của ước lượng:** Ở mỗi vòng, mô hình chỉ được học trên tỷ lệ $\frac{k - 1}{k}$ của tập huấn luyện. Nếu $k$ quá nhỏ (ví dụ $k = 2$), mô hình mỗi vòng chỉ học trên 50% dữ liệu nên thường yếu hơn mô hình cuối cùng học trên 100% tập train; kết quả là điểm CV bị chệch theo hướng bi quan (đánh giá thấp hơn năng lực thật). Khi $k$ tăng lên $5$ (học 80%), $10$ (học 90%) hoặc cực đoan nhất là **Leave-One-Out** ($k = n$, mỗi vòng chỉ giữ lại 1 quan sát), độ chệch giảm dần về gần 0.
* **Phương sai của ước lượng:** Ngược lại, khi $k$ tiến gần về $n$ (như Leave-One-Out), các tập huấn luyện ở từng vòng gần như giống hệt nhau (chỉ khác nhau 1 dòng dữ liệu). Vì các mô hình huấn luyện ra tương quan rất mạnh với nhau, trung bình của $n$ điểm số có tương quan cao lại có phương sai lớn hơn so với trường hợp các fold ít chồng lấn hơn, đồng thời mỗi tập kiểm định chỉ có 1 điểm nên rất nhạy với ngoại lai.

Trên thực tế, **$k = 5$ và $k = 10$** là hai mốc chuẩn được chứng minh cân bằng tốt giữa độ chệch, phương sai và chi phí chạy. Khi dữ liệu lớn hoặc cần tinh chỉnh nhiều thuật toán nặng (như Random Forest, Boosting hay MLP), $k = 5$ là lựa chọn hợp lý. Khi dữ liệu nhỏ, $k = 10$ giúp mỗi vòng giữ lại nhiều dữ liệu học hơn; nếu muốn giảm thêm độ dao động do một cách chia ngẫu nhiên, bạn có thể dùng `RepeatedKFold` (ví dụ 5 fold lặp lại 5 lần với các cách xáo trộn khác nhau để lấy trung bình trên 25 điểm).

## Stratified k-fold cho dữ liệu mất cân bằng lớp

![Số ca vỡ nợ trong từng fold khi chia KFold và StratifiedKFold](/notes/assets/img/khdl/xac-thuc-cheo-stratified.svg)
*Hình 2. Với 10% vỡ nợ, KFold có thể tạo fold không có ca vỡ nợ nào; StratifiedKFold giữ số ca vỡ nợ đều ở mọi fold.*
{: .text-center}


Với bài toán hồi quy (biến mục tiêu $y$ liên tục), chia ngẫu nhiên đều bằng `KFold(shuffle=True)` thường đáp ứng tốt. Nhưng với bài toán **phân loại có dữ liệu lệch lớp** — chẳng hạn dự báo vỡ nợ tín dụng với tỷ lệ vỡ nợ chỉ chiếm 10% (hoặc 22% trong tập dữ liệu tín dụng của môn học) — việc chia ngẫu nhiên thuần túy tiềm ẩn rủi ro lớn.

Hãy hình dung một tập huấn luyện gồm 200 khách hàng, trong đó có đúng 20 khách vỡ nợ (10%). Nếu chia ngẫu nhiên thành 5 fold (mỗi fold 40 khách), xác suất để các fold nhận số ca vỡ nợ lệch nhau rất cao: có fold nhận 8 ca (20%), nhưng có fold chỉ nhận 1 ca (2,5%), thậm chí 0 ca. Hệ quả là:

1. Tập huấn luyện và tập kiểm định ở từng vòng không còn đại diện cho phân phối lớp của tổng thể.
2. Điểm đánh giá dao động bất thường giữa các fold chỉ vì tỷ lệ lớp thay đổi. Tệ hơn, nếu một fold không chứa bất kỳ ca dương tính nào, các thước đo xếp hạng như ROC-AUC sẽ không thể tính được.

**Stratified k-fold (xác thực chéo phân tầng)** giải quyết tận gốc vấn đề này bằng cách chia riêng từng lớp thành $k$ phần bằng nhau rồi ghép lại. Nhờ vậy, mọi fold đều bảo toàn đúng tỷ lệ lớp của tập gốc (mỗi fold đều xấp xỉ 10% vỡ nợ và 90% không vỡ nợ). Cùng logic đó, ngay từ bước tách train/test ban đầu, bạn luôn phải bật `stratify=y` trong hàm `train_test_split`.

Với bài toán phân loại, hãy coi `StratifiedKFold` là lựa chọn mặc định thay cho `KFold`. Đồng thời, nếu bạn có áp dụng kỹ thuật xử lý mất cân bằng lớp như lấy mẫu lại (oversampling/SMOTE) hay chuẩn hóa dữ liệu, toàn bộ các bước đó bắt buộc phải nằm trong `Pipeline` để chỉ học trên $k - 1$ fold huấn luyện của từng vòng, tuyệt đối không làm trước khi chia fold.
{: .notice--info}

## random_state, tái lập kết quả và vì sao không được chọn seed cho đẹp

Trong quy trình học máy, yếu tố ngẫu nhiên xuất hiện ở nhiều khâu: xáo trộn dữ liệu trước khi chia train/test, chia fold (`shuffle=True`), lấy mẫu bootstrap và chọn biến trong Random Forest, hay khởi tạo trọng số ban đầu và thứ tự đọc mini-batch trong mạng nơ-ron (MLP). Nếu không cố định nguồn ngẫu nhiên, hai lần chạy cùng một đoạn mã sẽ cho hai kết quả khác nhau, gây khó khăn cho việc kiểm chứng, gỡ lỗi và báo cáo khoa học.

Tham số `random_state` cung cấp một **hạt giống (seed)** cố định cho bộ sinh số giả ngẫu nhiên, đảm bảo tính **tái lập kết quả (reproducibility)**: bất kỳ ai chạy lại mã nguồn với cùng `random_state` và phiên bản thư viện đều nhận được đúng tập chia và đúng con số như bạn. Một chi tiết kỹ thuật cần lưu ý trong scikit-learn: với `KFold` và `StratifiedKFold`, tham số `random_state` chỉ có hiệu lực khi `shuffle=True`; nếu để `shuffle=False` (mặc định) mà vẫn truyền `random_state`, thư viện sẽ báo lỗi `ValueError`.

Tuy nhiên, cố định `random_state` chỉ giúp tái lập, **không làm kết quả đáng tin cậy hơn**. Một sai lầm nghiêm trọng về mặt phương pháp luận là thử nhiều giá trị `random_state` (ví dụ 0, 1, 7, 42, 99) rồi giữ lại hạt giống nào cho điểm cao nhất. Hành động "chọn seed cho đẹp" thực chất là dùng tập kiểm tra (hoặc tập kiểm định) để tối ưu hóa trên nhiễu ngẫu nhiên — con số đẹp đó không đại diện cho hiệu năng thật khi triển khai ngoài thực tế.

Cách làm chuẩn mực gồm hai nguyên tắc:

* Đặt `random_state` **một lần duy nhất trước khi xem kết quả** (ví dụ `42` cho phép chia train/test).
* Với các mô hình có tính ngẫu nhiên nội tại cao (như MLP ở Buổi 10, nơi đổi 10 hạt giống làm AUC kiểm định dao động từ $0{,}745$ đến $0{,}765$), bạn nên chạy thử nhiều hạt giống khác nhau để **kiểm tra độ ổn định** và báo cáo trung bình cùng biên độ dao động, thay vì chọn ra hạt giống đẹp nhất.

## Quy trình dùng CV để chọn mô hình và chấm test đúng một lần

![Lược đồ quy trình dùng xác thực chéo để chọn mô hình rồi chấm test một lần](/notes/assets/img/khdl/xac-thuc-cheo-quy-trinh.svg)
*Hình 3. Quy trình: giữ riêng tập test, cố định random_state, so sánh bằng CV trên train, huấn luyện lại rồi chấm test đúng một lần.*
{: .text-center}


Xác thực chéo phát huy giá trị cao nhất khi được đặt đúng vị trí trong quy trình đánh giá kỷ luật (tương ứng khung 7 bước của môn học). Mục tiêu của quy trình này là ngăn tập test bị "nhìn trộm" trong lúc lựa chọn mô hình, siêu tham số hay ngưỡng phân loại:

1. **Tách và khóa tập test ngay từ đầu:** Chia dữ liệu thành tập train (ví dụ 80%) và tập test (20%), có `stratify=y` nếu là bài toán phân loại. Từ thời điểm này, khóa chặt `X_test` và `y_test`, không dùng chúng cho bất kỳ quyết định nào.
2. **Đóng gói tiền xử lý vào Pipeline:** Đưa điền giá trị thiếu, chuẩn hóa, mã hóa biến phân loại, chọn biến hay lấy mẫu lại vào cùng một `Pipeline` (dùng `clone()` nếu tái sử dụng bộ tiền xử lý cho nhiều mô hình). Nhờ vậy, ở mỗi vòng CV, mọi tham số tiền xử lý chỉ được học từ phần train của fold đó.
3. **So sánh các mô hình bằng CV trên cùng bộ fold:** Khởi tạo một đối tượng `cv` cố định (`KFold` hoặc `StratifiedKFold`). Đánh giá mô hình cơ sở (`DummyRegressor` / `DummyClassifier`) và các mô hình ứng viên trên cùng bộ `cv`, cùng chỉ tiêu phù hợp với bài toán.
4. **Tinh chỉnh siêu tham số và chọn ngưỡng trong tập train:** Dùng `GridSearchCV` với cùng bộ `cv` để dò siêu tham số cho các mô hình triển vọng (nếu giá trị tốt nhất rơi vào biên của lưới thử, cần mở rộng lưới). Với bài toán phân loại nhạy cảm chi phí, chọn ngưỡng tối ưu trên dự báo ngoài mẫu (out-of-fold) của tập train, không chọn trên tập test.
5. **Huấn luyện lại và chấm test đúng một lần:** Sau khi đã chốt hoàn toàn mô hình, siêu tham số và ngưỡng, huấn luyện lại mô hình đã chọn trên toàn bộ tập train, rồi dự báo và chấm trên tập test **đúng một lần duy nhất**. Báo cáo điểm test song song với điểm CV và khoảng dao động (như khoảng bootstrap), tuyệt đối không quay lại chỉnh mô hình rồi chấm test lần hai.

## Lưu ý nhanh về dữ liệu chuỗi thời gian và dữ liệu theo nhóm

![TimeSeriesSplit với cửa sổ train mở rộng dần và validation luôn nằm sau](/notes/assets/img/khdl/xac-thuc-cheo-time-series.svg)
*Hình 4. TimeSeriesSplit: train mở rộng dần theo thời gian, validation luôn nằm sau train để không dùng tương lai dự báo quá khứ.*
{: .text-center}


Cả `KFold` lẫn `StratifiedKFold` đều dựa trên một giả định ngầm: các dòng dữ liệu độc lập với nhau. Khi dữ liệu có cấu trúc thời gian hoặc cấu trúc nhóm, việc xáo trộn ngẫu nhiên sẽ phá vỡ cấu trúc này và gây ra rò rỉ dữ liệu nghiêm trọng.

* **Dữ liệu chuỗi thời gian (`TimeSeriesSplit`):** Khi dự báo doanh thu, nhu cầu hay rủi ro theo thời gian, ta chỉ được dùng quá khứ để dự báo tương lai. Nếu dùng `KFold(shuffle=True)`, mô hình có thể học dữ liệu tháng 12 để dự đoán tháng 10 — điều bất khả thi ngoài đời thực. `TimeSeriesSplit` giữ nguyên thứ tự thời gian: tập huấn luyện luôn đi trước tập kiểm định và mở rộng dần qua từng vòng chia.
* **Dữ liệu có cấu trúc nhóm (`GroupKFold`):** Khi một thực thể xuất hiện ở nhiều dòng — chẳng hạn nhiều giao dịch của cùng một khách hàng, nhiều lần tái khám của cùng một bệnh nhân, hoặc nhiều sản phẩm trong cùng một cửa hàng — việc chia ngẫu nhiên sẽ khiến cùng một khách hàng nằm ở cả tập train lẫn tập validation. Mô hình khi đó dễ đạt điểm cao nhờ "nhớ mặt" khách cũ thay vì học quy luật áp dụng cho khách mới. `GroupKFold` (hoặc `StratifiedGroupKFold` khi vừa có nhóm vừa mất cân bằng lớp) đảm bảo toàn bộ quan sát thuộc cùng một nhóm chỉ nằm ở đúng một fold, bằng cách truyền thêm tham số `groups=...` khi gọi `cross_val_score`.

## Đoạn code mẫu

Đoạn mã dưới đây tạo một bộ dữ liệu phân loại giả lập gồm 300 quan sát với tỷ lệ vỡ nợ đúng 10%, sau đó so sánh `KFold` thường với `StratifiedKFold` (cùng $k = 5$, `shuffle=True`, `random_state=42`) thông qua một `Pipeline` gồm chuẩn hóa và hồi quy Logistic. Hãy chú ý sự khác biệt về độ ổn định của tỷ lệ lớp ở từng fold và độ lệch chuẩn của điểm ROC-AUC.

~~~python
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import KFold, StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# 1. Tạo dữ liệu giả lập: 300 hồ sơ, 10% vỡ nợ (y = 1)
X, y = make_classification(
    n_samples=300,
    n_features=10,
    n_informative=5,
    class_sep=0.8,
    weights=[0.90, 0.10],
    flip_y=0.0,
    random_state=42,
)

# 2. Dựng pipeline để chuẩn hóa chỉ học trong từng fold
pipe = make_pipeline(
    StandardScaler(),
    LogisticRegression(max_iter=1000),
)

# 3. So sánh KFold thường và StratifiedKFold trên cùng seed
bo_chia = [
    ("KFold thường", KFold(n_splits=5, shuffle=True, random_state=42)),
    ("StratifiedKFold", StratifiedKFold(n_splits=5, shuffle=True, random_state=42)),
]

for ten, cv in bo_chia:
    ty_le_fold = [y[val_idx].mean() for _, val_idx in cv.split(X, y)]
    diem_auc = cross_val_score(pipe, X, y, cv=cv, scoring="roc_auc")

    chuoi_ty_le = ", ".join(f"{r:.1%}" for r in ty_le_fold)
    print(f"{ten}:")
    print(f"  Tỷ lệ vỡ nợ từng fold : [{chuoi_ty_le}]")
    print(f"  ROC-AUC (TB ± ĐLC)    : {diem_auc.mean():.3f} ± {diem_auc.std():.3f}\n")
~~~

Khi chạy đoạn mã này, bạn sẽ thấy ở `KFold` thường, tỷ lệ vỡ nợ giữa các fold nhảy lên xuống khá mạnh quanh mức 10% (có fold rất ít ca dương tính, có fold lại nhiều gấp đôi), kéo theo độ lệch chuẩn AUC rộng hơn. Trong khi đó, `StratifiedKFold` giữ tỷ lệ vỡ nợ ở tất cả 5 fold đều đặn đúng bằng 10,0%, giúp ước lượng ROC-AUC ổn định và đáng tin cậy hơn.

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/xac-thuc-cheo/mo-phong/" title="Mô phỏng xác thực chéo k-fold và Stratified" loading="lazy" style="width:100%;height:780px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/xac-thuc-cheo/mo-phong/){: target="_blank"}
{% raw %}
## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi 1: Tại sao khi dữ liệu phân loại có 10% lớp vỡ nợ, dùng KFold thông thường lại nguy hiểm hơn StratifiedKFold?</summary>

Khi chia ngẫu nhiên thuần túy bằng `KFold`, tỷ lệ lớp vỡ nợ có thể phân bổ rất không đều giữa các fold (đặc biệt khi cỡ mẫu nhỏ hoặc trung bình).

Điều này gây ra hai vấn đề: một số fold có phân phối lớp lệch xa tổng thể làm điểm đánh giá dao động mạnh và kém tin cậy; trong trường hợp xấu nhất, một fold có thể không chứa ca vỡ nợ nào khiến các chỉ tiêu như ROC-AUC hay Recall không tính được. `StratifiedKFold` khắc phục bằng cách giữ nguyên tỷ lệ 10% vỡ nợ ở mọi fold.

</details>

<details markdown="1">
<summary>Câu hỏi 2: Bạn thử 15 giá trị random_state khác nhau cho train_test_split và thấy random_state=7 cho điểm AUC cao nhất trên tập test. Có nên chọn random_state=7 để đưa vào báo cáo không?</summary>

Không nên. Việc thử nhiều `random_state` rồi chọn hạt giống cho điểm test cao nhất là hành vi "chọn seed cho đẹp", thực chất là tối ưu hóa trên nhiễu ngẫu nhiên và gián tiếp dùng tập test để lựa chọn.

Con số AUC cao đó chỉ phản ánh một phép chia may mắn chứ không phải năng lực dự báo thật trên dữ liệu mới. Nguyên tắc đúng là cố định `random_state` một lần trước khi nhìn kết quả, dùng xác thực chéo trên tập train để đánh giá và kiểm tra độ ổn định, sau đó chấm tập test đúng một lần.

</details>

<details markdown="1">
<summary>Câu hỏi 3: Bộ dữ liệu gồm 5.000 giao dịch thuộc 500 khách hàng (mỗi khách có khoảng 10 giao dịch), mục tiêu là dự báo khách hàng mới có gian lận hay không. Vì sao không nên dùng StratifiedKFold thông thường, và nên thay bằng gì?</summary>

Nếu dùng `StratifiedKFold` thông thường, các giao dịch của cùng một khách hàng có thể bị tách sang cả tập huấn luyện lẫn tập kiểm định trong cùng một vòng CV.

Khi đó, mô hình có thể đạt điểm cao giả tạo nhờ nhận diện đặc điểm riêng của khách hàng đã gặp thay vì học quy luật tổng quát cho khách hàng mới. Giải pháp đúng là dùng `GroupKFold` (hoặc `StratifiedGroupKFold` nếu tỷ lệ gian lận rất lệch) với `groups` là mã khách hàng để toàn bộ giao dịch của một khách nằm trọn trong cùng một fold.

</details>

## Tóm lại

Một lần chia train/test duy nhất luôn chịu ảnh hưởng của may rủi mẫu, nên xác thực chéo $k$-fold là công cụ nền tảng giúp vừa tận dụng tối đa dữ liệu huấn luyện, vừa đo được cả hiệu năng trung bình lẫn độ dao động giữa các fold. Khi làm việc với bài toán phân loại lệch lớp, hãy mặc định dùng `StratifiedKFold` (và `stratify=y` khi tách test); khi dữ liệu có thứ tự thời gian hoặc cấu trúc nhóm, hãy chuyển sang `TimeSeriesSplit` hoặc `GroupKFold`. Cuối cùng, hãy giữ kỷ luật quy trình: đặt mọi bước tiền xử lý vào `Pipeline`, cố định `random_state` trước khi xem kết quả để tái lập chứ không chọn seed cho đẹp, so sánh và tinh chỉnh trọn vẹn bằng CV trên tập train, rồi chỉ mở khóa tập test để chấm điểm đúng một lần sau cùng.
{% endraw %}
