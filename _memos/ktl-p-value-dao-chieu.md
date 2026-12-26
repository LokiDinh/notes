---
tieu_de: "Thuốc thử đổi màu chưa chắc mẫu có chất: P-value và câu hỏi ngược"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/p-value/
loai: truc-giac
the: [p-value, giả thuyết không, báo động giả]
thu_tu: 1
---
**Bản chất.** P-value cho biết dữ liệu lệch cỡ này hiếm đến đâu *nếu* thật ra không có khác biệt. Nó không trả lời câu hỏi ngược: đã thấy dữ liệu này rồi thì khả năng có khác biệt thật là bao nhiêu. Muốn trả lời câu ngược, phải biết thêm hiệu ứng thật vốn hiếm hay phổ biến.

**Góc nhìn Hóa học.** Một thuốc thử chỉ đổi màu nhầm ở 5% mẫu sạch, và phát hiện được 80% mẫu nhiễm. Thử 1.000 mẫu, trong đó 100 mẫu nhiễm thật: trung bình 80 mẫu nhiễm đổi màu, kèm 45 mẫu sạch đổi màu nhầm. Vậy 36% số mẫu đổi màu là báo động giả, dù thuốc thử chỉ nhầm 5%. Chỗ ví dụ không còn đúng: tỷ lệ mẫu nhiễm có thể tra từ hồ sơ các lô trước, còn tỷ lệ ý tưởng marketing hiệu quả thật thường phải ước đoán.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp câu "`p = 0,03` nên chắc 97% là đúng" → sửa lại: nếu không có khác biệt, chỉ 3% số lần cho kết quả lệch ít nhất cỡ này.
- Gặp `p` nhỏ từ một ý tưởng khó tin → chạy lại thử nghiệm lần nữa trước khi dồn ngân sách.
- Gặp danh sách nhiều ý tưởng "thắng" cùng lúc → coi như trong đó có báo động giả, ưu tiên kiểm tra lại ý tưởng tốn tiền nhất.
