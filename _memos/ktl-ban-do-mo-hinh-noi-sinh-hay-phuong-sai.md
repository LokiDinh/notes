---
tieu_de: "Nội sinh làm cân chỉ sai, phương sai thay đổi chỉ làm ghi sai biên sai số"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
loai: truc-giac
the: [nội sinh, phương sai thay đổi, sai số chuẩn]
thu_tu: 3
---
**Bản chất.** `β̂` là con số ước lượng tác động; sai số chuẩn cho biết con số đó chắc tới đâu. Phương sai thay đổi (sai số chỗ nhiều chỗ ít) làm sai số chuẩn sai, còn `β̂` trung bình vẫn đúng. Nội sinh (`X` liên quan đến phần sai số, thường do yếu tố ẩn) làm lệch chính `β̂`. Con số gốc đã lệch thì đổi sai số chuẩn hay tăng mẫu đều không cứu được.

**Góc nhìn Marketing.** Luôn giảm giá đúng ngày lĩnh lương thì hiệu quả khuyến mãi bị đo phồng lên, vì ngày lương vốn đã đông khách: đó là nội sinh. Cửa hàng lớn có doanh thu dao động mạnh hơn cửa hàng nhỏ: đó là phương sai thay đổi. Chỗ ví dụ không còn đúng: đợt khuyến mãi sau có thể chia nhóm đối chứng, còn dữ liệu lịch sử thì không.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp phương sai thay đổi hoặc tự tương quan (sai số kỳ này dính kỳ trước) → giữ OLS, đổi sang sai số chuẩn vững hoặc Newey-West. Ngoại lệ: mô hình có biến trễ của `Y` mà sai số tự tương quan thì `β̂` cũng lệch.
- Gặp bỏ sót biến → thêm biến kiểm soát, hoặc dùng FE nếu yếu tố ẩn không đổi theo thời gian. Gặp nhân quả ngược → cần biến công cụ (IV) hoặc đổi thiết kế.
- Gặp mẫu rất lớn mà còn nội sinh → đừng tin `p < 0,05`. Mẫu lớn chỉ làm ta chắc chắn hơn về một con số sai.
