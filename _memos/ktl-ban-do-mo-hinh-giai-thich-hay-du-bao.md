---
tieu_de: "Giải thích hay dự báo: đừng lấy nhiệt kế đi tìm nguyên nhân sốt"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
loai: bay
the: [giải thích và dự báo, nhân quả, chọn mô hình]
thu_tu: 1
---
**Bản chất.** Có hai loại câu hỏi. Câu hỏi giải thích cần `β̂`, tức hệ số ước lượng tác động của `X` lên `Y`, không lệch khỏi tác động thật. Câu hỏi dự báo chỉ cần `ŷ`, tức giá trị dự báo, sát thực tế trên dữ liệu mới. Vì vậy mô hình dự báo chấp nhận hệ số lệch một chút để kết quả ổn định hơn.

**Góc nhìn Marketing.** Khách hay mở email thường sắp mua hàng, nên tỷ lệ mở email dự báo đơn rất tốt. Nhưng ép khách mở email không tự làm tăng đơn. Mở email là dấu hiệu đi kèm (giúp `ŷ` chuẩn), không phải đòn bẩy (không phải tác động mà `β̂` cần đo). Chỗ ví dụ không còn đúng: với email, bạn chạy A/B test là biết ngay; với dữ liệu kinh tế, thường khó thử nghiệm ngẫu nhiên.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp câu hỏi "`X` tác động bao nhiêu" → lo thiết kế trước: OLS có biến kiểm soát, hiệu ứng cố định (FE), biến công cụ (IV) hoặc DiD. Không đọc feature importance thành nhân quả, vì nó chỉ cho biết biến nào giúp dự báo.
- Gặp câu hỏi "tháng tới bao nhiêu" → so sai số ngoài mẫu với một mô hình nền đơn giản. Không chọn biến theo `p-value`, vì biến có ý nghĩa thống kê vẫn có thể dự báo kém.
- Gặp `R²` trong mẫu rất cao → chưa vội mừng. Nó chỉ đo độ khớp với dữ liệu đã có, không trả lời câu hỏi nào ở trên.
