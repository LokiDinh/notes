---
tieu_de: "Đọc cặp lỗi train và validation, đừng nhìn một con số lẻ"
mon: khdl
trang: /thong-ke-kinh-te/khdl-ung-dung/chuyen-de/bias-variance-qua-khop/
loai: chan-doan
the: [lỗi train, lỗi validation, thiếu khớp, quá khớp]
thu_tu: 2
---
**Bản chất.** Một con số lỗi đơn lẻ không cho biết mô hình hỏng ở đâu. Chỉ khi đặt lỗi train cạnh lỗi validation (qua xác thực chéo) và so với mức lỗi nghiệp vụ chấp nhận được, mới biết nên nới hay siết mô hình.

**Góc nhìn Hóa học.** Khi dựng đường chuẩn, người phân tích luôn đặt độ khớp trên dung dịch chuẩn (giống train) cạnh sai số của mẫu kiểm chứng mù (giống validation). Chỗ ví dụ không còn đúng: ở phòng thí nghiệm, mẫu kiểm chứng lệch mạnh thường do nhiễm bẩn hay sai thao tác; trong học máy, dữ liệu sạch vẫn tạo khoảng cách lớn nếu mô hình quá phức tạp.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

| Bạn thấy | Nghĩa là | Nên làm |
| --- | --- | --- |
| Cả hai lỗi đều cao | Thiếu khớp (chệch cao) | Tăng độ phức tạp, thêm biến giàu thông tin |
| Train thấp, validation cao | Quá khớp (phương sai cao) | Giảm độ phức tạp, điều chuẩn, thêm dữ liệu |
| Cả hai thấp và sát nhau | Khớp cân bằng | Giữ mô hình, chấm tập test một lần cuối |
