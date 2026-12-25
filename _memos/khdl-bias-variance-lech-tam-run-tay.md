---
tieu_de: "Bias–variance: đánh đổi giữa 'lệch tâm' và 'run tay'"
mon: khdl
trang: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/
loai: truc-giac
the: [bias–variance, đánh đổi, độ phức tạp mô hình]
thu_tu: 1
---
**Bản chất.** Lỗi ngoài mẫu gồm ba phần: bình phương độ chệch (bias), phương sai (variance) và nhiễu không giảm được. Khi đổi độ phức tạp, hai phần đầu thường đi ngược chiều, nên mục tiêu là chọn độ phức tạp cho tổng lỗi validation nhỏ nhất, không phải triệt tiêu cả hai.

**Góc nhìn Hóa học.** Pipet hiệu chuẩn sai khiến mọi lần hút đều lệch về một phía, giống bias; tay run lúc đọc vạch làm kết quả nhảy lung tung, giống variance. Chỗ ví dụ không còn đúng: ở phòng thí nghiệm, sửa dụng cụ giảm được cả hai cùng lúc; trong học máy với lượng dữ liệu cố định, hạ bên này thường đẩy bên kia lên.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp mô hình bỏ sót xu hướng → tăng độ phức tạp (cây sâu hơn, giảm $k$ ở kNN) để bớt lệch tâm.
- Gặp mô hình đổi hẳn hình dạng khi lấy mẫu train khác → tỉa cây hoặc tăng mức phạt $\alpha$ (Ridge, Lasso) để bớt run tay.
- Gặp mô hình hơi chệch mà lỗi validation thấp nhất → cứ chọn nó.
