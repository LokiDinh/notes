---
tieu_de: "Thêm biến cho R² đẹp: coi chừng xóa mất chính tác động cần đo"
mon: kinh-te-luong
trang: /thong-ke-kinh-te/kien-thuc/cac-nhom-mo-hinh/
loai: bay
the: [biến kiểm soát, biến trung gian, biến va chạm]
thu_tu: 3
---
**Bản chất.** `R²` không bao giờ giảm khi thêm biến, nên nó không cho biết nên thêm biến nào. Biến cần thêm nhất là biến có trước `X` và ảnh hưởng cả `X` lẫn `Y`. Hai loại không nên thêm là *biến trung gian*, do chính `X` gây ra, và *biến va chạm*, là hệ quả chung của `X` và `Y`. Thêm chúng vào thì `β̂` lệch khỏi tác động cần đo.

**Góc nhìn Marketing.** Quảng cáo (`X`) kéo khách ghé cửa hàng, rồi lượt ghé mới tạo ra doanh thu (`Y`). Đưa lượt ghé vào mô hình nghĩa là so các tuần có cùng số khách ghé. Phần công lớn nhất của quảng cáo bị xóa mất, dù `R²` tăng vọt. Chỗ ví dụ không còn đúng: ở đây thấy rõ lượt ghé đến sau quảng cáo; với dữ liệu thật, thứ tự trước sau thường khó phân định hơn.
{: .memo__goc-nhin}

**Ứng xử thực chiến**

- Gặp biến mới làm `R²` tăng mạnh → hỏi "biến này có trước hay sau `X`?" rồi mới quyết định. `R²` chỉ đo độ khớp.
- Gặp biến do `X` gây ra → bỏ khỏi mô hình đo tổng tác động. Muốn đo riêng tác động trực tiếp thì đó là câu hỏi khác, cần thêm giả định.
- Gặp biến là hệ quả của cả `X` và `Y` → không đưa vào, kể cả bằng cách lọc mẫu. Ví dụ chỉ phân tích khách đã khiếu nại có thể tạo ra liên hệ ảo.
