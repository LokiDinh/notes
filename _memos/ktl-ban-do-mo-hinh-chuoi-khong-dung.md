---
tieu_de: "Hai chuỗi cùng trôi: tình cờ đi chung đường hay có sợi dây buộc nhau?"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
loai: chan-doan
the: [chuỗi không dừng, quan hệ ảo, đồng liên kết]
thu_tu: 7
---
**Bản chất.** *Chuỗi không dừng* trôi đi mà không quay về một mức cố định, vì mỗi cú sốc để lại dấu vết mãi. Hồi quy thẳng hai chuỗi như vậy dễ ra `R²` cao và `p` nhỏ dù chúng độc lập. Nhưng lấy sai phân ngay cũng có thể sai. Nếu hai chuỗi *đồng liên kết*, tức cùng trôi mà khoảng cách giữa chúng vẫn ổn định, sai phân sẽ vứt mất quan hệ dài hạn đó.

**Góc nhìn Marketing.** Số người theo dõi fanpage và giá vàng cùng trôi lên: chỉ tình cờ đi chung đường. Giá bán lẻ và giá nhập của cùng một mặt hàng cũng trôi, nhưng có sợi dây buộc nhau: lệch quá xa thì sẽ kéo lại. Chỗ ví dụ không còn đúng: ở đây bạn đoán được nhờ hiểu ngành hàng; với dữ liệu thật phải kiểm định, và sợi dây có thể đứt khi đổi nhà cung cấp.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

| Bạn thấy | Nghĩa là | Nên làm |
| :--- | :--- | :--- |
| `R²` rất cao, nhưng phần dư cũng trôi theo thời gian | Nghi quan hệ ảo | Chưa đọc `p-value`. Kiểm tra tính dừng từng chuỗi bằng ADF và KPSS |
| Hai chuỗi không dừng, có đồng liên kết | Có quan hệ dài hạn thật để ước lượng | Dùng VECM, hoặc ARDL dạng hiệu chỉnh sai số nếu không có biến `I(2)` (phải sai phân hai lần mới dừng) |
| Hai chuỗi không dừng, không thấy đồng liên kết | Chưa có bằng chứng về sợi dây dài hạn | Lấy sai phân rồi phân tích quan hệ ngắn hạn |
