---
tieu_de: "Cứ thêm dữ liệu là mô hình sẽ khá hơn?"
mon: khdl
trang: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/
loai: bay
the: [thêm dữ liệu, thiếu khớp, cỡ mẫu]
thu_tu: 3
---
**Bản chất.** Thêm quan sát chủ yếu làm giảm phương sai, nên chỉ cứu được mô hình đang quá khớp. Mô hình thiếu khớp vì quá đơn giản thì tăng cỡ mẫu gấp nhiều lần vẫn giữ nguyên độ chệch.

**Góc nhìn Marketing.** Chạy một thông điệp chung cho mọi lứa tuổi thì phủ gấp đôi khách mới vẫn không cứu được tỷ lệ chuyển đổi; phải chia lại phân khúc. Chỗ ví dụ không còn đúng: trong Marketing, phủ rộng hơn vẫn có thể tăng nhận diện thương hiệu; trong học máy, thêm dòng dữ liệu cho mô hình thiếu khớp gần như không kéo lỗi validation xuống.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp cả lỗi train và validation đều cao → đừng gom thêm dòng; thêm biến mới hoặc tăng độ phức tạp.
- Gặp train rất thấp mà validation cao → lúc này mới nên thu thêm quan sát.
- Gặp câu hỏi "có nên thêm dữ liệu không?" → soi cặp lỗi trước, hoặc vẽ đường cong học (learning curve) theo cỡ mẫu.
