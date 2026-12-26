# Hướng dẫn cho Claude: website sổ tay học tập của Đức Anh

> Nguồn chuẩn duy nhất về website. Đọc file này TRƯỚC khi làm bất kỳ việc gì với website.
> Khi cấu trúc, quy ước hay quy trình thay đổi, Claude cập nhật file này qua kết nối GitHub (repo `LokiDinh/notes`, nhánh `main`, đường dẫn `_claude/HUONG-DAN-CLAUDE.md`) và ghi ngày vào mục "Nhật ký thay đổi" cuối file.
> Thư mục `_claude/` bắt đầu bằng dấu gạch dưới nên Jekyll bỏ qua, file không xuất hiện trên website.

Cập nhật lần cuối: 26/12/2026 (3 Memo cho bài P-value)

---

## 0. Quy tắc làm việc (bắt buộc)

- Chủ trang: **Đinh Phan Đức Anh** (không viết "Phan Đình Đức Anh"). Trả lời bằng tiếng Việt.
- **Hỏi trước khi làm** mọi thay đổi trên website, trừ khi người dùng đã yêu cầu rõ việc đó trong tin nhắn.
- **Sau mỗi lần đẩy lên, chờ GitHub Pages build xong rồi kiểm tra trên trang thật** (mục 6). Không báo "xong" khi chưa kiểm tra.
- Phân vai để tiết kiệm token: **Gemini soạn nội dung và code**, Claude điều phối, chuyển file, kiểm tra và sửa lỗi nhỏ.
- Sửa thẳng file có sẵn, không tạo bản sao (`-v2`, `-copy`).
- **Kiểm định nội dung:** bộ hướng dẫn ở `_claude/KIEM-DINH.md` (phiếu từng bài và bảng thuật ngữ ở `_claude/kiem-dinh/`). Người dùng có thể yêu cầu kiểm định đầy đủ bất cứ lúc nào ("kiểm định bài 3", "kiểm định các bài chưa kiểm"); mỗi bài mới tự qua bước kiểm tra nhẹ (5.3 bước 11).
- **Memo (hộp ghi nhớ kiểu Kotler):** bộ quy tắc ở `_claude/MEMO.md` (mẫu Bridge Memo, 3 loại màu pastel). Phần chung đã triển khai 25/12/2026 (collection `_memos`, `_includes/memo.html`, trang `/memo/` trên menu chính); thêm Memo cho từng trang theo MEMO.md mục 7 khi người dùng yêu cầu, sau khi phần kiến thức của trang đã xong.
- Không đăng nguyên văn nội dung có bản quyền (giáo trình, slide) lên trang công khai; chỉ tổng hợp, diễn giải.
- Tiết kiệm token: chờ một lượt dài rồi kiểm tra một lần thay vì chụp màn hình liên tục; kiểm tra bằng script trước, chỉ chụp ảnh khi cần nhìn (hình minh họa, bố cục); không đọc lại toàn bộ nội dung Gemini viết, chỉ đọc thử một đoạn.

## 1. Bản đồ website

| Phần | Repo / nhánh | Địa chỉ |
| --- | --- | --- |
| Portfolio | `LokiDinh/LokiDinh.github.io` / `master` (academicpages) | https://lokidinh.github.io |
| Sổ tay (notes) | `LokiDinh/notes` / `main` (Minimal Mistakes remote theme 4.26.2, `baseurl: /notes`) | https://lokidinh.github.io/notes |
| Ôn thi lý thuyết hạng B | `LokiDinh/on-thi-hang-b` | https://lokidinh.github.io/on-thi-hang-b |
| WordPress cũ (vẫn còn chạy) | dpducanh, dpducanhnotes trên WordPress.com | chưa quyết định đóng |

### File quan trọng trong repo notes

- `_config.yml`: `search_full_content: true`, `enable_copy_code_button: true`; mặc định bài và trang dùng `sidebar: nav: "so-tay"`.
- `_data/navigation.yml`: menu `main` (thanh trên) và cây `so-tay` (cột trái).
- `assets/css/main.scss`: `$max-width: 1600px`, style cột phải `.side-extra` (ẩn dưới 1024px).
- `assets/js/side-extra.js`: cột phải "Thẻ từ khóa" và "Bài liên quan" trên màn hình rộng.
- `assets/js/ask-ai.js` + `assets/ask-ai-config.json`: nút "Sao chép & hỏi AI của bạn" (chọn Gemini / ChatGPT / Claude); nút "Hỏi notebook của tôi" chỉ hiện ở chế độ chủ trang (`#chu-trang`). Link notebook trong config còn trống.
- `_includes/footer/custom.html`: nạp ask-ai.js, side-extra.js; nạp MathJax 3 khi bài có `mathjax: true` (nhận `$...$`, `$$...$$`, `\(...\)`; bỏ qua `pre`/`code`).
- `_memos/`, `_data/memo.yml`, `_includes/memo.html`, `memo.md` → `/notes/memo/`: hộp Memo và trang tổng hợp (MEMO.md mục 6).
- `prompt-on-thi.md` → `/notes/prompt-on-thi/`: thư viện prompt Gemini (mẫu A quiz, B mô phỏng project, C quy trình project, D bài kiến thức).

### Các trang chính

- `/notes/thong-ke-kinh-te/`: trang chuyên mục; có "Môn học" và "Kiến thức học thuật tự tìm hiểu".
  - `/notes/thong-ke-kinh-te/heqtcsdl/`: môn Hệ quản trị CSDL; mô phỏng đồ án ở `mo-phong/` (index.html, style.css, data.js, engine.js, app.js).
  - `/notes/thong-ke-kinh-te/khdl-ung-dung/`: môn Khoa học dữ liệu ứng dụng (file `thong-ke-kinh-te/khdl-ung-dung/index.md`).
    - `quy-trinh/`: sơ đồ quy trình project (data.js).
    - `kien-thuc/`: bài tổng hợp kiến thức (`_posts/2026-12-20-khdl-ung-dung-tong-hop.md`).
    - `chuyen-de/<slug>/`: các bài chuyên đề; mô phỏng ở `chuyen-de/<slug>/mo-phong/index.html`.
  - `/notes/thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/`: bài bản đồ các nhóm mô hình (hình `assets/img/cay-chon-mo-hinh.svg` và `assets/img/nhom-mo-hinh/`; mô phỏng ở `mo-phong/noi-sinh/` và `mo-phong/hoi-quy-gia-mao/`).
  - `/notes/thong-ke-kinh-te/kien-thuc/p-value/`: bài P-value, bản nháp (file `_posts/2026-12-26-p-value.md`, hình `assets/img/p-value/`, mô phỏng ở `mo-phong/`). Bài kiến thức tự tìm hiểu dùng `categories: [Thống kê kinh tế]`, thêm tay vào `thong-ke-kinh-te.md` và `_data/navigation.yml`.
- Quiz: `tieng-anh/on-thi/*`, `tieng-phap/on-thi/phap-van-can-ban-3`.
- `/notes/tro-ly-lam-bai/` (file `tro-ly-lam-bai.md`, có trên menu chính và mục "Khác"): **bộ quy tắc gốc để Claude + Gemini hỗ trợ làm bài tập trên lớp**, kèm các lệnh để người dùng sao chép. Nhánh quy tắc từng môn lưu ở `_claude/lam-bai/<mã môn>.md`; trang có bảng "Các nhánh đã có" cần cập nhật khi thêm nhánh.

## 2. Cách ghi file lên GitHub

1. **Kết nối GitHub của Claude** (`create_or_update_file`):
   - Sửa file có sẵn phải truyền `sha` blob hiện tại (lấy bằng `get_file_contents`; với file lớn dùng `_save_result_to_file` rồi đọc dòng `SHA:` ở cuối).
   - Nội dung ≥ 2.000 ký tự: viết ra file trong thư mục làm việc rồi truyền `sha256:<hex>:<đường dẫn tuyệt đối>`. Dưới 2.000 ký tự thì viết thẳng.
   - Giới hạn **64 KB mỗi lần gọi**. File lớn hơn thì dùng cách 2.
2. **Trang upload của GitHub trong trình duyệt**: mở `https://github.com/LokiDinh/notes/upload/main/<thư mục>` (thư mục chưa có cũng được). Dùng JS tạo `File` → `DataTransfer` → gán vào `input[type=file]` → phát sự kiện `change` → chờ khoảng 6 giây → điền commit summary → bấm "Commit changes". Có thể đưa nhiều file vào cùng một thư mục trong một commit.
3. **Chuyển từ Gemini sang GitHub mà không đi qua ngữ cảnh của Claude**:
   1. Trong tab Gemini, gom nội dung vào biến `window.__...`.
   2. Thêm một nút tạm, `onclick` gọi `window.__gh = window.open(<trang upload>, 'ghup')`, rồi bấm nút thật (bằng ref).
   3. Trong tab GitHub, thêm listener `message` chỉ nhận origin `https://gemini.google.com` và lưu vào `sessionStorage` (còn nguyên khi chuyển trang upload khác trong cùng tab).
   4. Trong tab Gemini, gọi `window.__gh.postMessage({...}, 'https://github.com')`, rồi xóa nút tạm.
   5. Đóng tab GitHub sau khi xong.
4. Tải file thô để sửa trong máy làm việc: `curl https://raw.githubusercontent.com/LokiDinh/notes/main/<đường dẫn>` (được phép trong sandbox).

## 3. Làm việc với Gemini

- Mỗi môn có một sổ Gemini riêng, ghi trong bảng 5.1 kèm tài liệu dùng và tài liệu cần bỏ qua (ví dụ KHDL bỏ qua đồ án nhóm 06 / HomeCredit).
- Chế độ: **Neon**, cấp độ tư duy **Trung bình**.
- Gõ prompt **trên một dòng** (Enter là gửi).
- Prompt quá dài hoặc quá nhiều chữ in hoa có thể bị từ chối ("không được thiết kế để trợ giúp"): gửi lại bản ngắn gọn hơn.
- Kẹt ở "Đang kết nối với Gemini Notebook" quá lâu: tải lại trang và gửi lại.
- Câu trả lời dài (mô phỏng, nhiều SVG) có thể "suy nghĩ" 3–8 phút và giao diện ngừng cập nhật giữa chừng dù vẫn đang chạy: chờ khoảng 1 phút rồi tải lại trang để xem bản đã lưu; đừng tải lại liên tục. Nếu bản lưu dừng hẳn mà không có `</html>` hay `</svg>`, bấm "Ngừng tạo câu trả lời" rồi yêu cầu viết lại gọn hơn (HTML dưới 12.000 ký tự, mỗi SVG dưới 5.000 ký tự) hoặc chỉ phần bị thiếu.
- Cấp độ tư duy có thể tự trở về "Thấp" sau khi tải lại trang: kiểm tra nhãn nút chọn chế độ là "Neon Trung bình" trước khi gửi.
- Cuộc trò chuyện trong sổ chỉ hiện trong danh sách sau khi Gemini bắt đầu trả lời, và mở thẳng `/app/<mã>` ở tab khác sẽ bị chuyển về trang chủ: đó **không** có nghĩa là cuộc trò chuyện đã mất. Muốn xem bản đã lưu thì mở trang sổ rồi bấm vào cuộc trò chuyện trong danh sách "Các cuộc trò chuyện trước đây"; đừng gửi lại prompt chỉ vì tưởng bị mất.
- Dùng trình duyệt Chrome của người dùng (Claude in Chrome), không dùng trình duyệt tích hợp của app Claude: trình duyệt tích hợp chưa đăng nhập Google và Google yêu cầu xác minh video selfie.
- Lưu kết quả đã lấy vào `localStorage` của tab Gemini (ví dụ `__cd3_bai`, `__cd3_sim`) để không mất khi tải lại trang.
- Lấy code: `model-response` cuối → `code-block code` → `textContent`. Câu trả lời dài vẫn có thể đang chạy dù trông như xong: kiểm tra độ dài hai lần cách nhau 10 giây, và với HTML phải kết thúc bằng `</html>`.
- SVG: Gemini hiển thị thành hình xem trước (iframe), không có khối code. Lấy mã bằng cách ghi đè `navigator.clipboard.writeText` để bắt nội dung, rồi gọi `.click()` các nút "Sao chép tệp SVG".
- Trang Gemini bật Trusted Types: `DOMParser`, `innerHTML` bị chặn. Phân tích hoặc kiểm tra SVG/HTML ở tab GitHub hoặc trên trang thật.
- Kết quả của công cụ JS bị cắt khoảng 1.000 ký tự và chuỗi giống URL/cookie có thể bị chặn: trả về số đếm hoặc đoạn ngắn, dùng `get_page_text` khi cần đọc dài.

## 4. Quy ước nội dung

Các ký hiệu `<MA>`, `<TRANG_MON>`, `<THE>`... lấy từ bảng thông số môn học ở mục 5.1.

### Phần đầu bài chuyên đề (mọi môn)

```yaml
---
title: "Chuyên đề <N> · <Tên chủ đề>"
excerpt: "<1–2 câu tóm tắt>"
permalink: <TRANG_MON>chuyen-de/<slug>/        # bỏ /notes ở đầu
tags:
  - <THE>                    # thẻ nhận diện của môn, ví dụ "chuyên đề KHDL"
  - <Tên môn đầy đủ>
  - <12–15 thẻ từ khóa của chủ đề>
chuyen_de_stt: <N>
ban_nhap: true
mathjax: true                # bỏ nếu bài không có công thức
toc: true
toc_label: "Trong bài"
toc_sticky: true
---
```

- Tên file: `_posts/<ngày>-<MA>-<slug>.md`. Lấy ngày hiện tại theo **UTC**, nếu không bài có ngày trong tương lai sẽ không được Jekyll đăng.
- Ngay dưới phần đầu: link `[‹ <Tên môn>](/notes<TRANG_MON>)`, rồi hộp nháp:
  `**Bản nháp:** bài do AI soạn từ tài liệu bài giảng môn <Tên môn>, chưa được duyệt. Chuyên đề N/<tổng>, chặng X (...), liên quan Buổi ...` + dòng `{: .notice--warning}`.
- Toàn bộ thân bài nằm trong `{% raw %}` … `{% endraw %}`. Không lồng raw trong raw. Vì thân bài nằm trong raw, mọi đường dẫn viết tuyệt đối `/notes/...`, không dùng `relative_url`.
- Chỗ `[MO_PHONG]` thay bằng: `{% endraw %}` + iframe + link toàn màn hình + `{% raw %}`:
  `<iframe src="/notes<TRANG_MON>chuyen-de/<slug>/mo-phong/" title="..." loading="lazy" style="width:100%;height:<chiều cao>px;border:1px solid #d0d7de;border-radius:8px;"></iframe>` và `[Mở mô phỏng toàn màn hình ↗](...){: target="_blank"}`. Chiều cao iframe phải ≥ chiều cao nội dung mô phỏng (kiểm tra ở mục 6).
- Ô câu hỏi **luôn viết nhiều dòng** (viết một dòng sẽ làm Jekyll nuốt hết nội dung phía sau vào ô đầu tiên):

  ```html
  <details markdown="1">
  <summary>Câu hỏi: ...</summary>

  Câu trả lời.

  </details>
  ```

- Hộp nhấn mạnh: đoạn văn, dòng kế tiếp `{: .notice--info}` (hoặc `--warning`, `--success`).
- Code trong bài Gemini viết dùng rào `~~~python` (để không vỡ khối markdown bên ngoài).
- Công thức: `$...$` (trong dòng), `$$...$$` (riêng dòng). Trong công thức dùng `\vert` thay `|`; trong công thức nằm trên dòng văn (không phải dòng `$$` riêng, không phải code) **luôn viết `\_` thay cho `_`** (không thì kramdown hiểu cặp `_` là chữ nghiêng và nuốt mất; kramdown đổi `\_` về `_` nên MathJax vẫn đọc đúng); số thập phân viết `0{,}96` (không thì hiện "0, 96"). Lúc ghép bài, tự động đổi `(\d),(\d)` thành `$1{,}$2` bên trong các đoạn `$...$`, và đổi mọi `_` chưa thoát thành `\_` trong các đoạn `$...$` trên dòng văn (bỏ qua dòng bắt đầu bằng `$$` và khối `~~~`).
- Hình minh họa: `assets/img/<MA>/<slug>-<tên>.svg`, chèn bằng
  `![mô tả](/notes/assets/img/<MA>/<file>.svg)` + dòng chú thích `*Hình N. ...*` + `{: .text-center}`. SVG không đặt width/height cố định, có viewBox, chữ ≥ 13, không script, không link ngoài.

### Danh sách chủ đề của mỗi môn

- File `_data/<MA>-chuyen-de.yml`, mỗi mục có `stt, chang, slug, ten, buoi, mo_phong, rut_ra, trang_thai` (`chua` | `xong` | `loi`). Đầu file ghi chú thích tên các chặng.
- `mo_phong`: ý tưởng trang tương tác (người học thao tác gì, thấy gì thay đổi). `rut_ra`: điều người học cần hiểu ra (dùng cho hộp "Điều cần thấy").
- Xong một chủ đề thì đổi `trang_thai` của nó thành `xong`.

### Đoạn tự liệt kê chuyên đề trên trang môn học

Đặt trong mục `### Chuyên đề có mô phỏng` của trang môn, chỉ đổi `<THE>`:

```liquid
{% assign cd = site.posts | where_exp: "p", "p.tags contains '<THE>'" | sort: "chuyen_de_stt" %}
{% if cd.size > 0 %}
{% for p in cd %}
- [{{ p.title }}]({{ p.url | relative_url }}){% if p.ban_nhap %} _(bản nháp)_{% endif %}
{% endfor %}
{% else %}
_Đang chuẩn bị._
{% endif %}
```

## 5. Quy trình làm chuyên đề cho một môn

### 5.1. Bảng thông số các môn

| Thông số | KHDL |
| --- | --- |
| Tên môn | Khoa học dữ liệu ứng dụng |
| Mã `<MA>` (dùng trong tên file, thư mục hình, file danh sách) | `khdl` |
| Sổ Gemini | https://gemini.google.com/notebook/8d52da72-1f71-4df3-b375-4d9d718f5cd1 |
| Tài liệu dùng / bỏ qua | dùng "Buoi 1"–"Buoi 11", "bai_giang_..."; bỏ qua đồ án nhóm 06 / HomeCredit |
| Trang môn `<TRANG_MON>` | `/thong-ke-kinh-te/khdl-ung-dung/` |
| File danh sách chủ đề | `_data/khdl-chuyen-de.yml` (22 chủ đề, 4 chặng) |
| Thẻ nhận diện `<THE>` | `chuyên đề KHDL` |
| Kiểu trang tương tác | mô phỏng thuật toán (mục 5.4, kiểu A) |
| Code mẫu | Python, scikit-learn (`~~~python`) |
| Tiến độ | chuyên đề 1–7 xong (1 có lược đồ và 5 hình; 2 có 2 hình do Claude vẽ; 3 có 3 hình; 4 có 4 hình; 5 có 4 hình do Claude vẽ; 6 có 3 hình; 7 có 4 hình do Claude vẽ) |

Thêm môn mới: thêm một cột vào bảng này (mục 5.2).

### 5.2. Bắt đầu một môn mới

Người dùng sẽ mở một cuộc trò chuyện mới trong project và cho biết: tên môn, link sổ Gemini, mục trên website (ví dụ Thống kê kinh tế). Claude làm theo thứ tự, **hỏi người dùng duyệt ở bước 3 trước khi tạo gì trên repo**:

1. Đọc file này và trang chuyên mục liên quan.
2. Brainstorm với Gemini trong sổ của môn (chế độ Neon, Trung bình): chủ đề nào tài liệu dạy kỹ (ghi buổi), nên gộp hoặc bỏ gì, còn thiếu gì; mỗi chủ đề một ý tưởng trang tương tác; thứ tự học chia chặng. Prompt ngắn gọn trên một dòng (prompt quá dài từng bị từ chối).
3. Trình người dùng: danh sách chủ đề, chặng, kiểu trang tương tác (mục 5.4), mã `<MA>`, đường dẫn trang môn, thẻ nhận diện. Chờ duyệt.
4. Sau khi được duyệt:
   - tạo `_data/<MA>-chuyen-de.yml`;
   - tạo hoặc cập nhật trang môn (thêm mục "Chuyên đề có mô phỏng" với đoạn Liquid ở mục 4);
   - thêm môn vào `_data/navigation.yml` (cây `so-tay`) và trang chuyên mục nếu chưa có;
   - thêm cột vào bảng 5.1 của file này, ghi nhật ký.
5. Kiểm tra trên trang thật (mục 6): trang môn hiện "Đang chuẩn bị", menu trái có môn mới.

### 5.3. Làm một chuyên đề

1. Đọc `_data/<MA>-chuyen-de.yml`, lấy chủ đề `chua` có `stt` nhỏ nhất (hoặc chủ đề người dùng chỉ định).
2. Mở sổ Gemini của môn (Neon, Trung bình), **cuộc trò chuyện mới** cho mỗi chủ đề (dùng cho Prompt 1). Prompt 2 và Prompt 3 mỗi cái một cuộc trò chuyện mới khác. `localStorage` dùng chung giữa các tab Gemini nên lưu kết quả ở tab nào cũng lấy được ở tab khác.
3. **Prompt 1, bài viết** (một dòng): nêu "bài chuyên đề số N cho sổ tay học tập môn <Tên môn>: <tên chủ đề>", buổi liên quan, tài liệu cần bỏ qua, giọng văn học thuật dễ hiểu và giải thích "vì sao" trước "làm thế nào", bố cục `##` (mở đầu; các mục nội dung riêng của chủ đề, trong đó có một mục quy trình hoặc các bước nếu chủ đề có; `## Đoạn code mẫu` nếu môn có code, hoặc `## Ví dụ tính toán` nếu không; `## Mô phỏng` chỉ có dòng `[MO_PHONG]`; `## Câu hỏi tự kiểm tra` 3 câu; `## Tóm lại`). Kèm các yêu cầu định dạng ở mục 4: một khối ```markdown duy nhất, không front matter, không tiêu đề cấp 1, code dùng `~~~<ngôn ngữ>`, công thức `$...$` với `\vert`, notice, ô câu hỏi nhiều dòng, không `[cite]`, độ dài 1.500–2.200 từ.
   - **Thêm vào Prompt 1 các quy tắc diễn đạt** (KIEM-DINH mục 1 và 5.1): viết cho người nền Hóa học và Marketing, ít toán; mỗi mục theo thứ tự câu hỏi thực tế → ví dụ → đọc công thức bằng lời → công thức; giải nghĩa thuật ngữ ngay lần đầu kèm tiếng Anh, dùng đúng các dòng liên quan trong bảng thuật ngữ `_claude/kiem-dinh/thuat-ngu-<MA>.md` (nếu đã có, dán vào prompt); mỗi hình ảnh so sánh kèm một câu nói rõ chỗ không còn đúng; câu không quá 30 từ, đoạn không quá 5 câu; kết bài bằng việc cần làm và bẫy cần tránh.
4. Kiểm tra bằng script: các mục `##` đủ; đúng 1 dòng `[MO_PHONG]`; số `<details markdown="1">` = số `</details>` = 3, mỗi thẻ nằm riêng dòng; 0 ```; 0 `[cite`; 0 `{{` / `{%`; không có `|` trong công thức; số `$` trên mỗi dòng là số chẵn. Đọc thử một đoạn để xem có bám tài liệu không.
5. **Prompt 2, trang tương tác** (một dòng), theo kiểu của môn (mục 5.4). **Luôn gửi ở một cuộc trò chuyện mới khác trong cùng sổ Gemini của môn** (không gửi tiếp trong cuộc trò chuyện của bài viết: ngữ cảnh bài dài làm Gemini chạy rất lâu và cắt ngang câu trả lời); prompt tự đủ thông tin, nêu tên chủ đề. Có thể gửi ngay sau Prompt 1 và để chạy song song với Prompt 3. Yêu cầu chung: code gọn, tổng dưới 12.000 ký tự; một file index.html tự chứa (JS thuần, SVG/canvas, không thư viện hay link ngoài), tiếng Việt, nền sáng, cao khoảng 620px, co giãn ngang; mô tả cụ thể người học thao tác gì, thấy gì thay đổi (lấy từ `mo_phong`); một dòng nhận xét tự đổi theo trạng thái; hộp "Điều cần thấy" (lấy từ `rut_ra`); trả về đúng một khối ```html.
6. **Prompt 3, hình minh họa SVG** (một dòng), **cũng gửi ở một cuộc trò chuyện mới riêng** trong sổ Gemini của môn, prompt tự nêu tên bài và mô tả từng hình (gửi tiếp trong cuộc trò chuyện của bài từng treo 8 phút không ra gì): các hình SVG tĩnh, mỗi hình một khối ```svg, theo yêu cầu ở mục 4. Luôn có: (a) lược đồ quy trình hoặc các bước nếu bài có quy trình; (b) một hình cho mỗi khái niệm trực quan (loại biểu đồ, cơ chế, đồ thị, công thức có hình học). Yêu cầu chữ không đè nhau, không tràn khung. Lấy mã bằng cách bắt clipboard (mục 3), chỉ bấm nút "Sao chép tệp SVG", không bấm "Tải tệp SVG" (sẽ tải file về máy người dùng).
7. Ghép bài trong tab Gemini: phần đầu (mục 4) + thân bài (đổi dấu phẩy thập phân, thay `[MO_PHONG]`, chèn hình dưới tiêu đề tương ứng) + `{% endraw %}`.
8. Chuyển sang GitHub (mục 2.3): bài vào `_posts`, trang tương tác vào `<TRANG_MON>chuyen-de/<slug>/mo-phong/` (bỏ dấu `/` đầu khi làm đường dẫn upload), SVG vào `assets/img/<MA>/`. Trước khi đưa SVG lên, kiểm tra trong tab GitHub: phân tích không lỗi, không script hay link ngoài, chữ không tràn viewBox và không đè nhau (so getBoundingClientRect).
9. Đổi `trang_thai` của chủ đề thành `xong` (kết nối GitHub).
10. Chờ build một lần ở cuối, chạy kiểm tra ở mục 6, sửa lỗi nếu có, đóng tab GitHub. Cập nhật dòng "Tiến độ" trong bảng 5.1.
11. **Kiểm tra nhẹ** theo `_claude/KIEM-DINH.md` mục 2: script diễn đạt, tra nguồn 3–5 khẳng định chính, 2–3 test phá thử cho mô phỏng; ghi phiếu `_claude/kiem-dinh/<MA>-<slug>.md` và cập nhật bảng tình trạng (KIEM-DINH mục 10). Lỗi P2/P3 sửa luôn; lỗi P0/P1 báo người dùng. Sau đó báo cáo ngắn cho người dùng, kèm điểm và các lỗi còn mở.

### 5.4. Kiểu trang tương tác theo loại môn

| Kiểu | Hợp với | Yêu cầu riêng |
| --- | --- | --- |
| A. Mô phỏng thuật toán, dữ liệu | KHDL, máy học, thống kê ứng dụng | Dữ liệu tự sinh bằng RNG có seed cố định (mulberry32), nút "Đổi seed". **Đơn vị và thang số liệu phải làm lộ rõ hiện tượng** (bài chuẩn hóa: thu nhập theo tháng làm hiệu ứng mờ, phải đổi sang triệu đồng/năm). Xử lý trường hợp suy biến (phương sai 0 thì hiện "Không xác định"). Kiểm tra số liệu hiển thị với giá trị lý thuyết |
| B. Mô phỏng mô hình, kiểm định | Kinh tế lượng, thống kê | Thanh kéo tham số thật (cỡ mẫu, hệ số, mức ý nghĩa, mức tương quan); hiện ước lượng, sai số chuẩn, khoảng tin cậy, p-value thay đổi theo; có chế độ lặp nhiều mẫu để thấy phân phối của ước lượng |
| C. Đồ thị kinh tế có thanh kéo | Kinh tế học quản lý, vi mô, vĩ mô | Vẽ đường cung, cầu, chi phí, doanh thu; kéo tham số thấy điểm cân bằng hoặc điểm tối ưu dịch chuyển; hiện số liệu tại điểm đó; kiểm tra điều kiện tối ưu (MR = MC...) đúng về toán |
| D. Mô phỏng truy vấn, giao dịch | Hệ quản trị CSDL | Bảng dữ liệu mẫu nhỏ; chọn hoặc gõ thao tác, thấy kết quả và các bước thực thi (khóa, nhật ký, chỉ mục); tham khảo mô phỏng có sẵn ở `thong-ke-kinh-te/heqtcsdl/mo-phong/` |
| E. Quiz, luyện tập | Ngoại ngữ (tiếng Anh, tiếng Pháp) | Dùng mẫu A trong `/notes/prompt-on-thi/` và cấu trúc các trang quiz có sẵn; đáp án chỉ hiện sau khi chọn; câu hỏi lấy từ tài liệu môn, không chép nguyên văn giáo trình |

## 6. Kiểm tra sau khi đăng (bắt buộc)

1. Build: `fetch('https://api.github.com/repos/LokiDinh/notes/actions/runs?per_page=3')`. Commit mới nhất phải `completed success`. Các lượt `cancelled` là do bị lượt sau thay thế, không phải lỗi. Build mất khoảng 1–3 phút.
2. Trang bài (thêm `?v=<số>` để tránh cache), một script đếm:
   - số `h2` có chữ đúng bằng số mục;
   - `details` = 3 và `details details` = 0;
   - có `.notice--warning`;
   - `mjx-container` > 0 nếu có công thức, 0 `mjx-merror`, **0 ký tự `$` còn sót** trong chữ hiển thị, không còn `{,}`;
   - không còn `{%`, `{{`, `MO_PHONG`, `[cite`, `~~~`, ```;
   - 1 iframe; ảnh trong bài đều `naturalWidth > 0`.
3. Mô phỏng: mở trang mô phỏng → `read_console_messages` (chỉ lỗi) phải trống → bấm thử mọi nút hoặc chế độ bằng JS và đọc các con số, đối chiếu với giá trị lý thuyết → trong bài, chiều cao nội dung iframe ≤ chiều cao khung.
4. Hình: chụp hoặc phóng to từng hình xem chữ có đè, có tràn không.
5. Trang môn học (`/notes<TRANG_MON>`) liệt kê bài mới đúng thứ tự.
6. Nhắc người dùng: nếu chưa thấy thay đổi thì làm mới bằng Cmd/Ctrl + Shift + R (ảnh có thể được lưu tạm khoảng 10 phút).

## 7. Lỗi đã gặp và cách tránh

| Lỗi | Cách tránh |
| --- | --- |
| Ô câu hỏi viết trên một dòng làm phần 2–5 của bài bị ẩn | Luôn viết `<details>` nhiều dòng (mục 4) |
| Công thức hiện `$r$` thô | `mathjax: true` trong phần đầu bài; footer đã nhận `$` |
| `0,96` thành "0, 96" trong công thức | Viết `0{,}96` |
| `classes: wide` đẩy mục lục lên đầu trang | Không dùng |
| Raw lồng trong raw bị lỗi Liquid | Chỉ một cặp raw/endraw quanh thân bài, tách ra khi chèn iframe |
| ``` lồng nhau làm vỡ khối markdown của Gemini | Yêu cầu `~~~python` |
| Mô phỏng có hiệu ứng mờ vì thang số liệu | Kiểm tra số liệu mô phỏng có làm lộ rõ hiện tượng không |
| Chữ trong SVG tràn khung hoặc đè mũi tên | Kiểm tra bằng script và xem ảnh trước khi báo xong |
| File > 64 KB không gửi được qua kết nối GitHub | Dùng trang upload trong trình duyệt |
| `create_or_update_file` với tham chiếu sha256 báo lỗi khi file < 2.000 ký tự | Viết nội dung thẳng |
| Mô phỏng bị Gemini cắt ngang ở khoảng 21.000 ký tự khi gửi tiếp trong cuộc trò chuyện của bài | Gửi Prompt 2 ở cuộc trò chuyện mới, yêu cầu code dưới 12.000 ký tự |
| Gemini vẽ SVG quá lâu (hơn 20 phút) hoặc trả lời "Tôi không thể trợ giúp về điều đó" | Chờ tối đa khoảng 10 phút; nếu vẫn chưa có, Claude tự vẽ hình SVG đơn giản trong máy làm việc (Python sinh mã, `rsvg-convert` xem ảnh, kiểm tra chữ tràn/đè bằng getBBox trên trang thật) rồi đẩy bằng kết nối GitHub |
| `$\hat{\beta}_{\text{OLS}}$` xuất hiện hai lần trong một đoạn bị hiện `$` thô (kramdown nuốt cặp `_`) | Viết `\_{` trong dòng văn; kiểm tra 0 ký tự `$` sót trên trang thật |
| Mô phỏng hai cột xếp chồng ở ≤760px làm hình phóng to, khung cần cao 1.500px | Điểm ngắt xếp chồng đặt ở 600px và giới hạn bề rộng hình; đo chiều cao nội dung ở 954, 760, 700px trước khi chọn chiều cao iframe |
| `\hat{y}_i` và `x_{ij}` cùng đoạn bị kramdown nuốt `_`, hiện `$` và `{,}` thô (chuyên đề 7) | Thoát mọi `_` trong công thức trên dòng văn khi ghép bài (mục 4) |
| Bias² ước lượng từ 20 lần lấy mẫu bị thổi phồng ở bậc cao (trung bình 20 đường còn nhiễu) | Trừ `s²/R` khỏi bias² và chia phương sai cho `R − 1`; nói chung: đối chiếu mọi con số mô phỏng với lý thuyết ở cả hai đầu thang |
| Ở màn hình 1024px, khung bài chỉ rộng khoảng 567px nên mô phỏng có điểm ngắt 600px vẫn xếp chồng, cao gấp đôi khung (chuyên đề 2) | Đo chiều cao nội dung cả ở 567px; nếu hai cột còn đọc được thì hạ điểm ngắt xuống 480px và giảm bề rộng tối thiểu cột phải |

## 8. Việc đang chờ (người dùng quyết định)

- Kiểm định đầy đủ 7 bài KHDL đã đăng theo `_claude/KIEM-DINH.md`; chạy thử trước với bài 3 (bias–variance), hỏi người dùng trước khi bắt đầu.
- KHDL: chuyên đề 8 trở đi (danh sách ở `_data/khdl-chuyen-de.yml`); có thể đặt lịch chạy hằng ngày 05:00 giờ Việt Nam cho từng môn (lời nhắn của lịch chỉ cần nêu tên môn, đọc file này và làm mục 5.3).
- Các môn khác: chưa bắt đầu; người dùng sẽ mở cuộc trò chuyện riêng cho từng môn trong project Creator_Web (mục 5.2).
- Trang ôn thi KHDL (mẫu A), xem lại mục 5.2/5.3 bài tổng hợp, link NotebookLM cho ask-ai-config, phần placeholder của portfolio, quyết định về WordPress cũ, xóa file tạm trên Drive ("Ban do cac nhom mo hinh - nguon cho Gemini").
- Memo cho các trang còn lại theo `_claude/MEMO.md` mục 7 (đã có: chuyên đề 3 KHDL, bài bản đồ các nhóm mô hình, bài P-value); người dùng báo khi phần kiến thức của trang đã xong.
- Người dùng đã cân nhắc và **chọn giữ canh trái** (không canh đều) cho đoạn văn.

## Nhật ký thay đổi

- 21/12/2026: tạo file; đã có chuyên đề 1 (EDA, kèm 5 hình minh họa) và chuyên đề 2 (chuẩn hóa).
- 21/12/2026: tổng quát hóa cho nhiều môn: bảng thông số môn (5.1), quy trình bắt đầu môn mới (5.2), quy trình chuyên đề dùng chung (5.3), 5 kiểu trang tương tác theo loại môn (5.4), đoạn Liquid liệt kê chuyên đề dùng chung (mục 4).
- 21/12/2026: xong chuyên đề 3 KHDL (bias–variance, 3 hình). Theo yêu cầu người dùng: Prompt 2 (trang tương tác) luôn làm ở một cuộc trò chuyện mới riêng trong sổ Gemini của môn (5.3 bước 5); thêm lưu ý khi Gemini chạy lâu, dùng Chrome thay trình duyệt tích hợp (mục 3); thêm 2 lỗi vào mục 7.
- 21/12/2026: xong chuyên đề 4 KHDL (xác thực chéo, 4 hình, mô phỏng có chế độ thử 200 random_state). Prompt 3 (hình SVG) chuyển sang cuộc trò chuyện mới riêng (5.3 bước 2, 6); chỉ bấm "Sao chép tệp SVG".
- 21/12/2026: xong chuyên đề 5 KHDL (rò rỉ dữ liệu và Pipeline). Bài và mô phỏng do Gemini soạn (mô phỏng: AUC 30 seed, cách sai ≈ 0,91, cách đúng ≈ 0,49; iframe cao 1000px vì ở bề rộng khoảng 700px nội dung cao khoảng 995px). Gemini vẽ SVG quá lâu và từ chối một lần nên Claude tự vẽ 4 hình. Thêm lưu ý mở lại cuộc trò chuyện từ danh sách của sổ (mục 3) và một lỗi vào mục 7.
- 21/12/2026: xong chuyên đề 6 KHDL (OLS, Ridge, Lasso). Gemini soạn bài, mô phỏng (mặt phẳng β₁–β₂ với hình tròn/hình thoi, đường đi hệ số, bảng hệ số và MSE; đối chiếu: OLS x₁, x₂ ngược dấu, Ridge α=1 chia đều hệ số cặp đa cộng tuyến, Lasso loại dần về 0) và 3 hình SVG (lần này Gemini vẽ nhanh, khoảng 2 phút). Claude sửa CSS hộp "Điều cần thấy" và điểm ngắt của mô phỏng, iframe 660px; thêm quy ước `}\_{` và 2 lỗi vào mục 7.
- 21/12/2026: xong chuyên đề 7 KHDL (Hồi quy Logistic). Gemini soạn bài và mô phỏng (sigmoid, thanh kéo β0, β1, τ, nút Khớp tối ưu; đối chiếu: τ = 0,5 cho x* = 30%, τ = 0,2 cho x* = 23,1%, β1 = 0 hiện "Không xác định"); cuộc trò chuyện vẽ SVG không bắt đầu trả lời sau 14 phút nên Claude tự vẽ 4 hình. Quy ước công thức đổi thành luôn thoát `_` trên dòng văn (mục 4), thêm 1 lỗi vào mục 7. Claude vẽ 2 hình cho chuyên đề 2 (khoảng cách trước/sau chuẩn hóa; histogram gốc, z-score, log), bỏ lược đồ Pipeline vì chuyên đề 5 đã có.
- 21/12/2026: thêm bộ kiểm định nội dung `_claude/KIEM-DINH.md` (brainstorm với Gemini): quy tắc diễn đạt cho người nền Hóa học/Marketing đưa vào Prompt 1 (5.3 bước 3), thêm bước 11 kiểm tra nhẹ sau mỗi bài, dòng trỏ ở mục 0, việc chờ ở mục 8.
- 21/12/2026: kiểm định đầy đủ và sửa chuyên đề 2 KHDL (chuẩn hóa) theo KIEM-DINH; thêm 1 lỗi vào mục 7. Claude vẽ 2 hình cho chuyên đề 2 (khoảng cách trước/sau chuẩn hóa; histogram gốc, z-score, log), bỏ lược đồ Pipeline vì chuyên đề 5 đã có.
- 22/12/2026: thêm trang `/tro-ly-lam-bai/` (bộ quy tắc gốc Claude + Gemini làm bài tập, nhánh theo môn ở `_claude/lam-bai/`) và mục menu "Trợ lý làm bài".
- 24/12/2026: bài bản đồ các nhóm mô hình có 4 hình và 2 mô phỏng. Khung iframe của bài này tự cao theo nội dung bằng `onload="this.style.height=(this.contentDocument.documentElement.scrollHeight+30)+'px'"`, nên không bị cắt trên điện thoại; dùng được cho các bài sau. Yêu cầu gửi Gemini nên tránh chữ "giả mạo" (từng bị từ chối).
- 25/12/2026: thêm bộ quy tắc Memo `_claude/MEMO.md` (brainstorm với Gemini, người dùng chọn mẫu B "Bridge Memo", màu pastel, loại Bẫy cam pastel, nhãn chỉ gồm biểu tượng + tên loại); dòng trỏ ở mục 0, việc chờ ở mục 8. Chưa triển khai trên website.
- 25/12/2026: người dùng chọn đặt trang tổng hợp Memo `/memo/` trên menu chính (ghi ở MEMO.md mục 6, bước 5).
- 25/12/2026: triển khai Memo lần đầu (MEMO.md mục 6): collection `_memos`, `_data/memo.yml`, `_includes/memo.html`, CSS pastel (kèm bộ màu tối chờ `data-theme="dark"`), trang `/memo/` có lọc theo môn và loại, mục "Memo" trên menu chính; 3 Memo cho chuyên đề 3 KHDL (Gemini Neon mức Thấp soạn, Claude kiểm tra nhẹ và sửa câu Bản chất của Memo 1).
- 26/12/2026: thêm 3 Memo cho bài bản đồ các nhóm mô hình, xếp vào môn `kinh-te-luong` (Gemini Neon mức Trung bình đề xuất và soạn, Claude kiểm tra nhẹ và sửa). Giới hạn độ dài Memo nới tới 250–300 từ khi cần (MEMO.md mục 2, 4).
- 26/12/2026: bài bản đồ các nhóm mô hình có thêm 7 Memo (tổng 10), là ngoại lệ cho bài tổng hợp dài (MEMO.md mục 4). Cách làm: thảo luận nút thắt với Gemini qua nhiều lượt, người dùng duyệt danh sách, rồi mới soạn. Gemini treo khi tệp dài khoảng 78.000 ký tự, chạy được với khoảng 39.000; một số tệp bị từ chối, khi đó mở cuộc trò chuyện mới và hỏi ngắn, không kèm tệp. Mức suy nghĩ của Neon tự về Thấp ở mỗi cuộc trò chuyện mới, phải đặt lại Trung bình.
- 26/12/2026: thêm bài kiến thức P-value theo mục 5.3 (không thuộc môn nào nên dùng cuộc trò chuyện Gemini thường, không dùng sổ). Gemini Neon Trung bình soạn bài, mô phỏng, 4 hình ở 3 cuộc trò chuyện song song, xong trong khoảng 2 phút. Claude tính sẵn số cho ví dụ rồi đưa vào prompt để Gemini không tự đặt số. Bản nháp chuyển qua nhánh tạm (upload vào `_claude/tam/`), tải về máy làm việc sửa và thử, rồi mới đẩy lên `main`; xong thì xóa nhánh tạm.
- 26/12/2026: kiểm định đầy đủ và sửa bài P-value theo KIEM-DINH (4 lỗi P1, 15 lỗi P2/P3); lập bảng thuật ngữ `_claude/kiem-dinh/thuat-ngu-kien-thuc.md` cho nhóm bài kiến thức tự tìm hiểu, dán các dòng liên quan vào Prompt 1 khi viết bài mới.
- 26/12/2026: thêm 3 Memo cho bài P-value, xếp vào môn `kinh-te-luong` (Gemini Neon mức Thấp soạn từ prompt có sẵn nút thắt và số liệu, Claude viết lại ví dụ chưa khớp; người dùng duyệt nháp trước khi đẩy). Không làm Memo về `p ≥ 0,05` vì trùng với `ktl-ban-do-mo-hinh-p-value-chan-doan`.
