---
title: "Chuyên đề 1 · Khám phá dữ liệu (EDA)"
excerpt: "Vì sao phải khám phá dữ liệu trước khi mô hình hóa: thống kê mô tả và giới hạn của con số (bộ tứ Anscombe), cách đọc histogram, boxplot, scatter, heatmap, xử lý dữ liệu thiếu và ngoại lai mà không gây rò rỉ dữ liệu. Kèm mô phỏng tương tác."
permalink: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/kham-pha-du-lieu-eda/
tags:
  - chuyên đề KHDL
  - Khoa học dữ liệu ứng dụng
  - EDA
  - khám phá dữ liệu
  - thống kê mô tả
  - bộ tứ Anscombe
  - histogram
  - boxplot
  - biểu đồ phân tán
  - ma trận tương quan
  - ngoại lai
  - dữ liệu thiếu
  - rò rỉ dữ liệu
  - pandas
  - seaborn
chuyen_de_stt: 1
ban_nhap: true
mathjax: true
toc: true
toc_label: "Trong bài"
toc_sticky: true
---

[‹ Khoa học dữ liệu ứng dụng](/notes/thong-ke-kinh-te/khdl-ung-dung/)

**Bản nháp:** bài do AI soạn từ slide bài giảng môn Khoa học dữ liệu ứng dụng, chưa được duyệt. Chuyên đề 1/22, chặng 1 (nền tảng và chống bẫy), tương ứng Buổi 3.
{: .notice--warning}


{% raw %}
Trước khi chạy bất kỳ thuật toán học máy nào, cần trả lời một câu hỏi nền tảng: bộ dữ liệu này thực sự chứa gì? Khám phá dữ liệu (Exploratory Data Analysis, viết tắt EDA) là bước khảo sát dữ liệu bằng hai công cụ: con số tóm tắt và biểu đồ. Nếu bỏ qua bước này, mô hình dễ học sai vì ô thiếu, điểm ngoại lai hoặc các cột trùng thông tin.

Có thể hình dung EDA như việc bác sĩ khám tổng quát và đọc phim X-quang trước khi kê đơn. Hình ảnh này chỉ đúng một nửa: bác sĩ đi tới chẩn đoán, còn EDA chỉ giúp phát hiện vấn đề và đặt giả thuyết. EDA không thay được kiểm định thống kê, cũng không chứng minh được quan hệ nhân quả.

Một ví dụ gần với Marketing: trước khi chốt ngân sách theo "giá trị đơn trung bình" lấy từ hệ thống CRM, bạn mở dữ liệu ra xem. Bạn có thể thấy đơn đã hủy vẫn được tính, vài tài khoản bot đặt hàng trăm đơn, và một khách sỉ chiếm 20% doanh thu. Ba phát hiện đó đủ làm con số trung bình sai lệch, và chỉ EDA mới chỉ ra chúng.

## Vì sao cần EDA

Theo khung CRISP-DM hay quy trình năm bước của Kotu, khâu tốn thời gian nhất của một dự án thường không phải chạy thuật toán. Khâu tốn thời gian nhất là hiểu bài toán và chuẩn bị dữ liệu. EDA là cầu nối giữa câu hỏi quản lý và giai đoạn mô hình hóa, với bốn nhiệm vụ chính.

Thứ nhất, EDA giúp **hiểu bản chất dữ liệu**. Bạn cần biết giá trị điển hình của mỗi cột nằm ở đâu, dữ liệu trải rộng hay hẹp, có giá trị cực đoan hay không. Kiểu dữ liệu cũng cần kiểm tra ngay từ đầu, vì nó quyết định phép toán nào hợp lệ.

- Biến tỷ lệ (ratio), như thu nhập, có điểm 0 thật nên nói "gấp đôi" được.
- Biến định danh (nominal), như khu vực hay màu mắt, chỉ so sánh được "giống" hoặc "khác".
- Gom điểm số liên tục thành nhóm sẽ làm mất thông tin. Ngược lại, nhiều thuật toán không đọc được chữ nên cột phân loại phải được mã hóa thành số ở bước sau.

Thứ hai, EDA là cơ sở để **chuẩn bị dữ liệu**. Qua con số và biểu đồ, bạn phát hiện sớm ô thiếu, dòng trùng, lỗi nhập liệu và các cặp biến tương quan rất mạnh. Mỗi phát hiện ảnh hưởng tới một nhóm thuật toán khác nhau:

- kNN, Ridge, Lasso nhạy với chênh lệch thang đo, nên cần chuẩn hóa (xem chuyên đề 2).
- Hồi quy tuyến tính thông thường cho dự báo không đổi khi đổi thang đo. Tuy vậy, hệ số của nó dao động mạnh khi có đa cộng tuyến (multicollinearity), tức khi hai biến đầu vào mang gần như cùng một thông tin.

Thứ ba, EDA đôi khi **giải quyết luôn một phần bài toán**. Bộ dữ liệu Iris có 150 bông hoa thuộc 3 loài (*I. setosa*, *I. versicolor*, *I. virginica*), mỗi bông đo 4 kích thước bằng cm. Chỉ cần nhìn biểu đồ phân tán là thấy một quy tắc: bông nào có cánh hoa ngắn hơn 2,5 cm đều là *setosa*.

Thứ tư, EDA hỗ trợ **diễn giải kết quả mô hình**. Sau khi huấn luyện, các biểu đồ của EDA vẫn được dùng tiếp. Chúng giúp xem phân bố sai số, kiểm tra các cụm có tách nhau không, hay so hồ sơ từng nhóm khách hàng.

EDA không phải bước "vẽ cho đẹp". Đây là khâu soát lỗi giúp chọn đúng cách xử lý, tránh đưa dữ liệu bẩn vào mô hình. Đôi khi nó trả lời xong câu hỏi quản lý mà chưa cần thuật toán phức tạp.
{: .notice--info}

## Quy trình EDA theo bài giảng

Để không bỏ sót dấu hiệu quan trọng, bài giảng Buổi 3 đề xuất lộ trình 9 bước. Lộ trình đi từ dọn cấu trúc bảng, tới khảo sát từng biến, rồi mới tới quan hệ giữa hai biến và nhiều biến.

| Bước | Nội dung chính | Công cụ Python tiêu biểu | Câu hỏi cần trả lời |
| --- | --- | --- | --- |
| 1. Tổ chức dữ liệu | Đưa về bảng phẳng (mỗi dòng một quan sát, mỗi cột một thuộc tính), kiểm tra kiểu dữ liệu và ô thiếu | `pandas` (`read_csv`, `isna`, `dtypes`) | Dữ liệu đã gọn, đúng kiểu và sạch dòng trùng chưa? |
| 2. Điểm trung tâm | Tính trung bình, trung vị, yếu vị cho từng biến số | `pandas`, `numpy` (`mean`, `median`, `mode`) | Giá trị điển hình của biến là gì? |
| 3. Độ phân tán | Tính khoảng (range), phương sai, độ lệch chuẩn; so độ lệch chuẩn với trung bình | `pandas`, `numpy` (`std`, `min`, `max`) | Dữ liệu tụ quanh tâm hay trải rộng? |
| 4. Phân phối một biến | Vẽ histogram, biểu đồ phân phối; tách theo nhãn lớp nếu có | `matplotlib`, `seaborn`, `scipy` | Phân phối đối xứng, bị lệch hay có nhiều đỉnh? |
| 5. Bảng xoay (Pivot) | Tổng hợp trung bình, tần suất theo từng nhóm | `pandas` (`groupby`, `pivot_table`, `crosstab`) | Các nhóm khác nhau rõ ở biến nào? |
| 6. Kiểm tra ngoại lai | Dùng quy tắc 1,5 × IQR, boxplot hoặc scatterplot để soi điểm cực đoan | `pandas`, `seaborn` (`boxplot`) | Có điểm bất thường nào làm méo kết quả không? |
| 7. Quan hệ dạng số | Tính ma trận tương quan Pearson và vẽ bản đồ nhiệt | `pandas`, `seaborn` (`corr`, `heatmap`) | Cặp biến nào biến động cùng nhau? |
| 8. Quan hệ dạng hình | Vẽ ma trận phân tán để quét nhanh, rồi phóng to các cặp nổi bật | `matplotlib`, `seaborn` (`pairplot`, `scatter`) | Hình dạng quan hệ có khớp với hệ số tương quan không? |
| 9. Dữ liệu nhiều chiều | So các lớp trên mọi thuộc tính cùng lúc (trục song song, Andrews curves) | `pandas`, `matplotlib` | Thuộc tính nào tách các lớp tốt nhất? |

![Lược đồ quy trình 9 bước EDA](/notes/assets/img/khdl/eda-quy-trinh-9-buoc.svg)
*Hình 1. Lộ trình 9 bước khám phá dữ liệu: chuẩn bị → từng biến và nhóm → quan hệ giữa các biến.*
{: .text-center}

Lộ trình 9 bước là kim chỉ nam, không phải quy trình cứng. Tùy dữ liệu và mục tiêu, bạn có thể bỏ bước không cần hoặc đổi thứ tự. Điều cốt lõi là đặt câu hỏi trước khi gõ lệnh vẽ.

## Thống kê mô tả và giới hạn của con số (bộ tứ Anscombe)

Thống kê mô tả tóm tắt hàng nghìn dòng thành vài con số. Với một biến, ta thường xem ba khía cạnh. Bảng dưới giải nghĩa từng con số.

| Khía cạnh | Con số | Nghĩa là |
| --- | --- | --- |
| Tâm | Trung bình (mean) | Tổng chia số quan sát, như "chia đều cho tất cả" |
| Tâm | Trung vị (median) | Giá trị đứng giữa khi xếp từ nhỏ tới lớn, ít bị điểm cực đoan kéo |
| Tâm | Yếu vị (mode) | Giá trị xuất hiện nhiều lần nhất; có thể có nhiều yếu vị |
| Phân tán | Phương sai (variance) | Trung bình của bình phương khoảng cách tới trung bình; càng lớn càng trải rộng |
| Phân tán | Độ lệch chuẩn (standard deviation) | Căn bậc hai của phương sai, đo độ trải rộng theo đúng đơn vị gốc |
| Phân tán | Tứ phân vị Q1, Q3 và IQR | Q1, Q3 là mốc 25% và 75% khi xếp dữ liệu; IQR = Q3 − Q1 là độ rộng của nửa giữa |
| Hình dạng | Độ lệch (skewness) | Mức đuôi phân phối kéo dài về một phía |
| Hình dạng | Độ nhọn (kurtosis) | Mức đuôi dày, tức nhiều giá trị cực đoan |

Mỗi con số tóm tắt đều có điểm mù. Xét hai vùng khí hậu cùng có nhiệt độ trung bình khoảng 21°C. Ở sa mạc, nhiệt độ trong ngày dao động từ khoảng −1°C tới 43°C. Ở vùng nhiệt đới, nó chỉ dao động từ khoảng 16°C tới 27°C. Chỉ có trung bình thì chưa đủ để mô tả dữ liệu; phải có thêm độ phân tán.

Một cái bẫy khác là **trung bình gộp trên dữ liệu có nhiều nhóm**. Chiều dài cánh hoa trung bình của cả 150 bông Iris là 3,758 cm. Con số này không đại diện cho loài nào: *setosa* có cánh hoa trung bình chỉ khoảng 1,46 cm, còn hai loài kia dài hơn hẳn. Trong khi đó trung vị là 4,35 cm, còn yếu vị có hai giá trị 1,4 và 1,5 cm.

Khi ba con số tâm lệch nhau nhiều như vậy, đó là tín hiệu dữ liệu bị lệch, có ngoại lai, hoặc đang trộn nhiều nhóm.

Với hai biến, công cụ phổ biến nhất là hệ số tương quan Pearson ($r$). Hệ số này đo mức hai biến cùng tăng giảm theo một đường thẳng, nhận giá trị từ $-1$ tới $+1$. Giá trị $r$ càng gần $\pm 1$ thì quan hệ tuyến tính càng chặt; $r = 0$ nghĩa là không có quan hệ tuyến tính. Hệ số $r$ có hai giới hạn quan trọng:

* **Tương quan không suy ra nhân quả.** Doanh số kem và số vụ cá mập tấn công cùng tăng vào mùa hè, nhưng ăn kem không thu hút cá mập. Cả hai cùng chịu tác động của thời tiết nóng.
* **Con số không cho biết chiều tác động.** Ở Buổi 1, điểm tín dụng và lãi suất vay tương quan rất chặt. Về con số, dùng lãi suất vẫn đoán được điểm tín dụng, vì tương quan là đối xứng. Nhưng về nghiệp vụ, điểm tín dụng quyết định lãi suất, và lãi suất chỉ có sau khi đã chấm điểm. Dùng lãi suất làm đầu vào để đoán điểm tín dụng là đi ngược quy trình và gây rò rỉ dữ liệu.
* **Bỏ sót quan hệ cong và nhạy với ngoại lai.** Một đường parabol hoàn hảo vẫn có thể cho $r \approx 0$. Ngược lại, chỉ một điểm nằm tách xa cũng đủ kéo lệch cả hệ số.

Minh chứng kinh điển cho giới hạn của con số là **bộ tứ Anscombe** (Anscombe's quartet). Đây là bốn bộ dữ liệu, mỗi bộ 11 điểm. Các con số của chúng gần như trùng nhau: trung bình $x = 9$, trung bình $y \approx 7{,}5$, phương sai $x = 11$, hệ số $r \approx 0{,}816$ và cùng đường hồi quy. Chỉ khi vẽ ra mới thấy chúng khác hẳn nhau:

* **Bộ I:** quan hệ tuyến tính có nhiễu thông thường.
* **Bộ II:** quan hệ cong rõ rệt.
* **Bộ III:** mười điểm gần như thẳng hàng, nhưng một điểm ngoại lai kéo lệch đường hồi quy.
* **Bộ IV:** mười trong mười một điểm có cùng $x = 8$. Chỉ một điểm đòn bẩy (leverage point), tức điểm có $x$ nằm rất xa các điểm khác, tự tạo ra cả đường hồi quy.

Luôn vẽ biểu đồ trước khi tin vào con số. Ngay cả p-value của kiểm định tương quan cũng gần như giống hệt ở bốn bộ (khoảng 0,002). Vì vậy p-value cũng không phân biệt được bốn hình dạng này.
{: .notice--info}

## Đọc các biểu đồ chính

Mắt người rất nhạy với mẫu hình và điểm bất thường, miễn là chọn đúng biểu đồ cho đúng câu hỏi. Dưới đây là bốn biểu đồ nền tảng, mỗi loại kèm hai câu hỏi: nên nhìn gì và cần cảnh giác điều gì.

### 1. Biểu đồ tần suất (Histogram)

![Histogram lệch phải có chú thích đỉnh, đuôi, trung vị và trung bình](/notes/assets/img/khdl/eda-histogram.svg)
*Hình 2. Histogram lệch phải: trung bình bị đuôi dài kéo sang phải so với trung vị.*
{: .text-center}

* **Nhìn gì:** Histogram chia trục giá trị thành các khoảng (bins) và đếm số quan sát trong mỗi khoảng. Hãy xem phân phối có hình chuông đối xứng hay bị lệch, tức đuôi kéo dài về một phía. Đặc biệt, đếm xem có bao nhiêu đỉnh. Nếu có nhãn lớp, hãy tô màu theo lớp để xem các lớp chồng lấn tới đâu.
* **Cảnh giác gì:** Hình dạng histogram phụ thuộc khá nhiều vào số khoảng chia. Hai đỉnh trở lên thường là dấu hiệu nhiều nhóm đang bị gộp chung. Histogram chiều dài cánh hoa của cả bộ Iris có hai đỉnh rõ rệt. Khi tô màu theo loài, *setosa* đứng riêng một cụm, còn *versicolor* và *virginica* chồng lấn nhau ở phía trên.

### 2. Biểu đồ hộp (Boxplot)

![Boxplot có chú thích Q1, trung vị, Q3, IQR, râu, rào và ngoại lai](/notes/assets/img/khdl/eda-boxplot.svg)
*Hình 3. Cách đọc boxplot theo quy tắc 1,5 × IQR và so sánh hai nhóm.*
{: .text-center}

* **Nhìn gì:** Hộp trải từ Q1 tới Q3, vạch giữa hộp là trung vị. Độ rộng hộp là IQR, tức độ rộng của nửa giữa dữ liệu. Boxplot mạnh nhất khi đặt cạnh nhau để so nhiều nhóm.
* **Râu và ngoại lai:** Theo mặc định của matplotlib và seaborn, râu chỉ kéo tới điểm xa nhất còn cách mép hộp không quá 1,5 lần IQR. Mốc "mép hộp cộng 1,5 lần IQR" gọi là rào. Điểm vượt rào được vẽ riêng và đánh dấu là ngoại lai. Ví dụ ở Hình 3: Q1 = 30, Q3 = 50 nên IQR = 20, rào trên là 50 + 1,5 × 20 = 80. Hai điểm 92 và 101 vượt rào nên thành ngoại lai, còn râu dừng ở 72.
* **Cảnh giác gì:** Khi có ngoại lai, đầu râu không phải giá trị nhỏ nhất hay lớn nhất. Boxplot cũng che cấu trúc bên trong hộp: một phân phối hình chuông và một phân phối hai đỉnh có thể cho hai hộp giống nhau. Vì vậy hãy dùng boxplot cùng histogram, không thay thế nhau.

### 3. Biểu đồ phân tán (Scatterplot)

![Bốn dạng quan hệ trên biểu đồ phân tán](/notes/assets/img/khdl/eda-scatter.svg)
*Hình 4. Bốn dạng quan hệ thường gặp; r gần 0 không có nghĩa là không có quan hệ.*
{: .text-center}

* **Nhìn gì:** Mỗi điểm là một quan sát, đặt theo hai biến liên tục. Nếu các điểm xếp dọc theo một đường thẳng, hai biến có tương quan tuyến tính. Nếu rải đều không theo hướng nào, chúng ít liên hệ. Tô màu theo nhãn lớp giúp thấy ngay các cụm và các điểm lạc khỏi xu hướng chung.
* **Cảnh giác gì:** Một scatterplot chỉ thể hiện tốt hai biến số, thêm tối đa một biến phân loại qua màu. Khi có quá nhiều quan sát, các điểm đè lên nhau làm mờ mật độ thật. Khi cần quét nhiều biến, hãy dùng ma trận phân tán (`pairplot`) để chọn ra các cặp đáng phóng to.

### 4. Bản đồ nhiệt tương quan (Correlation Heatmap)

![Heatmap tương quan 5 biến](/notes/assets/img/khdl/eda-heatmap.svg)
*Hình 5. Heatmap tương quan: ô màu đậm ngoài đường chéo báo hiệu thông tin trùng lặp.*
{: .text-center}

* **Nhìn gì:** Heatmap tô màu cả ma trận hệ số Pearson giữa mọi cặp biến số. Ô màu đậm ($\vert{}r\vert{}$ gần 1) báo hiệu thông tin trùng lặp. Trên Iris, chiều dài và chiều rộng cánh hoa có $r = 0{,}96$: hai cột gần như mang cùng một thông tin. Phát hiện này gợi ý giảm số chiều bằng PCA (phân tích thành phần chính, gộp các biến trùng thành ít trục mới, Buổi 8). Nó cũng gợi ý chọn bớt biến để tránh đa cộng tuyến (Buổi 4 và Buổi 9).
* **Cảnh giác gì:** Vì dựa trên hệ số Pearson, heatmap chỉ bắt được quan hệ tuyến tính. Nó không thấy quan hệ hình chữ U hay đường cong. Đừng vội bỏ một biến chỉ vì ô tương quan với biến mục tiêu có màu nhạt.

## Dữ liệu thiếu, ngoại lai và liên hệ với rò rỉ dữ liệu

Phát hiện ô thiếu và ngoại lai là kết quả quan trọng nhất mà EDA bàn giao cho bước tiền xử lý. Tuy nhiên, xử lý chúng đòi hỏi thận trọng cả về nghiệp vụ lẫn kỷ luật quy trình.

Với **dữ liệu thiếu**, nguyên tắc đầu tiên ở Buổi 1 là hiểu *vì sao thiếu* trước khi xóa hay điền.

- Xóa dòng có ô thiếu (`dropna`) là cách đơn giản nhất nhưng làm hụt mẫu. Nặng hơn, nếu việc thiếu không ngẫu nhiên thì xóa dòng làm lệch mẫu. Ví dụ, khách thu nhập cao hay bỏ trống ô thu nhập. Xóa họ đi sẽ làm thu nhập trung bình thấp hơn thật.
- Điền khuyết (imputation), ví dụ điền bằng trung vị, là tự tạo thêm giá trị nhân tạo. Buổi 7 lưu ý: nếu một cột thiếu quá nhiều mà điền cùng một số, nhiều quan sát sẽ giống nhau giả tạo. Điều đó làm méo khoảng cách khi phân cụm hoặc mô hình hóa.

Với **điểm ngoại lai**, cần phân biệt hai nguồn gốc: lỗi nhập liệu hay trường hợp đặc biệt có thật.

- Giá trị phi lý như tuổi `-5`, tuổi `150` (Buổi 2) hay điểm tín dụng `900` vượt thang đo (Buổi 1) cần được đối chiếu để sửa hoặc loại, kèm ghi chú.
- Một khách hàng có thu nhập cao đột biến lại là dữ liệu thật. Cách làm cẩn trọng là chạy phân tích ở hai kịch bản, có và không có ngoại lai, để xem kết luận có phụ thuộc vào vài điểm đó không. Với biến lệch phải mạnh, có thể cân nhắc biến đổi log.

Sai lầm dễ mắc nhất khi chuyển từ EDA sang mô hình hóa là **rò rỉ dữ liệu (data leakage)**. Đây là chủ đề xuyên suốt các Buổi 4, 5, 6 và 9. Rò rỉ xảy ra khi thông tin của tập kiểm tra (test set) lọt vào lúc chuẩn bị dữ liệu hoặc huấn luyện. Kết quả là điểm đánh giá đẹp giả tạo, còn mô hình lại kém khi gặp dữ liệu mới.

Ranh giới rất rõ: EDA giúp *quan sát và lên kế hoạch*. Còn mọi bước *học con số* từ dữ liệu thì không được làm trên toàn bảng trước khi chia tập. Ví dụ: tính trung vị để điền ô thiếu, tính trung bình và độ lệch chuẩn để chuẩn hóa, hay chọn lọc biến.

Hãy tách và khóa tập kiểm tra ngay từ đầu. Sau đó đóng gói các bước tiền xử lý vào `Pipeline` của `scikit-learn`, tức một chuỗi xử lý mà mỗi lần học chỉ nhìn phần huấn luyện. Nhờ vậy, mỗi vòng xác thực chéo (cross-validation) chỉ học con số từ phần huấn luyện của riêng nó.

## Đoạn code mẫu pandas/seaborn

Đoạn mã dưới đây minh họa một quy trình EDA gọn trên bộ Iris có sẵn. Nó kiểm tra chất lượng bảng, tính thống kê theo nhóm và vẽ bốn biểu đồ chính.

~~~python
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

# 1. Nạp dữ liệu và kiểm tra tổng quan (Bước 1)
df = sns.load_dataset("iris")
print("Kích thước bảng:", df.shape)
print("Số ô thiếu:\n", df.isna().sum())
# Iris có 1 dòng trùng: hai bông đo trùng số đo, chưa chắc là lỗi nhập
print("Số dòng trùng lặp:", df.duplicated().sum())

# 2. Thống kê mô tả tổng quát và theo nhóm (Bước 2, 3, 5)
print("\nThống kê mô tả:\n", df.describe().round(2))
print("\nTrung bình theo loài:\n", df.groupby("species").mean(numeric_only=True).round(2))

# 3. Vẽ 4 biểu đồ EDA chính trong một khung hình (Bước 4, 6, 7, 8)
fig, axes = plt.subplots(2, 2, figsize=(12, 9))

# Histogram tô màu theo loài
sns.histplot(data=df, x="petal_length", hue="species", kde=True, ax=axes[0, 0])
axes[0, 0].set_title("Histogram chiều dài cánh hoa theo loài")

# Boxplot so sánh nhóm và soi ngoại lai (râu mặc định 1,5 x IQR)
sns.boxplot(data=df, x="species", y="petal_length", ax=axes[0, 1])
axes[0, 1].set_title("Boxplot chiều dài cánh hoa theo loài")

# Scatterplot xem quan hệ hai biến và cụm
sns.scatterplot(data=df, x="petal_length", y="petal_width", hue="species", ax=axes[1, 0])
axes[1, 0].set_title("Scatterplot chiều dài vs. chiều rộng cánh hoa")

# Heatmap ma trận tương quan
corr = df.corr(numeric_only=True)
sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", vmin=-1, vmax=1, ax=axes[1, 1])
axes[1, 1].set_title("Heatmap ma trận tương quan Pearson")

plt.tight_layout()
plt.show()
~~~

Một lưu ý nhỏ hay gây bối rối: cùng là độ lệch chuẩn, `np.std()` của `numpy` mặc định chia cho $n$ (`ddof=0`). Còn `.std()` của `pandas` mặc định chia cho $n - 1$ (`ddof=1`). Khi đối chiếu số giữa các công cụ, hãy kiểm tra tham số mặc định.
{: .notice--info}

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/kham-pha-du-lieu-eda/mo-phong/" title="Mô phỏng bộ tứ Anscombe" loading="lazy" style="width:100%;height:840px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/kham-pha-du-lieu-eda/mo-phong/){: target="_blank"}
{% raw %}
## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Vì sao chiều dài cánh hoa trung bình của cả bộ Iris (3,758 cm) không đại diện tốt cho loài hoa nào?</summary>

Vì bộ Iris gộp ba loài có cánh hoa rất khác nhau. Loài *I. setosa* có cánh hoa rất ngắn (khoảng 1,46 cm), tách hẳn khỏi hai loài còn lại. Trung bình gộp rơi vào khoảng trống giữa các nhóm nên không phản ánh giá trị điển hình của loài nào. Đây là lý do cần xem histogram và tách theo nhóm.

</details>

<details markdown="1">
<summary>Câu hỏi: Nếu hai biến số có hệ số tương quan Pearson r = 0, có thể kết luận hai biến hoàn toàn không liên hệ không?</summary>

Không. Hệ số Pearson chỉ đo mức phụ thuộc theo đường thẳng. Hai biến vẫn có thể có quan hệ cong rất chặt, ví dụ dạng parabol, mà vẫn cho $r \approx 0$. Vì vậy luôn cần vẽ biểu đồ phân tán để kiểm tra bằng mắt.

</details>

<details markdown="1">
<summary>Câu hỏi: Vì sao không nên tính trung vị của cả bảng để điền ô thiếu ngay trong bước EDA rồi mới tách tập train và test?</summary>

Vì trung vị tính trên cả bảng đã chứa thông tin của tập kiểm tra. Thông tin đó lọt vào lúc huấn luyện, gây rò rỉ dữ liệu và làm điểm đánh giá lạc quan giả tạo. Trong thực hành chuẩn, EDA chỉ dừng ở việc phát hiện cột nào thiếu. Bước điền khuyết phải nằm trong `Pipeline`, sau khi đã tách và khóa tập kiểm tra.

</details>

## Tóm lại

EDA là nền móng quyết định chất lượng của cả quy trình khoa học dữ liệu.

**Nên làm:**

- Kiểm tra kiểu dữ liệu, ô thiếu, dòng trùng ngay khi nhận bảng.
- Luôn đặt con số tóm tắt cạnh biểu đồ; với dữ liệu nhiều nhóm, tách theo nhóm trước khi tính trung bình.
- Chọn biểu đồ theo câu hỏi: histogram cho hình dạng, boxplot để so nhóm, scatterplot cho quan hệ hai biến, heatmap để quét nhiều cặp.
- Hỏi "vì sao thiếu" và "lỗi hay thật" trước khi xóa, điền hay loại ngoại lai.

**Bẫy cần tránh:**

- Tin vào trung bình hay $r$ mà không vẽ (bộ tứ Anscombe).
- Đọc tương quan thành nhân quả, hoặc dùng biến chỉ có sau sự kiện làm đầu vào.
- Tính trung vị, trung bình, độ lệch chuẩn hay chọn biến trên toàn bảng trước khi chia tập; hãy đặt các bước đó trong `Pipeline`.
{% endraw %}
