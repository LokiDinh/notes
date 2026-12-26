---
tieu_de: "Số 0 trên máy đo: không có chất, hay máy không nhìn thấy?"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
loai: chan-doan
the: [dữ liệu nhiều số 0, Tobit, mô hình hai phần]
thu_tu: 5
---
**Bản chất.** Nhiều số 0 trong `Y` có thể đến từ những cơ chế khác nhau, và cơ chế quyết định mô hình. *Tobit* giả định một cơ chế duy nhất vừa quyết định có mua hay không, vừa quyết định mua bao nhiêu. *Mô hình hai phần* tách hai quyết định đó ra. Với biến đếm, nhiều số 0 có thể hoàn toàn bình thường.

**Góc nhìn Hóa học.** Máy đo báo `0` vì hai lý do: mẫu thật sự không có chất, hoặc nồng độ nằm dưới ngưỡng phát hiện. Trường hợp đầu giống khách chủ động không mua. Trường hợp sau giống dữ liệu bị chặn ở ngưỡng, nơi Tobit hợp lý hơn. Chỗ ví dụ không còn đúng: hạ ngưỡng máy đo thì biết ngay số 0 thuộc loại nào; với khách hàng, bạn phải suy ra từ bối cảnh.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

| Bạn thấy | Nghĩa là | Nên làm |
| :--- | :--- | :--- |
| Số tiền chi, nhiều khách bằng 0 | Số 0 thật; "có mua không" và "mua bao nhiêu" có thể do hai cơ chế | Dùng mô hình hai phần (như Cragg), so với Tobit |
| Giá trị dồn ở ngưỡng ghi nhận | Dữ liệu bị chặn, phần dưới ngưỡng không thấy được | Cân nhắc Tobit, kiểm tra sai số chuẩn và phương sai không đổi |
| Số giao dịch mỗi tháng, nhiều số 0 | Biến đếm; nhiều số 0 chưa chắc là *thừa* số 0 | Bắt đầu bằng Poisson hoặc Negative Binomial, so số lượng số 0 dự báo với thực tế. Chỉ dùng ZIP hay ZINB khi có lý do tin có nhóm luôn bằng 0 |
