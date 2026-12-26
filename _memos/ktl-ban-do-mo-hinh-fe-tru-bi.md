---
tieu_de: "Fixed Effects như nút trừ bì: khử được cái cốc, không khử được dung môi bay hơi"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
loai: bay
the: [hiệu ứng cố định, dữ liệu bảng, yếu tố ẩn]
thu_tu: 6
---
**Bản chất.** *Hiệu ứng cố định* (FE) so mỗi đối tượng với chính nó qua thời gian. Nhờ đó, mọi yếu tố ẩn đứng yên, như vị trí cửa hàng, tự triệt tiêu. Nhưng yếu tố ẩn thay đổi theo thời gian vẫn còn nguyên, và FE cũng không chữa được *nhân quả ngược*, tức `Y` tác động lại `X`.

**Góc nhìn Hóa học.** Bấm nút trừ bì thì khối lượng cốc biến mất khỏi mọi lần cân, giống FE khử yếu tố đứng yên. Dung môi bay hơi trong lúc cân thì nút này bó tay, giống yếu tố ẩn đổi theo thời gian. Chỗ ví dụ không còn đúng: cái cốc nặng như nhau mãi mãi; còn đặc điểm "cố định" của cửa hàng có thể thay đổi khi dữ liệu kéo dài nhiều năm.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp câu "đã chạy FE nên hết nội sinh" → liệt kê những gì đổi theo thời gian mà mô hình chưa có, như đổi quản lý hay đối thủ mở cạnh bên. Đo được thì thêm vào.
- Gặp cú sốc chung cho mọi đối tượng, như Tết → thêm hiệu ứng cố định theo thời gian. Cách này không giúp gì với cú sốc riêng từng nơi.
- Gặp nghi ngờ nhân quả ngược, như cửa hàng bán chậm mới được tăng quảng cáo → FE không đủ. Cần biến công cụ, DiD hoặc thử nghiệm.
