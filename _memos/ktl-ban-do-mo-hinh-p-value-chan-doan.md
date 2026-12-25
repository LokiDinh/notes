---
tieu_de: "Kiểm định chẩn đoán: không thấy vết nứt chưa chắc bình còn nguyên"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
loai: chan-doan
the: [kiểm định chẩn đoán, p-value, giả thuyết không]
thu_tu: 2
---
**Bản chất.** Kiểm định chẩn đoán soi xem giả định của mô hình có bị vi phạm không. Nó thường đặt giả thuyết không (`H₀`) là "giả định đúng". `p-value` là xác suất thấy dữ liệu lệch ít nhất đến mức này nếu `H₀` đúng. Vì vậy `p ≥ 0,05` chỉ nghĩa là chưa đủ bằng chứng bác bỏ, không phải giấy chứng nhận giả định đúng.

**Góc nhìn Hóa học.** Que thử không đổi màu chưa chắc dung dịch sạch, vì tạp chất có thể nằm dưới ngưỡng phát hiện. Que không đổi màu giống `p ≥ 0,05`; tạp chất giống lỗi giả định chưa lộ ra. Chỗ ví dụ không còn đúng: ngưỡng của que thử cố định, còn kiểm định thống kê càng nhạy khi mẫu càng lớn.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

| Bạn thấy | Nghĩa là | Nên làm |
| :--- | :--- | :--- |
| Breusch-Pagan `p = 0,24`, mẫu nhỏ | Chưa phát hiện phương sai thay đổi; có thể vì mẫu nhỏ nên khó thấy | Viết "chưa đủ bằng chứng"; báo cáo thêm sai số chuẩn vững cho chắc |
| ADF `p = 0,30` | `H₀` của ADF ngược lại, là "chuỗi không dừng", và ta chưa bác bỏ được | Đối chiếu KPSS (đặt `H₀` là "dừng"), rồi mới quyết định lấy sai phân |
| Breusch-Pagan và RESET đều không bác bỏ | Mới soi phương sai và dạng hàm. Tính ngoại sinh (`X` không liên quan đến sai số) chưa được kiểm tra | Biện luận bằng thiết kế nghiên cứu, đừng kết luận "mô hình đúng" |
