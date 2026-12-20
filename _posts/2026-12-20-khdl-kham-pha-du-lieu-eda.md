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
Trước khi chạy bất kỳ thuật toán học máy nào, người làm khoa học dữ liệu phải trả lời một câu hỏi nền tảng: bộ dữ liệu này thực sự chứa gì bên trong? Khám phá dữ liệu (Exploratory Data Analysis – EDA) chính là bước khảo sát toàn diện các đặc điểm cơ bản của dữ liệu bằng cách kết hợp thống kê mô tả và trực quan hóa. Hãy hình dung EDA giống như việc bác sĩ khám tổng quát và đọc phim X-quang trước khi kê đơn thuốc. Nếu bỏ qua bước này để lao thẳng vào xây dựng mô hình, kết quả nhận được rất dễ méo mó vì giá trị thiếu, điểm ngoại lai hoặc các biến trùng lặp thông tin.

## Vì sao cần EDA

Trong vòng đời dự án khoa học dữ liệu theo khung CRISP-DM hay quy trình năm bước của Kotu, khâu tốn nhiều thời gian nhất không phải là chạy thuật toán mà là hiểu bài toán và chuẩn bị dữ liệu. EDA đóng vai trò cầu nối trực tiếp giữa câu hỏi quản lý và giai đoạn mô hình hóa. Cụ thể, bước này thực hiện bốn nhiệm vụ cốt lõi.

Thứ nhất, EDA giúp **hiểu bản chất dữ liệu**. Bạn cần biết giá trị điển hình của mỗi thuộc tính nằm ở đâu, các quan sát phân tán rộng hay hẹp, và có tồn tại những giá trị cực đoan bất thường hay không. Việc kiểm tra kiểu dữ liệu ngay từ đầu cũng rất quan trọng vì kiểu dữ liệu quyết định phép toán nào là hợp lệ. Chẳng hạn, biến tỷ lệ (như thu nhập) có điểm 0 xác định nên cho phép chia tỷ lệ, còn biến phân loại không thứ tự (như màu mắt, khu vực) chỉ cho phép so sánh bằng. Nếu đổi điểm số liên tục sang nhóm phân loại, ta sẽ làm mất thông tin; ngược lại, nhiều thuật toán như mạng nơ-ron không đọc trực tiếp chữ nên bắt buộc phải mã hóa sang số ở bước sau.

Thứ hai, EDA là cơ sở để **chuẩn bị dữ liệu**. Qua thống kê và biểu đồ, bạn phát hiện sớm các ô bị thiếu, các dòng trùng lặp, lỗi nhập liệu và những cặp biến tương quan rất mạnh. Một số thuật toán như hồi quy tuyến tính hay kNN hoạt động kém ổn định khi đầu vào lệch thang đo hoặc đa cộng tuyến. Nhận diện sớm ở EDA giúp bạn thiết kế đúng nhánh tiền xử lý sau này.

Thứ ba, EDA đôi khi **thay thế được một phần bài toán mô hình hóa**. Với những bài toán đơn giản, chỉ riêng biểu đồ đã đủ để tìm ra quy luật hành động. Trên bộ dữ liệu kinh điển Iris (150 bông hoa thuộc 3 loài *I. setosa*, *I. versicolor*, *I. virginica* với 4 thuộc tính đo bằng cm), chỉ cần nhìn biểu đồ phân tán là thấy ngay một quy tắc tách gọn: mọi bông hoa có chiều dài cánh hoa nhỏ hơn 2,5 cm đều là loài *setosa*.

Thứ tư, EDA hỗ trợ **diễn giải kết quả mô hình**. Sau khi huấn luyện xong, các công cụ trực quan của EDA tiếp tục được dùng để xem phân bố sai số dự báo, kiểm tra mức độ tách biệt giữa các cụm hoặc đối chiếu hồ sơ từng nhóm khách hàng.

EDA không phải là bước "vẽ cho đẹp" mang tính thủ tục. Đây là khâu chẩn đoán giúp bạn chọn đúng phương pháp xử lý, tránh đưa dữ liệu bẩn vào mô hình và đôi khi giải quyết xong bài toán quản lý mà chưa cần đến thuật toán phức tạp.
{: .notice--info}

## Quy trình EDA theo bài giảng

Để không bỏ sót các dấu hiệu quan trọng khi tiếp nhận một bảng dữ liệu mới, bài giảng Buổi 3 đề xuất lộ trình EDA gồm 9 bước. Lộ trình này đi từ việc dọn gọn cấu trúc bảng, khảo sát từng thuộc tính đơn lẻ, rồi mới mở rộng sang mối quan hệ giữa hai biến và nhiều biến.

| Bước | Nội dung chính | Công cụ Python tiêu biểu | Câu hỏi cần trả lời |
| --- | --- | --- | --- |
| 1. Tổ chức dữ liệu | Đưa về bảng phẳng (mỗi dòng là một quan sát, mỗi cột là một thuộc tính), kiểm tra kiểu dữ liệu và ô thiếu | `pandas` (`read_csv`, `isna`, `dtypes`) | Dữ liệu đã gọn, đúng kiểu và sạch dòng trùng chưa? |
| 2. Điểm trung tâm | Tính trung bình, trung vị, yếu vị cho từng biến số | `pandas`, `numpy` (`mean`, `median`, `mode`) | Giá trị điển hình của biến là gì? |
| 3. Độ phân tán | Tính khoảng (range), phương sai, độ lệch chuẩn; so sánh độ lệch chuẩn với trung bình | `pandas`, `numpy` (`std`, `min`, `max`) | Dữ liệu tụ quanh tâm hay trải rộng? |
| 4. Phân phối một biến | Vẽ histogram, biểu đồ phân phối; phân tầng theo nhãn lớp nếu có | `matplotlib`, `seaborn`, `scipy` | Phân phối có đối xứng, bị lệch hay có nhiều đỉnh không? |
| 5. Bảng xoay (Pivot) | Tổng hợp trung bình, tần suất theo từng nhóm phân loại | `pandas` (`groupby`, `pivot_table`, `crosstab`) | Các nhóm khác nhau rõ rệt ở biến nào? |
| 6. Kiểm tra ngoại lai | Dùng quy tắc IQR, boxplot hoặc scatterplot để soi điểm cực đoan | `pandas`, `seaborn` (`boxplot`) | Có điểm bất thường nào làm méo kết quả không? |
| 7. Quan hệ dạng số | Tính ma trận tương quan Pearson và vẽ bản đồ nhiệt | `pandas`, `seaborn` (`corr`, `heatmap`) | Cặp thuộc tính nào biến động cùng nhau? |
| 8. Quan hệ dạng hình | Vẽ ma trận phân tán để quét nhanh, sau đó phóng to các cặp nổi bật | `matplotlib`, `seaborn` (`pairplot`, `scatter`) | Hình dạng quan hệ có khớp với hệ số tương quan không? |
| 9. Dữ liệu nhiều chiều | So sánh các lớp trên toàn bộ thuộc tính cùng lúc (trục song song, Andrews curves) | `pandas`, `matplotlib` | Thuộc tính nào giúp tách các lớp tốt nhất? |

![Lược đồ quy trình 9 bước EDA](/notes/assets/img/khdl/eda-quy-trinh-9-buoc.svg)
*Hình 1. Lộ trình 9 bước khám phá dữ liệu: chuẩn bị → từng biến và nhóm → quan hệ giữa các biến.*
{: .text-center}

Lộ trình 9 bước là một kim chỉ nam linh hoạt chứ không phải quy trình cứng nhắc. Tùy vào đặc thù dữ liệu và mục tiêu bài toán, bạn hoàn toàn có thể bỏ qua bước không cần thiết hoặc đảo thứ tự thực hiện. Điều cốt lõi là luôn giữ tư duy đặt câu hỏi trước khi gõ lệnh vẽ biểu đồ.

## Thống kê mô tả và giới hạn của con số (bộ tứ Anscombe)

Thống kê mô tả tóm tắt hàng nghìn dòng dữ liệu thành vài con số gọn gàng. Với một biến đơn lẻ, ta thường nhìn vào ba khía cạnh: tâm (trung bình, trung vị, yếu vị), độ phân tán (khoảng, phương sai, độ lệch chuẩn) và hình dạng (độ lệch skewness, độ nhọn kurtosis).

Tuy nhiên, mỗi con số tóm tắt đều có điểm mù riêng. Nếu chỉ nhìn giá trị trung bình, bạn rất dễ rút ra kết luận sai. Hãy xét hai vùng khí hậu: sa mạc và vùng nhiệt đới đều có thể có nhiệt độ trung bình khoảng 70°F. Thế nhưng, biên độ nhiệt trong ngày của sa mạc trải dài từ 30°F đến 110°F, trong khi vùng nhiệt đới chỉ dao động êm ái quanh 60°F đến 80°F. Rõ ràng, thiếu độ phân tán thì con số trung bình trở nên vô nghĩa.

Một cái bẫy khác là **trung bình gộp chung trên dữ liệu có nhiều nhóm**. Trên bộ dữ liệu Iris, chiều dài cánh hoa trung bình của cả 150 bông hoa là 3,759 cm. Con số này không đại diện tốt cho bất kỳ loài nào, bởi *setosa* có cánh hoa rất ngắn (trung bình khoảng 1,46 cm), còn hai loài kia dài hơn hẳn. Khi trung bình, trung vị và yếu vị lệch nhau nhiều (như chiều dài cánh hoa gộp của Iris có trung bình 3,76 cm, trung vị 4,35 cm và yếu vị 1,4 cm), đó là tín hiệu cảnh báo dữ liệu đang bị lệch, có ngoại lai hoặc đang trộn lẫn nhiều nhóm tách biệt.

Khi mở rộng sang hai biến, công cụ phổ biến nhất là hệ số tương quan Pearson ($r$), nhận giá trị từ $-1$ đến $+1$. Giá trị $r$ càng gần $\pm 1$ thì quan hệ tuyến tính càng chặt; $r = 0$ nghĩa là không có quan hệ tuyến tính. Dẫu vậy, $r$ có hai giới hạn nghiêm trọng:

* **Tương quan không suy ra nhân quả:** Doanh số bán kem và số vụ cá mập tấn công tăng cùng lúc không phải vì ăn kem thu hút cá mập, mà vì cả hai cùng chịu tác động của mùa hè. Tương tự, trong bài giảng Buổi 1, điểm tín dụng và lãi suất vay có tương quan rất chặt, nhưng về nghiệp vụ thì điểm tín dụng quyết định lãi suất chứ không thể dùng lãi suất để dự báo ngược lại điểm tín dụng.
* **Bỏ sót quan hệ phi tuyến và nhạy với ngoại lai:** Một đường cong hình parabol hoàn hảo vẫn có thể cho $r \approx 0$, trong khi chỉ một điểm nằm tách biệt hẳn ra xa cũng đủ kéo lệch toàn bộ hệ số tương quan.

Minh chứng kinh điển nhất cho giới hạn của thống kê mô tả là **bộ tứ Anscombe** (Anscombe's quartet). Đây là bốn tập dữ liệu hoàn toàn khác nhau, nhưng khi tính toán lại cho ra các con số thống kê gần như giống hệt nhau: trung bình $x = 9$, trung bình $y \approx 7{,}5$, phương sai $x = 11$ và hệ số tương quan $r \approx 0{,}816$. Chỉ khi vẽ lên mặt phẳng tọa độ, sự thật mới lộ diện:

* **Bộ I:** Quan hệ tuyến tính có nhiễu thông thường.
* **Bộ II:** Quan hệ phi tuyến dạng đường cong rõ rệt.
* **Bộ III:** Một đường thẳng gần như hoàn hảo nhưng bị kéo lệch bởi đúng một điểm ngoại lai.
* **Bộ IV:** Toàn bộ các điểm tập trung trên một đường thẳng đứng, chỉ duy nhất một điểm ở rất xa tạo ra đường hồi quy giả tạo.

Luôn vẽ biểu đồ để kiểm chứng bằng mắt trước khi tin vào bất kỳ con số thống kê nào. Ngay cả giá trị p-value từ các kiểm định giả thuyết cũng chỉ là gợi ý phụ, không thể thay thế việc quan sát trực tiếp hình dạng dữ liệu.
{: .notice--info}

## Đọc các biểu đồ chính

Mắt người rất nhạy trong việc nhận diện mẫu hình và điểm bất thường, miễn là bạn chọn đúng loại biểu đồ cho đúng câu hỏi. Dưới đây là bốn biểu đồ nền tảng nhất trong EDA cùng hai câu hỏi cần tự vấn mỗi khi đọc: nên nhìn gì và cần cảnh giác điều gì.

### 1. Biểu đồ tần suất (Histogram)

![Histogram lệch phải có chú thích đỉnh, đuôi, trung vị và trung bình](/notes/assets/img/khdl/eda-histogram.svg)
*Hình 2. Histogram lệch phải: trung bình bị đuôi dài kéo sang phải so với trung vị.*
{: .text-center}

* **Nhìn gì:** Xem hình dạng phân phối của một biến liên tục. Chú ý xem dữ liệu có dạng hình chuông đối xứng hay bị lệch trái/lệch phải (đuôi kéo dài về một phía), và đặc biệt là có bao nhiêu đỉnh. Nếu có nhãn lớp, hãy vẽ phân tầng theo lớp để xem mức độ chồng lấn.
* **Cảnh giác gì:** Hình dạng histogram phụ thuộc khá nhiều vào số lượng khoảng chia (bins). Ngoài ra, một biểu đồ có hai hoặc nhiều đỉnh thường là dấu hiệu của nhiều nhóm khác nhau đang bị gộp chung. Ví dụ, histogram chiều dài cánh hoa của cả bộ Iris có hai đỉnh rõ rệt; khi tách màu theo loài, ta thấy ngay *setosa* đứng riêng một cụm còn *versicolor* và *virginica* chồng lấn nhau ở phía trên.

### 2. Biểu đồ hộp (Boxplot)

![Boxplot có chú thích Q1, trung vị, Q3, IQR, râu và ngoại lai](/notes/assets/img/khdl/eda-boxplot.svg)
*Hình 3. Cách đọc boxplot và so sánh hai nhóm.*
{: .text-center}

* **Nhìn gì:** Nắm nhanh năm mốc tóm tắt (giá trị nhỏ nhất, tứ phân vị Q1, trung vị, Q3, lớn nhất) và độ rộng của hộp (khoảng tứ phân vị IQR). Boxplot đặc biệt mạnh khi đặt cạnh nhau để so sánh phân phối giữa nhiều nhóm và phát hiện nhanh các điểm ngoại lai nằm ngoài hai đầu ria.
* **Cảnh giác gì:** Boxplot che giấu cấu trúc chi tiết bên trong chiếc hộp. Một phân phối hình chuông và một phân phối hai đỉnh hoàn toàn có thể cho ra hai chiếc hộp trông giống nhau. Do đó, hãy dùng boxplot song hành với histogram thay vì thay thế hoàn toàn.

### 3. Biểu đồ phân tán (Scatterplot)

![Bốn dạng quan hệ trên biểu đồ phân tán](/notes/assets/img/khdl/eda-scatter.svg)
*Hình 4. Bốn dạng quan hệ thường gặp; r gần 0 không có nghĩa là không có quan hệ.*
{: .text-center}

* **Nhìn gì:** Quan sát mối liên hệ giữa hai biến liên tục. Nếu các điểm xếp dọc theo một đường thẳng, hai biến có tương quan tuyến tính; nếu rải đều không theo hướng nào, chúng ít liên hệ. Tô màu điểm theo nhãn lớp giúp thấy ngay các cụm tách biệt và những điểm nằm lạc khỏi xu hướng chung.
* **Cảnh giác gì:** Một scatterplot tĩnh chỉ biểu diễn tốt hai biến số (thêm tối đa một biến phân loại qua màu sắc). Khi dữ liệu có quá nhiều quan sát, các điểm dễ đè lên nhau làm mờ mật độ thật. Khi cần quét nhanh nhiều biến, hãy dùng ma trận phân tán (scatter matrix / `pairplot`) để chọn ra các cặp đáng phóng to.

### 4. Bản đồ nhiệt tương quan (Correlation Heatmap)

![Heatmap tương quan 5 biến](/notes/assets/img/khdl/eda-heatmap.svg)
*Hình 5. Heatmap tương quan: ô màu đậm ngoài đường chéo báo hiệu thông tin trùng lặp.*
{: .text-center}

* **Nhìn gì:** Dùng màu sắc để quét nhanh toàn bộ ma trận hệ số tương quan Pearson giữa các cặp biến số. Những ô có màu đậm ($\vert{}r\vert{}$ gần 1) báo hiệu thông tin trùng lặp. Trên dữ liệu Iris, chiều dài và chiều rộng cánh hoa có $r = 0{,}96$, nghĩa là hai cột này mang gần như cùng một thông tin. Phát hiện này trực tiếp gợi ý cho bước giảm số chiều bằng PCA (Buổi 8) hoặc lựa chọn biến để tránh đa cộng tuyến (Buổi 4 và Buổi 9).
* **Cảnh giác gì:** Vì dựa trên hệ số Pearson, heatmap chỉ bắt được quan hệ tuyến tính và hoàn toàn mù trước các quan hệ hình chữ U hay đường cong. Đừng vội loại bỏ một biến chỉ vì thấy ô tương quan của nó với biến mục tiêu có màu nhạt gần bằng 0.

## Dữ liệu thiếu, ngoại lai và liên hệ với rò rỉ dữ liệu

Phát hiện dữ liệu thiếu và ngoại lai là kết quả quan trọng nhất mà EDA bàn giao cho bước tiền xử lý. Tuy nhiên, xử lý chúng thế nào lại đòi hỏi sự thận trọng cả về nghiệp vụ lẫn kỷ luật quy trình.

Với **dữ liệu thiếu**, nguyên tắc đầu tiên ở Buổi 1 là phải hiểu *vì sao thiếu* trước khi quyết định xóa hay điền. Xóa toàn bộ dòng chứa ô thiếu (`dropna`) là cách đơn giản nhất nhưng dễ làm hụt mẫu nghiêm trọng. Ngược lại, điền khuyết (ví dụ điền bằng trung vị) thực chất là tự tạo thêm giá trị nhân tạo. Như bài giảng Buổi 7 lưu ý, nếu một cột thiếu quá nhiều mà bạn điền cùng một con số, hàng loạt quan sát sẽ trở nên giống nhau một cách giả tạo, làm méo khoảng cách khi phân cụm hoặc mô hình hóa.

Với **điểm ngoại lai**, cần phân biệt rạch ròi hai nguồn gốc: lỗi nhập liệu hay trường hợp đặc biệt có thật. Những giá trị phi lý như tuổi bằng `-5`, tuổi `150` (Buổi 2) hay điểm tín dụng `900` vượt thang đo (Buổi 1) cần được đối chiếu để sửa hoặc loại bỏ kèm ghi chú rõ ràng. Ngược lại, một khách hàng có thu nhập cao đột biến lại là dữ liệu thật. Cách làm cẩn trọng là chạy thử phân tích ở cả hai kịch bản (có và không có ngoại lai) để xem kết luận có bị phụ thuộc hoàn toàn vào vài điểm cực đoan đó hay không, hoặc cân nhắc biến đổi logarit cho các biến lệch phải mạnh.

Điểm dễ mắc sai lầm nhất khi chuyển từ EDA sang mô hình hóa là **rò rỉ dữ liệu (data leakage)** — chủ đề xuyên suốt các Buổi 4, 5, 6 và 9. Rò rỉ xảy ra khi thông tin từ tập kiểm tra (test set) vô tình lọt vào quá trình chuẩn bị hoặc huấn luyện, khiến điểm đánh giá đẹp giả tạo nhưng mô hình lại kém khi gặp dữ liệu mới.

Ranh giới kỷ luật rất rõ ràng: EDA giúp bạn *quan sát và lên kế hoạch*, nhưng mọi bước *học tham số* từ dữ liệu (như tính trung vị để điền ô thiếu, tính trung bình và độ lệch chuẩn để chuẩn hóa, hay chọn lọc biến) tuyệt đối không được thực hiện trên toàn bảng trước khi chia tập huấn luyện và tập kiểm tra. Hãy tách và khóa chặt tập kiểm tra ngay từ đầu, đồng thời đóng gói mọi bước tiền xử lý vào trong `Pipeline` của `scikit-learn` để mỗi vòng kiểm tra chéo (cross-validation) chỉ học tham số từ phần huấn luyện của riêng nó.

## Đoạn code mẫu pandas/seaborn

Đoạn mã dưới đây minh họa một quy trình EDA gọn nhẹ trên bộ dữ liệu Iris có sẵn, kết hợp kiểm tra chất lượng bảng, thống kê theo nhóm và vẽ bốn biểu đồ chính.

~~~python
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

# 1. Nạp dữ liệu và kiểm tra tổng quan (Bước 1)
df = sns.load_dataset("iris")
print("Kích thước bảng:", df.shape)
print("Số ô thiếu:\n", df.isna().sum())
print("Số dòng trùng lặp:", df.duplicated().sum())

# 2. Thống kê mô tả tổng quát và theo nhóm (Bước 2, 3, 5)
print("\nThống kê mô tả:\n", df.describe().round(2))
print("\nTrung bình theo loài:\n", df.groupby("species").mean(numeric_only=True).round(2))

# 3. Vẽ 4 biểu đồ EDA chính trong một khung hình (Bước 4, 6, 7, 8)
fig, axes = plt.subplots(2, 2, figsize=(12, 9))

# Histogram phân tầng theo loài
sns.histplot(data=df, x="petal_length", hue="species", kde=True, ax=axes[0, 0])
axes[0, 0].set_title("Histogram chiều dài cánh hoa theo loài")

# Boxplot so sánh nhóm và soi ngoại lai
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

Một lưu ý kỹ thuật nhỏ nhưng hay gây bối rối khi dùng thư viện Python: cùng là tính độ lệch chuẩn, `np.std()` của `numpy` mặc định chia cho $n$ (`ddof=0`), trong khi `.std()` của `pandas` mặc định chia cho $n - 1$ (`ddof=1`). Khi đối chiếu số liệu giữa các công cụ, hãy luôn kiểm tra tham số mặc định đang áp dụng.
{: .notice--info}

## Mô phỏng

{% endraw %}
<iframe src="/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/kham-pha-du-lieu-eda/mo-phong/" title="Mô phỏng bộ tứ Anscombe" loading="lazy" style="width:100%;height:660px;border:1px solid #d0d7de;border-radius:8px;"></iframe>

[Mở mô phỏng toàn màn hình ↗](/notes/thong-ke-kinh-te/khdl-ung-dung/chuyen-de/kham-pha-du-lieu-eda/mo-phong/){: target="_blank"}
{% raw %}
## Câu hỏi tự kiểm tra

<details markdown="1">
<summary>Câu hỏi: Vì sao chiều dài cánh hoa trung bình của cả bộ Iris (3,759 cm) không đại diện tốt cho bất kỳ loài hoa nào?</summary>

Vì bộ dữ liệu Iris gộp chung ba loài có kích thước cánh hoa rất khác nhau, trong đó loài *I. setosa* có cánh hoa rất ngắn (khoảng 1,46 cm) tách biệt hẳn khỏi hai loài còn lại. Con số trung bình gộp nằm lơ lửng ở khoảng trống giữa các nhóm, không phản ánh đúng giá trị điển hình của loài nào. Đây là lý do cần kiểm tra phân phối bằng histogram và phân tầng theo nhóm.

</details>

<details markdown="1">
<summary>Câu hỏi: Nếu hai biến số có hệ số tương quan Pearson r = 0, ta có thể kết luận hai biến này hoàn toàn không liên hệ với nhau không?</summary>

Không. Hệ số tương quan Pearson chỉ đo mức độ phụ thuộc tuyến tính (theo đường thẳng). Hai biến vẫn có thể có mối quan hệ phi tuyến rất chặt chẽ (ví dụ dạng đường cong parabol) nhưng vẫn cho ra $r \approx 0$. Vì vậy, luôn cần vẽ biểu đồ phân tán (scatterplot) để kiểm tra bằng mắt.

</details>

<details markdown="1">
<summary>Câu hỏi: Vì sao không nên tính trung vị của cả bảng dữ liệu để điền ô thiếu ngay trong bước EDA rồi mới tách tập train và test?</summary>

Việc tính trung vị trên toàn bảng khiến thông tin phân phối của tập kiểm tra (test set) bị rò rỉ vào tập huấn luyện (train set). Điều này tạo ra lỗi rò rỉ dữ liệu (data leakage), làm kết quả đánh giá mô hình trở nên lạc quan giả tạo. Trong thực hành chuẩn, EDA chỉ dừng ở việc phát hiện cột nào thiếu; còn bước điền khuyết phải được đặt vào `Pipeline` sau khi đã tách và khóa tập kiểm tra.

</details>

## Tóm lại

Khám phá dữ liệu (EDA) là nền móng quyết định chất lượng của toàn bộ quy trình khoa học dữ liệu. Hãy ghi nhớ ba nguyên tắc cốt lõi từ chuyên đề này: luôn kết hợp thống kê mô tả với trực quan hóa để tránh cái bẫy con số như bộ tứ Anscombe; chọn đúng loại biểu đồ khớp với câu hỏi đang đặt ra thay vì vẽ tràn lan; và giữ ranh giới nghiêm ngặt giữa việc quan sát dữ liệu ở EDA với việc học tham số tiền xử lý trong `Pipeline` để chống rò rỉ dữ liệu.
{% endraw %}
