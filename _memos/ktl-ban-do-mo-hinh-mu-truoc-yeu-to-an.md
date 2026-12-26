---
tieu_de: "Máy đo xịn hơn vẫn không thấy chất nó không đo: PSM, Double ML và yếu tố ẩn"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
loai: truc-giac
the: [PSM, Double ML, yếu tố ẩn]
thu_tu: 9
---
**Bản chất.** *Ghép cặp điểm xu hướng* (PSM) tìm cho mỗi người nhận can thiệp một người giống họ nhưng không nhận. *Double ML* dùng học máy để loại ảnh hưởng của nhiều biến cùng lúc, kể cả quan hệ cong. Cả hai chỉ xử lý được những biến có trong dữ liệu. Chúng đều giả định không còn yếu tố ẩn, và giả định này không kiểm định trực tiếp được.

**Góc nhìn Hóa học.** Đổi sang máy quang phổ đời mới, bạn tách các tín hiệu chồng nhau tốt hơn, giống Double ML xử lý nhiều biến phức tạp. Nhưng tạp chất không hấp thụ ở bước sóng đang đo thì máy nào cũng không thấy, giống yếu tố ẩn. Chỗ ví dụ không còn đúng: trong phòng thí nghiệm, bạn đổi bước sóng rồi đo lại; dữ liệu cũ thiếu biến thì thường không đo lại được.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp câu "đã dùng Double ML nên kết quả là nhân quả" → hỏi ngay yếu tố nào vừa khiến khách nhận ưu đãi, vừa khiến họ mua nhiều, mà dữ liệu không có.
- Gặp kết quả đẹp → kiểm tra *vùng chồng lấn*: mỗi kiểu khách phải có cả người nhận lẫn người không nhận. Thiếu nó, mô hình so những người không so được.
- Gặp nghi ngờ có yếu tố ẩn → đổi thiết kế, không đổi thuật toán: thử nghiệm ngẫu nhiên, hoặc biến công cụ, DiD, RDD khi bối cảnh cho phép.
