---
title: "Khoa học dữ liệu ứng dụng"
layout: single
permalink: /thong-ke-kinh-te/khdl-ung-dung/
toc: true
toc_label: "Trong trang"
---

[‹ Thống kê kinh tế]({{ '/thong-ke-kinh-te/' | relative_url }})

Học phần Khoa học dữ liệu ứng dụng. Trang này gom mọi thứ của môn: project nhóm, kiến thức và ôn thi.

## Project: dự báo rủi ro không hoàn trả khoản vay

**[Mở sơ đồ quy trình thực hiện project ↗]({{ '/thong-ke-kinh-te/khdl-ung-dung/quy-trinh/' | relative_url }})**

Sơ đồ các giai đoạn và bước thực hiện (kể cả các bước chạy song song), tác vụ chính của từng bước, liên hệ với câu hỏi nghiên cứu và tiến độ hiện tại. Có hai chế độ xem: sơ đồ luồng và sitemap.

## Kiến thức

**[Tổng hợp kiến thức toàn môn theo quy trình ↗]({{ '/thong-ke-kinh-te/khdl-ung-dung/kien-thuc/' | relative_url }})**

Kiến thức 11 buổi được sắp lại theo mạch một dự án khoa học dữ liệu, không theo thứ tự buổi: định vị bài toán và chống rò rỉ dữ liệu → khám phá, tiền xử lý, PCA và chọn biến → hồi quy, phân loại, mạng nơ-ron → phân cụm → đánh giá mô hình, chọn ngưỡng theo chi phí và đạo đức triển khai. Mỗi mục ghi nguồn (buổi nào) và liên hệ với các mục khác; cuối bài có bảng tra cứu nhanh scikit-learn.

### Chuyên đề có mô phỏng

Mỗi chủ đề là một bài học thuật kèm trang mô phỏng tương tác. Bài có nhãn _bản nháp_ là do AI soạn từ slide bài giảng, chưa được duyệt.

22 chủ đề chia 4 chặng: (1) nền tảng và chống bẫy, (2) hồi quy, phân loại và thước đo quyết định, (3) thuật toán có giám sát nâng cao, (4) học không giám sát, tinh gọn biến và đạo đức.

{% assign cd = site.posts | where_exp: "p", "p.tags contains 'chuyên đề KHDL'" | sort: "chuyen_de_stt" %}
{% if cd.size > 0 %}
{% for p in cd %}
- [{{ p.title }}]({{ p.url | relative_url }}){% if p.ban_nhap %} _(bản nháp)_{% endif %}
{% endfor %}
{% else %}
_Đang chuẩn bị._
{% endif %}

Danh sách 22 chủ đề và thứ tự nằm trong file `_data/khdl-chuyen-de.yml` của repo; sửa file đó để đổi thứ tự hoặc thêm chủ đề.

## Ôn thi

_Sắp bổ sung._
