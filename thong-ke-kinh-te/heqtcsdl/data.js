/* =====================================================================
   data.js - Dữ liệu mẫu khớp 100% với 03_QLBH_GiaDung_data_2.sql
   Không dùng ES module để mở trực tiếp index.html qua file:// không lỗi CORS.
   ===================================================================== */
(function (global) {
  'use strict';

  const QLBH_SEED = {
    danhMuc: {
      LOAI_SAN_PHAM: [
        { MaLoai: 'L01', TenLoai: 'Tủ lạnh' },
        { MaLoai: 'L02', TenLoai: 'Máy giặt' },
        { MaLoai: 'L03', TenLoai: 'Máy lạnh' },
        { MaLoai: 'L04', TenLoai: 'Nồi cơm điện' },
        { MaLoai: 'L05', TenLoai: 'Lò vi sóng' },
        { MaLoai: 'L06', TenLoai: 'Nồi chiên không dầu' },
        { MaLoai: 'L07', TenLoai: 'Máy lọc nước' },
        { MaLoai: 'L08', TenLoai: 'Bếp điện từ' },
        { MaLoai: 'L09', TenLoai: 'Quạt điện' },
        { MaLoai: 'L10', TenLoai: 'Quà tặng' }
      ],

      SAN_PHAM: [
        { MaSP: 'SP001', TenSP: 'Tủ lạnh Samsung Inverter 236 lít', HangSanXuat: 'Samsung', DonViTinh: 'Cái', GiaNiemYet: 6990000, ThoiGianBaoHanh: 24, ThueSuatGTGT: 10, MaLoai: 'L01' },
        { MaSP: 'SP002', TenSP: 'Tủ lạnh Panasonic Inverter 322 lít', HangSanXuat: 'Panasonic', DonViTinh: 'Cái', GiaNiemYet: 11490000, ThoiGianBaoHanh: 24, ThueSuatGTGT: 10, MaLoai: 'L01' },
        { MaSP: 'SP003', TenSP: 'Máy giặt LG Inverter 9 kg', HangSanXuat: 'LG', DonViTinh: 'Cái', GiaNiemYet: 7290000, ThoiGianBaoHanh: 24, ThueSuatGTGT: 10, MaLoai: 'L02' },
        { MaSP: 'SP004', TenSP: 'Máy giặt Electrolux 10 kg', HangSanXuat: 'Electrolux', DonViTinh: 'Cái', GiaNiemYet: 9990000, ThoiGianBaoHanh: 24, ThueSuatGTGT: 10, MaLoai: 'L02' },
        { MaSP: 'SP005', TenSP: 'Máy lạnh Daikin Inverter 1 HP', HangSanXuat: 'Daikin', DonViTinh: 'Bộ', GiaNiemYet: 10490000, ThoiGianBaoHanh: 12, ThueSuatGTGT: 10, MaLoai: 'L03' },
        { MaSP: 'SP006', TenSP: 'Máy lạnh Panasonic Inverter 1.5 HP', HangSanXuat: 'Panasonic', DonViTinh: 'Bộ', GiaNiemYet: 12990000, ThoiGianBaoHanh: 12, ThueSuatGTGT: 10, MaLoai: 'L03' },
        { MaSP: 'SP007', TenSP: 'Nồi cơm điện Sharp 1.8 lít', HangSanXuat: 'Sharp', DonViTinh: 'Cái', GiaNiemYet: 890000, ThoiGianBaoHanh: 12, ThueSuatGTGT: 10, MaLoai: 'L04' },
        { MaSP: 'SP008', TenSP: 'Nồi cơm điện tử Toshiba 1 lít', HangSanXuat: 'Toshiba', DonViTinh: 'Cái', GiaNiemYet: 1590000, ThoiGianBaoHanh: 12, ThueSuatGTGT: 10, MaLoai: 'L04' },
        { MaSP: 'SP009', TenSP: 'Lò vi sóng Sharp 20 lít', HangSanXuat: 'Sharp', DonViTinh: 'Cái', GiaNiemYet: 1790000, ThoiGianBaoHanh: 12, ThueSuatGTGT: 10, MaLoai: 'L05' },
        { MaSP: 'SP010', TenSP: 'Nồi chiên không dầu Philips 4.1 lít', HangSanXuat: 'Philips', DonViTinh: 'Cái', GiaNiemYet: 2490000, ThoiGianBaoHanh: 24, ThueSuatGTGT: 10, MaLoai: 'L06' },
        { MaSP: 'SP011', TenSP: 'Máy lọc nước Kangaroo RO 10 lõi', HangSanXuat: 'Kangaroo', DonViTinh: 'Cái', GiaNiemYet: 5290000, ThoiGianBaoHanh: 24, ThueSuatGTGT: 10, MaLoai: 'L07' },
        { MaSP: 'SP012', TenSP: 'Bếp điện từ đôi Sunhouse', HangSanXuat: 'Sunhouse', DonViTinh: 'Cái', GiaNiemYet: 3190000, ThoiGianBaoHanh: 12, ThueSuatGTGT: 10, MaLoai: 'L08' },
        { MaSP: 'SP013', TenSP: 'Quạt đứng Midea 5 cánh', HangSanXuat: 'Midea', DonViTinh: 'Cái', GiaNiemYet: 690000, ThoiGianBaoHanh: 12, ThueSuatGTGT: 10, MaLoai: 'L09' },
        { MaSP: 'SP014', TenSP: 'Bình giữ nhiệt Lock&Lock 500 ml', HangSanXuat: 'Lock&Lock', DonViTinh: 'Cái', GiaNiemYet: 0, ThoiGianBaoHanh: 0, ThueSuatGTGT: 10, MaLoai: 'L10' },
        { MaSP: 'SP015', TenSP: 'Ấm siêu tốc Sunhouse 1.8 lít', HangSanXuat: 'Sunhouse', DonViTinh: 'Cái', GiaNiemYet: 0, ThoiGianBaoHanh: 0, ThueSuatGTGT: 10, MaLoai: 'L10' }
      ],

      NHA_CUNG_CAP: [
        { MaNCC: 'NCC01', TenNCC: 'Công ty TNHH Điện máy Minh Phát', MaSoThue: '0312345678', DiaChi: '12 Nguyễn Văn Linh, Quận 7, TP.HCM', SoDienThoai: '02837751234', Email: 'lienhe@minhphat.vn' },
        { MaNCC: 'NCC02', TenNCC: 'Công ty TNHH Gia dụng Hoàng Long', MaSoThue: '0309876543', DiaChi: '45 Cộng Hòa, Tân Bình, TP.HCM', SoDienThoai: '02838112233', Email: 'sales@hoanglong.vn' },
        { MaNCC: 'NCC03', TenNCC: 'Công ty CP Điện lạnh Nam Việt', MaSoThue: '0314567890', DiaChi: '88 Kha Vạn Cân, Thủ Đức, TP.HCM', SoDienThoai: '02837204455', Email: 'info@namvietcool.vn' },
        { MaNCC: 'NCC04', TenNCC: 'Công ty TNHH Thành Đạt', MaSoThue: '0301122334', DiaChi: '210 Lê Văn Sỹ, Quận 3, TP.HCM', SoDienThoai: '02839306677', Email: 'kinhdoanh@thanhdat.vn' },
        { MaNCC: 'NCC05', TenNCC: 'Công ty TNHH Phân phối Phú Thịnh', MaSoThue: '0315566778', DiaChi: '5 Trường Chinh, Tân Phú, TP.HCM', SoDienThoai: '02838158899', Email: 'order@phuthinh.vn' },
        { MaNCC: 'NCC06', TenNCC: 'Công ty CP Nước sạch An Khang', MaSoThue: '0307788990', DiaChi: '17 Phạm Văn Đồng, Gò Vấp, TP.HCM', SoDienThoai: '02835881122', Email: 'cskh@ankhang.vn' },
        { MaNCC: 'NCC07', TenNCC: 'Công ty TNHH Quà tặng Sao Mai', MaSoThue: '0302233445', DiaChi: '33 Hậu Giang, Quận 6, TP.HCM', SoDienThoai: '02839603344', Email: 'saomai@saomaigift.vn' },
        { MaNCC: 'NCC08', TenNCC: 'Công ty TNHH Điện tử Đông Á', MaSoThue: '0316677889', DiaChi: '150 Hai Bà Trưng, Quận 1, TP.HCM', SoDienThoai: '02838225566', Email: 'contact@dongaelec.vn' },
        { MaNCC: 'NCC09', TenNCC: 'Công ty CP Thiết bị Bếp Việt', MaSoThue: '0308899001', DiaChi: '9 Lũy Bán Bích, Tân Phú, TP.HCM', SoDienThoai: '02838607788', Email: 'bepviet@bepviet.vn' },
        { MaNCC: 'NCC10', TenNCC: 'Công ty TNHH Thương mại Hưng Thịnh', MaSoThue: '0313344556', DiaChi: '61 Võ Văn Ngân, Thủ Đức, TP.HCM', SoDienThoai: '02837229900', Email: 'hungthinh@htcorp.vn' }
      ],

      KHACH_HANG: [
        { MaKH: 'KH00', HoTen: 'Khách vãng lai', SoDienThoai: null, DiaChi: null },
        { MaKH: 'KH01', HoTen: 'Nguyễn Văn Hùng', SoDienThoai: '0903123456', DiaChi: '25 Nguyễn Trãi, Quận 5, TP.HCM' },
        { MaKH: 'KH02', HoTen: 'Trần Thị Mai', SoDienThoai: '0912234567', DiaChi: '102 Điện Biên Phủ, Bình Thạnh, TP.HCM' },
        { MaKH: 'KH03', HoTen: 'Lê Minh Tuấn', SoDienThoai: '0938345678', DiaChi: '7 Phan Xích Long, Phú Nhuận, TP.HCM' },
        { MaKH: 'KH04', HoTen: 'Phạm Thị Hồng', SoDienThoai: '0977456789', DiaChi: '56 Âu Cơ, Tân Bình, TP.HCM' },
        { MaKH: 'KH05', HoTen: 'Võ Thanh Bình', SoDienThoai: '0909567890', DiaChi: '14 Lê Đức Thọ, Gò Vấp, TP.HCM' },
        { MaKH: 'KH06', HoTen: 'Đặng Ngọc Lan', SoDienThoai: '0868678901', DiaChi: '230 Nguyễn Thị Thập, Quận 7, TP.HCM' },
        { MaKH: 'KH07', HoTen: 'Huỳnh Quốc Bảo', SoDienThoai: '0934789012', DiaChi: '3 Tô Ngọc Vân, Thủ Đức, TP.HCM' },
        { MaKH: 'KH08', HoTen: 'Bùi Thị Thu', SoDienThoai: '0985890123', DiaChi: '78 Hùng Vương, Quận 10, TP.HCM' },
        { MaKH: 'KH09', HoTen: 'Ngô Đức Anh', SoDienThoai: '0918901234', DiaChi: '19 Kinh Dương Vương, Bình Tân, TP.HCM' }
      ],

      NHAN_VIEN: [
        { MaNV: 'NV01', HoTen: 'Trần Quốc Việt', ChucVu: 'Quản lý', SoDienThoai: '0903111222', NgayVaoLam: '2020-03-01' },
        { MaNV: 'NV02', HoTen: 'Nguyễn Thị Thảo', ChucVu: 'Bán hàng', SoDienThoai: '0905222333', NgayVaoLam: '2021-06-15' },
        { MaNV: 'NV03', HoTen: 'Lê Hoàng Nam', ChucVu: 'Bán hàng', SoDienThoai: '0906333444', NgayVaoLam: '2022-01-10' },
        { MaNV: 'NV04', HoTen: 'Phạm Minh Châu', ChucVu: 'Bán hàng', SoDienThoai: '0907444555', NgayVaoLam: '2023-04-03' },
        { MaNV: 'NV05', HoTen: 'Võ Thị Hạnh', ChucVu: 'Thu ngân', SoDienThoai: '0908555666', NgayVaoLam: '2021-09-01' },
        { MaNV: 'NV06', HoTen: 'Đỗ Thanh Tâm', ChucVu: 'Thu ngân', SoDienThoai: '0909666777', NgayVaoLam: '2023-08-14' },
        { MaNV: 'NV07', HoTen: 'Hồ Văn Lộc', ChucVu: 'Thủ kho', SoDienThoai: '0912777888', NgayVaoLam: '2020-11-20' },
        { MaNV: 'NV08', HoTen: 'Trương Gia Huy', ChucVu: 'Thủ kho', SoDienThoai: '0913888999', NgayVaoLam: '2024-02-26' },
        { MaNV: 'NV09', HoTen: 'Mai Ngọc Trâm', ChucVu: 'Bán hàng', SoDienThoai: '0914999000', NgayVaoLam: '2025-05-05' },
        { MaNV: 'NV10', HoTen: 'Lâm Tuấn Kiệt', ChucVu: 'Bán hàng', SoDienThoai: '0915000111', NgayVaoLam: '2026-11-02' },
        { MaNV: 'NV11', HoTen: 'Phan Thùy Dung', ChucVu: 'Kế toán', SoDienThoai: '0916111222', NgayVaoLam: '2020-09-01' }
      ],

      KHUYEN_MAI: [
        { MaKM: 'KM01', TenKM: 'Giảm 10% tủ lạnh mùa thu', NgayBatDau: '2026-09-01', NgayKetThuc: '2026-09-30', HinhThuc: 'Giảm giá', MoTa: 'Giảm 10% giá niêm yết cho tất cả tủ lạnh' },
        { MaKM: 'KM02', TenKM: 'Mua máy giặt tặng bình giữ nhiệt', NgayBatDau: '2026-09-15', NgayKetThuc: '2026-10-15', HinhThuc: 'Tặng kèm', MoTa: 'Mỗi máy giặt tặng 1 bình giữ nhiệt Lock&Lock' },
        { MaKM: 'KM03', TenKM: 'Mua 2 tặng 1 nồi cơm Sharp', NgayBatDau: '2026-10-01', NgayKetThuc: '2026-10-31', HinhThuc: 'Tặng kèm', MoTa: 'Mua 2 nồi cơm điện Sharp 1.8 lít tặng thêm 1 cái cùng loại' },
        { MaKM: 'KM04', TenKM: 'Giảm 500.000đ cho hóa đơn từ 10 triệu', NgayBatDau: '2026-10-10', NgayKetThuc: '2026-11-10', HinhThuc: 'Giảm giá', MoTa: 'Số tiền giảm được phân bổ vào đơn giá các dòng theo tỷ lệ giá trị' },
        { MaKM: 'KM05', TenKM: 'Mua tủ lạnh tặng nồi cơm điện', NgayBatDau: '2026-10-15', NgayKetThuc: '2026-11-15', HinhThuc: 'Tặng kèm', MoTa: 'Mỗi tủ lạnh tặng 1 nồi cơm điện Sharp 1.8 lít' },
        { MaKM: 'KM06', TenKM: 'Giảm 15% máy lạnh cuối mùa', NgayBatDau: '2026-09-01', NgayKetThuc: '2026-10-31', HinhThuc: 'Giảm giá', MoTa: 'Giảm 15% giá niêm yết cho tất cả máy lạnh' },
        { MaKM: 'KM07', TenKM: 'Nồi chiên thứ hai giảm 50%', NgayBatDau: '2026-11-01', NgayKetThuc: '2026-11-30', HinhThuc: 'Giảm giá', MoTa: 'Mua 2 nồi chiên, cái thứ hai giảm 50%; đơn giá ghi theo giá bình quân' },
        { MaKM: 'KM08', TenKM: 'Black Friday giảm 20%', NgayBatDau: '2026-11-27', NgayKetThuc: '2026-11-30', HinhThuc: 'Giảm giá', MoTa: 'Giảm 20% toàn bộ sản phẩm, chưa diễn ra' },
        { MaKM: 'KM09', TenKM: 'Mua bếp từ tặng ấm siêu tốc', NgayBatDau: '2026-11-01', NgayKetThuc: '2026-12-31', HinhThuc: 'Tặng kèm', MoTa: 'Mỗi bếp điện từ tặng 1 ấm siêu tốc Sunhouse' },
        { MaKM: 'KM10', TenKM: 'Giảm 300.000đ máy lọc nước', NgayBatDau: '2026-08-01', NgayKetThuc: '2026-08-31', HinhThuc: 'Giảm giá', MoTa: 'Đã hết hạn, không còn áp dụng' }
      ],

      TAI_KHOAN: [
        { MaTK: '111', TenTK: 'Tiền mặt', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Dư Nợ' },
        { MaTK: '112', TenTK: 'Tiền gửi ngân hàng', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Dư Nợ' },
        { MaTK: '131', TenTK: 'Phải thu của khách hàng', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Dư Nợ' },
        { MaTK: '133', TenTK: 'Thuế GTGT được khấu trừ', TKCha: null, LaTKChiTiet: 0, TinhChat: 'Dư Nợ' },
        { MaTK: '1331', TenTK: 'Thuế GTGT được khấu trừ của hàng hóa, dịch vụ', TKCha: '133', LaTKChiTiet: 1, TinhChat: 'Dư Nợ' },
        { MaTK: '156', TenTK: 'Hàng hóa', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Dư Nợ' },
        { MaTK: '331', TenTK: 'Phải trả cho người bán', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Dư Có' },
        { MaTK: '333', TenTK: 'Thuế và các khoản phải nộp Nhà nước', TKCha: null, LaTKChiTiet: 0, TinhChat: 'Dư Có' },
        { MaTK: '3331', TenTK: 'Thuế GTGT phải nộp', TKCha: '333', LaTKChiTiet: 1, TinhChat: 'Dư Có' },
        { MaTK: '411', TenTK: 'Vốn đầu tư của chủ sở hữu', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Dư Có' },
        { MaTK: '421', TenTK: 'Lợi nhuận sau thuế chưa phân phối', TKCha: null, LaTKChiTiet: 0, TinhChat: 'Dư Có' },
        { MaTK: '4212', TenTK: 'Lợi nhuận sau thuế chưa phân phối năm nay', TKCha: '421', LaTKChiTiet: 1, TinhChat: 'Dư Có' },
        { MaTK: '511', TenTK: 'Doanh thu bán hàng và cung cấp dịch vụ', TKCha: null, LaTKChiTiet: 0, TinhChat: 'Không số dư' },
        { MaTK: '5111', TenTK: 'Doanh thu bán hàng hóa', TKCha: '511', LaTKChiTiet: 1, TinhChat: 'Không số dư' },
        { MaTK: '632', TenTK: 'Giá vốn hàng bán', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Không số dư' },
        { MaTK: '641', TenTK: 'Chi phí bán hàng', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Không số dư' },
        { MaTK: '642', TenTK: 'Chi phí quản lý doanh nghiệp', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Không số dư' },
        { MaTK: '911', TenTK: 'Xác định kết quả kinh doanh', TKCha: null, LaTKChiTiet: 1, TinhChat: 'Không số dư' }
      ],

      KY_KE_TOAN: [
        { MaKy: '202608', TuNgay: '2026-08-01', DenNgay: '2026-08-31', DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null },
        { MaKy: '202609', TuNgay: '2026-09-01', DenNgay: '2026-09-30', DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null },
        { MaKy: '202610', TuNgay: '2026-10-01', DenNgay: '2026-10-31', DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null },
        { MaKy: '202611', TuNgay: '2026-11-01', DenNgay: '2026-11-30', DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null },
        { MaKy: '202612', TuNgay: '2026-12-01', DenNgay: '2026-12-31', DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null }
      ]
    },

    giaoDich: {
      gopVon: {
        butToan: { NgayHachToan: '2026-08-01', DienGiai: 'Chủ cửa hàng góp vốn kinh doanh', LoaiBT: 'Thủ công', MaNV: 'NV11' },
        dinhKhoan: [
          { STT: 1, MaTK: '111', SoTienNo: 50000000, SoTienCo: 0, MaKH: null, MaNCC: null },
          { STT: 2, MaTK: '112', SoTienNo: 550000000, SoTienCo: 0, MaKH: null, MaNCC: null },
          { STT: 3, MaTK: '411', SoTienNo: 0, SoTienCo: 600000000, MaKH: null, MaNCC: null }
        ]
      },

      PHIEU_NHAP: [
        { MaPN: 'PN001', NgayNhap: '2026-08-05', SoHoaDonNCC: '0001520', MaNV: 'NV07', MaNCC: 'NCC01' },
        { MaPN: 'PN002', NgayNhap: '2026-08-12', SoHoaDonNCC: '0001557', MaNV: 'NV08', MaNCC: 'NCC02' },
        { MaPN: 'PN003', NgayNhap: '2026-08-20', SoHoaDonNCC: '0001594', MaNV: 'NV07', MaNCC: 'NCC03' },
        { MaPN: 'PN004', NgayNhap: '2026-09-02', SoHoaDonNCC: '0001631', MaNV: 'NV08', MaNCC: 'NCC04' },
        { MaPN: 'PN005', NgayNhap: '2026-09-10', SoHoaDonNCC: '0001668', MaNV: 'NV07', MaNCC: 'NCC04' },
        { MaPN: 'PN006', NgayNhap: '2026-09-18', SoHoaDonNCC: '0001705', MaNV: 'NV08', MaNCC: 'NCC07' },
        { MaPN: 'PN007', NgayNhap: '2026-09-25', SoHoaDonNCC: '0001742', MaNV: 'NV07', MaNCC: 'NCC05' },
        { MaPN: 'PN008', NgayNhap: '2026-10-01', SoHoaDonNCC: '0001779', MaNV: 'NV08', MaNCC: 'NCC06' },
        { MaPN: 'PN009', NgayNhap: '2026-10-20', SoHoaDonNCC: '0001816', MaNV: 'NV07', MaNCC: 'NCC05' },
        { MaPN: 'PN010', NgayNhap: '2026-11-03', SoHoaDonNCC: '0001853', MaNV: 'NV08', MaNCC: 'NCC01' }
      ],

      CHI_TIET_NHAP: [
        { MaPN: 'PN001', MaSP: 'SP001', SoLuongNhap: 10, DonGiaNhap: 5600000, ThueSuat: 10 },
        { MaPN: 'PN001', MaSP: 'SP002', SoLuongNhap: 6, DonGiaNhap: 9300000, ThueSuat: 10 },
        { MaPN: 'PN002', MaSP: 'SP003', SoLuongNhap: 8, DonGiaNhap: 5900000, ThueSuat: 10 },
        { MaPN: 'PN002', MaSP: 'SP004', SoLuongNhap: 4, DonGiaNhap: 8200000, ThueSuat: 10 },
        { MaPN: 'PN003', MaSP: 'SP005', SoLuongNhap: 6, DonGiaNhap: 8500000, ThueSuat: 10 },
        { MaPN: 'PN003', MaSP: 'SP006', SoLuongNhap: 3, DonGiaNhap: 10600000, ThueSuat: 10 },
        { MaPN: 'PN004', MaSP: 'SP007', SoLuongNhap: 20, DonGiaNhap: 650000, ThueSuat: 10 },
        { MaPN: 'PN004', MaSP: 'SP008', SoLuongNhap: 6, DonGiaNhap: 1200000, ThueSuat: 10 },
        { MaPN: 'PN005', MaSP: 'SP009', SoLuongNhap: 8, DonGiaNhap: 1350000, ThueSuat: 10 },
        { MaPN: 'PN006', MaSP: 'SP014', SoLuongNhap: 30, DonGiaNhap: 85000, ThueSuat: 10 },
        { MaPN: 'PN007', MaSP: 'SP010', SoLuongNhap: 10, DonGiaNhap: 1900000, ThueSuat: 10 },
        { MaPN: 'PN008', MaSP: 'SP011', SoLuongNhap: 6, DonGiaNhap: 4100000, ThueSuat: 10 },
        { MaPN: 'PN009', MaSP: 'SP012', SoLuongNhap: 5, DonGiaNhap: 2450000, ThueSuat: 10 },
        { MaPN: 'PN009', MaSP: 'SP015', SoLuongNhap: 2, DonGiaNhap: 0, ThueSuat: 10 },
        { MaPN: 'PN010', MaSP: 'SP001', SoLuongNhap: 5, DonGiaNhap: 5550000, ThueSuat: 10 }
      ],

      HOA_DON: [
        { MaHD: 'HD001', NgayBan: '2026-09-05', MaNV: 'NV02', MaKH: 'KH01' },
        { MaHD: 'HD002', NgayBan: '2026-09-20', MaNV: 'NV02', MaKH: 'KH02' },
        { MaHD: 'HD003', NgayBan: '2026-09-28', MaNV: 'NV04', MaKH: 'KH03' },
        { MaHD: 'HD004', NgayBan: '2026-10-05', MaNV: 'NV03', MaKH: 'KH04' },
        { MaHD: 'HD005', NgayBan: '2026-10-18', MaNV: 'NV09', MaKH: 'KH05' },
        { MaHD: 'HD006', NgayBan: '2026-10-25', MaNV: 'NV02', MaKH: 'KH06' },
        { MaHD: 'HD007', NgayBan: '2026-11-02', MaNV: 'NV03', MaKH: 'KH07' },
        { MaHD: 'HD008', NgayBan: '2026-11-05', MaNV: 'NV04', MaKH: 'KH08' },
        { MaHD: 'HD009', NgayBan: '2026-11-08', MaNV: 'NV09', MaKH: 'KH00' },
        { MaHD: 'HD010', NgayBan: '2026-11-12', MaNV: 'NV02', MaKH: 'KH09' },
        { MaHD: 'HD011', NgayBan: '2026-11-14', MaNV: 'NV03', MaKH: 'KH01' }
      ],

      CHI_TIET_BAN: [
        { MaHD: 'HD001', MaSP: 'SP001', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 6291000, ThueSuat: 10, MaKM: 'KM01' },
        { MaHD: 'HD002', MaSP: 'SP003', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 7290000, ThueSuat: 10, MaKM: 'KM02' },
        { MaHD: 'HD002', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 0, ThueSuat: 10, MaKM: 'KM02' },
        { MaHD: 'HD003', MaSP: 'SP005', SoLuongBan: 2, SoLuongTang: 0, DonGiaBan: 8916500, ThueSuat: 10, MaKM: 'KM06' },
        { MaHD: 'HD004', MaSP: 'SP007', SoLuongBan: 2, SoLuongTang: 1, DonGiaBan: 890000, ThueSuat: 10, MaKM: 'KM03' },
        { MaHD: 'HD005', MaSP: 'SP002', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 11490000, ThueSuat: 10, MaKM: 'KM05' },
        { MaHD: 'HD005', MaSP: 'SP007', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 0, ThueSuat: 10, MaKM: 'KM05' },
        { MaHD: 'HD006', MaSP: 'SP004', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 9590000, ThueSuat: 10, MaKM: 'KM04' },
        { MaHD: 'HD006', MaSP: 'SP010', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 2390000, ThueSuat: 10, MaKM: 'KM04' },
        { MaHD: 'HD007', MaSP: 'SP010', SoLuongBan: 2, SoLuongTang: 0, DonGiaBan: 1867500, ThueSuat: 10, MaKM: 'KM07' },
        { MaHD: 'HD008', MaSP: 'SP012', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 3190000, ThueSuat: 10, MaKM: 'KM09' },
        { MaHD: 'HD008', MaSP: 'SP015', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 0, ThueSuat: 10, MaKM: 'KM09' },
        { MaHD: 'HD009', MaSP: 'SP011', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 5290000, ThueSuat: 10, MaKM: null },
        { MaHD: 'HD010', MaSP: 'SP006', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 12990000, ThueSuat: 10, MaKM: null },
        { MaHD: 'HD011', MaSP: 'SP001', SoLuongBan: 2, SoLuongTang: 0, DonGiaBan: 6990000, ThueSuat: 10, MaKM: null }
      ],

      PHIEU_THU: [
        { MaPT: 'PT001', NgayThu: '2026-09-05', SoTien: 6291000, HinhThucTT: 'Tiền mặt', MaHD: 'HD001', MaNV: 'NV05' },
        { MaPT: 'PT002', NgayThu: '2026-09-20', SoTien: 7290000, HinhThucTT: 'Chuyển khoản', MaHD: 'HD002', MaNV: 'NV06' },
        { MaPT: 'PT003', NgayThu: '2026-09-28', SoTien: 5000000, HinhThucTT: 'Chuyển khoản', MaHD: 'HD003', MaNV: 'NV05' },
        { MaPT: 'PT004', NgayThu: '2026-09-30', SoTien: 12833000, HinhThucTT: 'Chuyển khoản', MaHD: 'HD003', MaNV: 'NV05' },
        { MaPT: 'PT005', NgayThu: '2026-10-05', SoTien: 1780000, HinhThucTT: 'Tiền mặt', MaHD: 'HD004', MaNV: 'NV06' },
        { MaPT: 'PT006', NgayThu: '2026-10-18', SoTien: 11490000, HinhThucTT: 'Thẻ', MaHD: 'HD005', MaNV: 'NV05' },
        { MaPT: 'PT007', NgayThu: '2026-10-25', SoTien: 11980000, HinhThucTT: 'Thẻ', MaHD: 'HD006', MaNV: 'NV06' },
        { MaPT: 'PT008', NgayThu: '2026-11-02', SoTien: 3735000, HinhThucTT: 'Tiền mặt', MaHD: 'HD007', MaNV: 'NV05' },
        { MaPT: 'PT009', NgayThu: '2026-11-05', SoTien: 3190000, HinhThucTT: 'Chuyển khoản', MaHD: 'HD008', MaNV: 'NV06' },
        { MaPT: 'PT010', NgayThu: '2026-11-08', SoTien: 5290000, HinhThucTT: 'Tiền mặt', MaHD: 'HD009', MaNV: 'NV05' },
        { MaPT: 'PT011', NgayThu: '2026-11-12', SoTien: 3000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV06' },
        { MaPT: 'PT012', NgayThu: '2026-11-14', SoTien: 13980000, HinhThucTT: 'Thẻ', MaHD: 'HD011', MaNV: 'NV05' }
      ],

      PHIEU_XUAT: [
        { MaPX: 'PX001', NgayXuat: '2026-09-05', MaHD: 'HD001', MaNV: 'NV07' },
        { MaPX: 'PX002', NgayXuat: '2026-09-20', MaHD: 'HD002', MaNV: 'NV08' },
        { MaPX: 'PX003', NgayXuat: '2026-10-01', MaHD: 'HD003', MaNV: 'NV07' },
        { MaPX: 'PX004', NgayXuat: '2026-10-05', MaHD: 'HD004', MaNV: 'NV08' },
        { MaPX: 'PX005', NgayXuat: '2026-10-19', MaHD: 'HD005', MaNV: 'NV07' },
        { MaPX: 'PX006', NgayXuat: '2026-10-25', MaHD: 'HD006', MaNV: 'NV08' },
        { MaPX: 'PX007', NgayXuat: '2026-11-02', MaHD: 'HD007', MaNV: 'NV07' },
        { MaPX: 'PX008', NgayXuat: '2026-11-06', MaHD: 'HD008', MaNV: 'NV08' },
        { MaPX: 'PX009', NgayXuat: '2026-11-08', MaHD: 'HD009', MaNV: 'NV07' },
        { MaPX: 'PX010', NgayXuat: '2026-11-15', MaHD: 'HD011', MaNV: 'NV08' }
      ],

      PHIEU_CHI: [
        { MaPC: 'PC001', NgayChi: '2026-08-06', SoTien: 122980000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN001', MaTKChiPhi: null, DienGiai: 'Trả tiền hàng phiếu nhập PN001', MaNV: 'NV11' },
        { MaPC: 'PC002', NgayChi: '2026-08-13', SoTien: 88000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN002', MaTKChiPhi: null, DienGiai: 'Trả tiền hàng phiếu nhập PN002', MaNV: 'NV11' },
        { MaPC: 'PC003', NgayChi: '2026-08-25', SoTien: 50000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN003', MaTKChiPhi: null, DienGiai: 'Trả trước một phần phiếu nhập PN003', MaNV: 'NV11' },
        { MaPC: 'PC004', NgayChi: '2026-08-31', SoTien: 8000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '642', DienGiai: 'Tiền thuê mặt bằng tháng 8', MaNV: 'NV11' },
        { MaPC: 'PC005', NgayChi: '2026-09-10', SoTien: 41080000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN003', MaTKChiPhi: null, DienGiai: 'Trả nốt phiếu nhập PN003', MaNV: 'NV11' },
        { MaPC: 'PC006', NgayChi: '2026-09-12', SoTien: 22220000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN004', MaTKChiPhi: null, DienGiai: 'Trả tiền hàng phiếu nhập PN004', MaNV: 'NV11' },
        { MaPC: 'PC007', NgayChi: '2026-09-20', SoTien: 11880000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Trả NCC', MaPN: 'PN005', MaTKChiPhi: null, DienGiai: 'Trả tiền hàng phiếu nhập PN005', MaNV: 'NV11' },
        { MaPC: 'PC008', NgayChi: '2026-09-30', SoTien: 8000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '642', DienGiai: 'Tiền thuê mặt bằng tháng 9', MaNV: 'NV11' },
        { MaPC: 'PC009', NgayChi: '2026-10-05', SoTien: 2805000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Trả NCC', MaPN: 'PN006', MaTKChiPhi: null, DienGiai: 'Trả tiền quà tặng phiếu nhập PN006', MaNV: 'NV11' },
        { MaPC: 'PC010', NgayChi: '2026-10-05', SoTien: 20900000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN007', MaTKChiPhi: null, DienGiai: 'Trả tiền hàng phiếu nhập PN007', MaNV: 'NV11' },
        { MaPC: 'PC011', NgayChi: '2026-10-20', SoTien: 2500000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '641', DienGiai: 'Chi phí vận chuyển, lắp đặt tháng 10', MaNV: 'NV11' },
        { MaPC: 'PC012', NgayChi: '2026-10-31', SoTien: 8000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '642', DienGiai: 'Tiền thuê mặt bằng tháng 10', MaNV: 'NV11' },
        { MaPC: 'PC013', NgayChi: '2026-11-10', SoTien: 15000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN008', MaTKChiPhi: null, DienGiai: 'Trả trước một phần phiếu nhập PN008', MaNV: 'NV11' },
        { MaPC: 'PC014', NgayChi: '2026-11-30', SoTien: 8000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '642', DienGiai: 'Tiền thuê mặt bằng tháng 11', MaNV: 'NV01' }
      ],

      khoaSo: [
        { MaKy: '202608', MaNV: 'NV11' },
        { MaKy: '202609', MaNV: 'NV11' },
        { MaKy: '202610', MaNV: 'NV11' }
      ]
    }
  };

  global.QLBH_SEED = QLBH_SEED;
})(window);