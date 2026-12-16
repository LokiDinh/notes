---
title: "Thống kê kinh tế"
layout: category
permalink: /thong-ke-kinh-te/
taxonomy: "Thống kê kinh tế"
---

Kiến thức đã chỉnh sửa, sắp theo chủ đề: hồi quy, dữ liệu bảng, chuỗi thời gian, kiểm định.

## Môn học
{% assign ky = "2,1" | split: "," %}{% for k in ky %}
### Học kỳ {{ k }}

{% for m in site.data.mon_hoc %}{% assign hk = m.hoc_ky | append: "" %}{% if hk == k %}- [{{ m.ten }}]({{ '/thong-ke-kinh-te/' | append: m.slug | append: '/' | relative_url }})
{% endif %}{% endfor %}{% endfor %}
