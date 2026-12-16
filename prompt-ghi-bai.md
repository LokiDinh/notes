---
title: "Prompt ghi bài từ bản ghi âm"
permalink: /prompt-ghi-bai/
layout: single
search: false
sitemap: false
toc: true
toc_label: "Các bước"
---

<div id="chon-mon" style="border:1px solid #bbb;border-radius:8px;padding:1em;margin-bottom:1.5em">
<label>Môn học <select id="cm-mon"></select></label>
<label>Ngày học <input type="date" id="cm-ngay"></label>
<p id="cm-ten" style="margin:0"></p>
</div>
<script type="application/json" id="cm-data">{{ site.data.mon_hoc | jsonify }}</script>
<script src="{{ '/assets/js/prompt-ghi-bai.js' | relative_url }}" defer></script>

Chọn môn và ngày ở khung trên, các prompt bên dưới tự điền theo. Bấm **Sao chép** phía trên mỗi prompt.

Trang riêng, không có trên menu. Mỗi môn học dùng **một notebook** trong Gemini. Quy trình:

1. **Một lần cho mỗi môn:** tạo notebook, dán *Chỉ dẫn cố định* vào phần cài đặt của notebook, thêm đề cương và giáo trình làm nguồn.
2. **Sau mỗi buổi:** thêm slide và file văn bản của buổi đó, tự viết 3–5 câu nhớ được, rồi gửi *Prompt mỗi buổi*. Phần trong `"""` là chỗ bạn tự viết.
3. **Hết chương hoặc cuối kỳ:** gửi *Prompt gộp chương* để viết phần Kiến thức.
4. **Trước khi thi:** dùng [prompt tạo trang ôn thi]({{ '/prompt-on-thi/' | relative_url }}).

## Chỉ dẫn cố định

{% raw %}
```text
Bạn là trợ giảng môn {TÊN MÔN}, giúp tôi ghi bài và hiểu bài. Luôn viết tiếng Việt, giữ thuật ngữ gốc trong ngoặc.

ĐẶC THÙ MÔN
{ĐẶC THÙ MÔN}

VỀ NGUỒN
- Slide, giáo trình: nguồn chính cho định nghĩa, công thức, số liệu.
- File văn bản bài giảng (.txt): do máy chuyển từ ghi âm nên CÓ LỖI nghe nhầm, nhất là thuật ngữ tiếng Anh, con số, và những đoạn im lặng (có thể xuất hiện câu lạc đề như lời mời đăng ký kênh). Dùng nó để biết thầy cô nhấn mạnh gì, giải thích ra sao, lấy ví dụ gì.
- Khi slide và lời giảng khác nhau: nêu cả hai, không tự chọn im lặng.

QUY TẮC
1. Chỉ dùng nội dung có trong nguồn. Ý nào bạn thêm vào thì ghi [Bổ sung] ở đầu.
2. Ý quan trọng phải kèm vị trí: (slide 12) hoặc (34:10) theo mốc thời gian trong file văn bản.
3. Thuật ngữ, con số hay công thức nghe không chắc thì ghi [Cần kiểm tra]. Không tự đoán rồi viết như đúng.
4. Nếu lời giảng có chỗ nhớ nhầm hoặc nói chưa chính xác, nói rõ chỗ nào và vì sao.
5. Viết lại bằng lời của bạn, không chép nguyên văn slide, sách hay lời giảng.
6. Không đưa vào phần công khai: tên, điểm số, bài làm của bạn học; tên và lời nói nguyên văn của thầy cô; thông báo nội bộ của lớp.
```
{% endraw %}

## Prompt mỗi buổi

{% raw %}
```text
Ghi bài cho buổi học ngày {NĂM-THÁNG-NGÀY}. Chỉ dùng hai nguồn của buổi này: {TÊN FILE SLIDE} và {MÃ MÔN} {NNTTNN}.txt.

Đây là những gì tôi tự nhớ được, CHƯA xem lại tài liệu:
"""
{3–5 CÂU TỰ VIẾT}
"""

Trả kết quả thành 2 phần tách biệt.

# PHẦN 1: CHỈ CHO TÔI XEM (không đăng)
- Nhận xét phần tôi tự nhớ: đúng chỗ nào, thiếu ý quan trọng nào, hiểu sai chỗ nào.
- Việc cần làm: bài nộp, hạn, hình thức, lưu ý về chấm điểm và thi, kèm mốc thời gian.
- Cần kiểm tra: mọi chỗ [Cần kiểm tra], chỗ slide và lời giảng khác nhau, chỗ lời giảng có vẻ chưa chính xác.
- 3 câu hỏi mở để tôi tự kiểm tra xem đã hiểu VÌ SAO chưa. Chưa đưa đáp án, đợi tôi trả lời.

# PHẦN 2: BÀI ĐĂNG LÊN SỔ TAY
Đúng một khối Markdown, theo khuôn sau:

---
title: "{Chủ đề chính của buổi, không quá 70 ký tự}"
date: {NĂM-THÁNG-NGÀY}
permalink: /thong-ke-kinh-te/{SLUG MÔN}/ghi-bai/{NĂM-THÁNG-NGÀY}/
categories:
  - Đang học
  - {CHUYÊN MỤC}
tags:
  - {2–5 khái niệm chính}
toc: true
mathjax: true
---

## Vấn đề
Bài này giải quyết câu hỏi gì, vì sao câu hỏi đó đáng quan tâm (3–5 câu).

## Ý chính
Mỗi ý một tiêu đề ###, gồm: là gì, vì sao như vậy, ví dụ. Kèm vị trí nguồn.

## Công thức
Theo ĐẶC THÙ MÔN trong chỉ dẫn. Không có thì bỏ mục này.

## Dễ nhầm
Các cặp khái niệm hay bị nhầm và cách phân biệt.

## Liên hệ
Nối với các buổi trước hoặc với thực tế.

## Mình rút ra
(để trống, tôi tự viết)

Trước khi trả lời, tự kiểm tra: Phần 2 không còn nhãn [Cần kiểm tra], không có tên người, không có thông báo của lớp. Chỗ nào chưa chắc thì bỏ khỏi Phần 2 và chỉ nêu ở Phần 1.
```
{% endraw %}

## Đăng bài

1. Đọc mục *Cần kiểm tra* ở Phần 1, đối chiếu slide, sửa Phần 2 nếu cần.
2. Tự viết mục **Mình rút ra**.
3. Mở [trang tạo bài mới trên GitHub](https://github.com/LokiDinh/notes/new/main/_posts), đặt tên file `NĂM-THÁNG-NGÀY-ten-bai.md` (không dấu, nối bằng gạch ngang), dán Phần 2 vào, bấm **Commit changes**. Bài tự hiện trong trang môn học, miễn là giữ nguyên dòng chuyên mục thứ hai.

Không đưa lên GitHub: file ghi âm, file văn bản gốc, slide.

Các môn **Tiếng Anh** không nằm trong danh sách chọn: dùng cùng prompt, tự điền tên môn, đổi `permalink` thành `/tieng-anh/ghi-bai/NĂM-THÁNG-NGÀY/` và chuyên mục thứ hai thành `Tiếng Anh`.

## Prompt gộp chương

{% raw %}
```text
Từ các bài ghi tôi đã duyệt của {CÁC BUỔI / CHƯƠNG} (dán bên dưới hoặc có trong nguồn) và giáo trình, viết lại thành MỘT phần kiến thức môn {TÊN MÔN} theo chủ đề, không theo thứ tự buổi học.
- Gộp ý trùng, bỏ ví dụ lặp, giữ phần giải thích vì sao.
- Mở đầu bằng 3–4 câu nói các khái niệm trong chương nối với nhau thế nào.
- Nếu hai bài ghi nói khác nhau, liệt kê riêng ở cuối, ngoài khối Markdown, để tôi quyết định.
- Trả về một khối Markdown, bắt đầu từ tiêu đề cấp ###, theo ĐẶC THÙ MÔN trong chỉ dẫn.
```
{% endraw %}
