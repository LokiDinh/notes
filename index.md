---
title: "Ghi chú học tập"
layout: single
permalink: /
---

Đây là sổ tay học tập của mình. Nhiều ghi chú ở đây còn dang dở, và điều đó hoàn toàn bình thường.

## Cách sổ tay được sắp xếp

* **[Đang học]({{ "/dang-hoc/" | relative_url }}):** ghi nhanh theo môn trong học kỳ, không cần đẹp.
* **[Thống kê kinh tế]({{ "/thong-ke-kinh-te/" | relative_url }}), [Tiếng Anh]({{ "/tieng-anh/" | relative_url }}), [Marketing]({{ "/marketing/" | relative_url }}):** kiến thức đã được viết lại và sắp theo chủ đề.
* **[Thẻ (tag)]({{ "/tags/" | relative_url }}):** gắn tên khái niệm và tên môn, để một bài nằm một chỗ nhưng tìm được từ nhiều hướng.

## Nhịp cập nhật

* Sau mỗi buổi học: thêm một bài vào mục Đang học.
* Cuối tháng hoặc cuối kỳ: chọn bài đáng giữ, viết lại, chuyển sang chuyên mục chủ đề.

## Bài mới nhất

{% for post in site.posts limit:10 %}
* [{{ post.title }}]({{ post.url | relative_url }}) · {{ post.date | date: "%d/%m/%Y" }}
{% endfor %}

## Tài liệu ôn tập

* [Ôn thi lý thuyết lái xe hạng B]({{ "/on-thi-ly-thuyet-hang-b/" | relative_url }}): 600 câu, có đáp án và mẹo ghi nhớ.
