---
tieu_de: "Bắn trước, vẽ bia sau: vì sao P-value đẹp có thể là hàng giả"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/p-value/
loai: bay
the: [p-hacking, dừng sớm, kiểm định bội]
thu_tu: 3
---
**Bản chất.** Mức báo động giả 5% chỉ đúng khi bạn chốt trước kế hoạch và kiểm định một lần. Mỗi lần xem thêm hoặc đo thêm một chỉ số là thêm một cơ hội gặp may. Khi đó `p < 0,05` có thể chỉ cho thấy bạn đã tìm đủ lâu.

**Góc nhìn Marketing.** Hai email thật ra như nhau, nhưng ngày nào bạn cũng mở báo cáo và dừng đúng lúc `p` xuống dưới 0,05. Đó là bắn trước rồi vẽ bia quanh vết đạn. Chỉ xem 5 lần cách đều, báo động giả đã tăng từ 5% lên khoảng 14%. Chỗ ví dụ không còn đúng: người vẽ bia biết mình gian, còn đội marketing thường mắc bẫy này mà không hay.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp yêu cầu "xem mỗi ngày, thắng thì dừng" → chốt trước cỡ mẫu và chỉ kết luận khi đủ. Thật sự cần dừng sớm thì dùng kiểm định tuần tự (sequential testing), thiết kế từ đầu.
- Gặp thử nghiệm đo cả chục chỉ số → chọn trước một chỉ số chính để kết luận, các chỉ số còn lại chỉ để gợi ý cho lần thử sau.
- Gặp nhiều phép thử đều cần kết luận → chia ngưỡng theo Bonferroni (20 phép thử thì mỗi phép dùng 0,0025), và báo cáo đủ cả 20 kết quả.
