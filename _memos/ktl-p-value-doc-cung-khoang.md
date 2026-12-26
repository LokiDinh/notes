---
tieu_de: "P-value là chuông báo, khoảng tin cậy mới cho biết chuyện lớn cỡ nào"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/p-value/
loai: chan-doan
the: [p-value, khoảng tin cậy, độ lớn hiệu ứng, cỡ mẫu]
thu_tu: 2
---
**Bản chất.** P-value cho biết dữ liệu có khó khớp với giả định "không khác biệt" hay không. Khoảng tin cậy 95% cho biết những mức chênh lệch nào còn khớp với dữ liệu, từ thấp nhất đến cao nhất. Muốn quyết định thì cần khoảng này, vì nó mang đơn vị kinh doanh.

**Góc nhìn Marketing.** P-value giống tin nhắn "doanh số có biến động". Khoảng tin cậy giống dòng ghi thêm "tăng từ 2 đến 6 điểm phần trăm", nhờ đó bạn mới tính được lời lỗ. Chỗ ví dụ không còn đúng: báo cáo doanh số ghi con số đã xảy ra. Khoảng tin cậy là ước lượng, và 95% nói về độ tin cậy của cách tính, không phải khả năng riêng khoảng này đúng.
{: .memo__goc-nhin}

**Ứng xử thực chiến** (thử nghiệm email, chênh lệch tính bằng điểm phần trăm)

| Bạn thấy | Nghĩa là | Nên làm |
| :--- | :--- | :--- |
| Khoảng −2,4 đến 10,4; `p ≈ 0,22` (200 khách mỗi nhóm) | Khoảng quá rộng: có thể hại nhẹ, có thể lợi lớn. Chưa kết luận được | Tính cỡ mẫu cần thiết rồi chạy thử nghiệm mới. Đừng viết "hai email như nhau" |
| Khoảng 2,0 đến 6,0; `p ≈ 0,0001` (2.000 khách mỗi nhóm) | Cả đầu thấp nhất cũng là tăng 2 điểm | Tính lời lỗ theo đầu thấp. Vẫn có lời thì triển khai |
| Khoảng 0,02 đến 0,18; `p ≈ 0,019` (1.000.000 khách mỗi nhóm) | Có tín hiệu, nhưng mức tăng rất nhỏ: khoảng 1.000 người mua thêm trên 1.000.000 khách | So lợi nhuận của số đơn đó với chi phí rồi mới quyết |
