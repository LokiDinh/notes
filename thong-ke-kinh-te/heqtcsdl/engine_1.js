/* =====================================================================
   engine.js - Mô phỏng toàn bộ logic SQL Server cho CSDL QLBH_GIA_DUNG
   Gồm: 18 bảng, 3 view, 15 trigger, 28 ràng buộc (R1-R28), 3 thủ tục
   hạch toán tự động, sp_KhoaSoKy, sp_BangCanDoiPhatSinh, sp_DeXuatNhapHang.
   ===================================================================== */
(function (global) {
  'use strict';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normDate(d) {
    if (!d) return null;
    return String(d).trim().replace(/\//g, '-');
  }

  function sqlRound(val) {
    const n = Number(val) || 0;
    return n >= 0 ? Math.floor(n + 0.5) : Math.ceil(n - 0.5);
  }

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;
    return iso < '2026-12-15' ? '2026-12-15' : iso;
  }

  function fmtNum(n) {
    return (Number(n) || 0).toLocaleString('vi-VN');
  }

  class RuleError extends Error {
    constructor(rule, message) {
      super(message);
      this.name = 'RuleError';
      this.rule = rule;
    }
  }

  /* -------------------------------------------------------------------
     Đoạn mã T-SQL gốc cho từng đối tượng để hiển thị trên giao diện
     ------------------------------------------------------------------- */
  const SQL_SNIPPETS = {
    fn_KyConMo: `CREATE OR ALTER FUNCTION fn_KyConMo (@Ngay DATE)
RETURNS BIT AS
BEGIN
  RETURN CASE WHEN EXISTS (
    SELECT 1 FROM KY_KE_TOAN
    WHERE @Ngay BETWEEN TuNgay AND DenNgay AND DaKhoaSo = 0
  ) THEN 1 ELSE 0 END;
END`,

    vw_TonKho: `CREATE OR ALTER VIEW vw_TonKho AS
SELECT sp.MaSP, sp.TenSP,
  ISNULL(n.TongNhap, 0) AS TongNhap,
  ISNULL(b.TongBan, 0) AS TongDaBan,
  ISNULL(x.TongDaXuat, 0) AS TongDaXuat,
  ISNULL(n.TongNhap, 0) - ISNULL(x.TongDaXuat, 0) AS TonKho,
  ISNULL(n.TongNhap, 0) - ISNULL(b.TongBan, 0) AS CoTheBan,
  ISNULL(n.GiaTriNhap, 0) - ISNULL(g.GiaVonDaXuat, 0) AS GiaTriTon
FROM SAN_PHAM sp
LEFT JOIN (SELECT MaSP, SUM(SoLuongNhap) TongNhap, SUM(SoLuongNhap*DonGiaNhap) GiaTriNhap FROM CHI_TIET_NHAP GROUP BY MaSP) n ON n.MaSP = sp.MaSP
LEFT JOIN (SELECT MaSP, SUM(SoLuongBan+SoLuongTang) TongBan FROM CHI_TIET_BAN GROUP BY MaSP) b ON b.MaSP = sp.MaSP
LEFT JOIN (SELECT ct.MaSP, SUM(ct.SoLuongBan+ct.SoLuongTang) TongDaXuat FROM CHI_TIET_BAN ct JOIN PHIEU_XUAT px ON px.MaHD = ct.MaHD GROUP BY ct.MaSP) x ON x.MaSP = sp.MaSP
LEFT JOIN (SELECT MaSP, SUM(GiaVon) GiaVonDaXuat FROM GIA_VON_XUAT GROUP BY MaSP) g ON g.MaSP = sp.MaSP`,

    vw_CongNoKhachHang: `CREATE OR ALTER VIEW vw_CongNoKhachHang AS
SELECT kh.MaKH, kh.HoTen,
  SUM(dk.SoTienNo) AS PhatSinhNo, SUM(dk.SoTienCo) AS PhatSinhCo,
  SUM(dk.SoTienNo) - SUM(dk.SoTienCo) AS ConPhaiThu
FROM DINH_KHOAN dk JOIN KHACH_HANG kh ON kh.MaKH = dk.MaKH
WHERE dk.MaTK = '131'
GROUP BY kh.MaKH, kh.HoTen`,

    vw_CongNoNhaCungCap: `CREATE OR ALTER VIEW vw_CongNoNhaCungCap AS
SELECT ncc.MaNCC, ncc.TenNCC,
  SUM(dk.SoTienCo) AS PhatSinhCo, SUM(dk.SoTienNo) AS PhatSinhNo,
  SUM(dk.SoTienCo) - SUM(dk.SoTienNo) AS ConPhaiTra
FROM DINH_KHOAN dk JOIN NHA_CUNG_CAP ncc ON ncc.MaNCC = dk.MaNCC
WHERE dk.MaTK = '331'
GROUP BY ncc.MaNCC, ncc.TenNCC`,

    sp_HachToan_PhieuNhap: `-- Phiếu nhập: Nợ 156 (tiền hàng), Nợ 1331 (thuế GTGT đầu vào) / Có 331 (phải trả NCC)
CREATE OR ALTER PROCEDURE sp_HachToan_PhieuNhap @DS DS_MA READONLY AS
-- Xóa định khoản cũ -> tính tổng tiền hàng & thuế -> tạo/cập nhật BUT_TOAN -> INSERT 1 lệnh vào DINH_KHOAN`,

    sp_HachToan_PhieuThu: `-- Phiếu thu: Nợ 111/112 / Có 131 (đồng bộ bằng MỘT lệnh MERGE để tránh âm quỹ 111 tạm thời)
CREATE OR ALTER PROCEDURE sp_HachToan_PhieuThu @DS DS_MA READONLY AS
-- Tạo/cập nhật BUT_TOAN -> MERGE DINH_KHOAN (UPDATE / INSERT / DELETE trong 1 lệnh duy nhất)`,

    sp_HachToan_PhieuChi: `-- Phiếu chi: Nợ 331 (Trả NCC) hoặc Nợ 641/642 (Chi phí) / Có 111, 112
CREATE OR ALTER PROCEDURE sp_HachToan_PhieuChi @DS DS_MA READONLY AS
-- Xóa định khoản cũ -> tạo/cập nhật BUT_TOAN -> INSERT 1 lệnh vào DINH_KHOAN`,

    trg_CapNhatTonKho_Ban: `CREATE OR ALTER TRIGGER trg_CapNhatTonKho_Ban ON CHI_TIET_BAN AFTER INSERT, UPDATE AS
-- R1: kiểm tra vw_TonKho.CoTheBan < 0 -> RAISERROR & ROLLBACK`,

    trg_CapNhatTonKho_Nhap: `CREATE OR ALTER TRIGGER trg_CapNhatTonKho_Nhap ON CHI_TIET_NHAP AFTER INSERT, UPDATE, DELETE AS
-- R1 phía nhập: sửa giảm/xóa dòng nhập không làm vw_TonKho.CoTheBan < 0`,

    trg_ChiTietBan_KhuyenMai: `CREATE OR ALTER TRIGGER trg_ChiTietBan_KhuyenMai ON CHI_TIET_BAN AFTER INSERT, UPDATE AS
-- R4: DonGiaBan < GiaNiemYet phải có MaKM
-- R6: SoLuongTang > 0 phải gắn KM hình thức N'Tặng kèm'
-- R5: NgayBan phải nằm trong [NgayBatDau, NgayKetThuc] của KM`,

    trg_KhuyenMai_KiemTra: `CREATE OR ALTER TRIGGER trg_KhuyenMai_KiemTra ON KHUYEN_MAI AFTER UPDATE AS
-- R5: không rút ngắn thời gian KM làm hóa đơn đã áp dụng nằm ngoài
-- R6: không đổi hình thức sang Giảm giá nếu đã có dòng hàng tặng`,

    trg_PhieuNhap_KiemTra: `CREATE OR ALTER TRIGGER trg_PhieuNhap_KiemTra ON PHIEU_NHAP AFTER INSERT, UPDATE, DELETE AS
-- R23 (kỳ mở), R3 (Thủ kho/Quản lý), R16 (NgayChi >= NgayNhap)
-- Khi UPDATE: gọi lại sp_HachToan_PhieuNhap & sp_HachToan_PhieuChi`,

    trg_ChiTietNhap_PhieuNhap: `CREATE OR ALTER TRIGGER trg_ChiTietNhap_PhieuNhap ON CHI_TIET_NHAP AFTER INSERT, UPDATE, DELETE AS
-- R23 (kỳ mở), R2 (còn ít nhất 1 dòng), R17 (đã trả <= giá trị PN gồm thuế)
-- Gọi sp_HachToan_PhieuNhap`,

    trg_HoaDon_KiemTra: `CREATE OR ALTER TRIGGER trg_HoaDon_KiemTra ON HOA_DON AFTER INSERT, UPDATE, DELETE AS
-- R23 (kỳ mở), R13 (đã xuất kho không sửa), R3 (Bán hàng/Quản lý), R8 (NgayThu >= NgayBan), R5 (KM)
-- Khi UPDATE: gọi lại sp_HachToan_PhieuThu`,

    trg_ChiTietBan_HoaDon: `CREATE OR ALTER TRIGGER trg_ChiTietBan_HoaDon ON CHI_TIET_BAN AFTER INSERT, UPDATE, DELETE AS
-- R23 (kỳ mở), R13 (đã xuất kho không đổi), R9 (đã thu <= tổng HĐ), R2 (còn ít nhất 1 dòng)`,

    trg_PhieuThu_KiemTra: `CREATE OR ALTER TRIGGER trg_PhieuThu_KiemTra ON PHIEU_THU AFTER INSERT, UPDATE, DELETE AS
-- R23 (kỳ mở), R13 (HĐ đã xuất không đổi PT), R3 (Thu ngân/Quản lý), R8 (NgayThu >= NgayBan), R9 (tổng thu <= tổng HĐ)
-- Gọi sp_HachToan_PhieuThu`,

    trg_PhieuXuat_KiemTra: `CREATE OR ALTER TRIGGER trg_PhieuXuat_KiemTra ON PHIEU_XUAT AFTER INSERT, UPDATE, DELETE AS
-- R23, R25 (trình tự thời gian), R3 (Thủ kho/Quản lý), R2, R10 (NgayXuat >= NgayBan), R11 (thu đủ & NgayXuat >= MAX(NgayThu))
-- CURSOR cur_PhieuXuat: kiểm tra tồn đến ngày xuất (R1), tính giá vốn bình quân gia quyền -> GIA_VON_XUAT -> hạch toán Nợ 131/Có 5111,3331 & Nợ 632/Có 156`,

    trg_PhieuChi_KiemTra: `CREATE OR ALTER TRIGGER trg_PhieuChi_KiemTra ON PHIEU_CHI AFTER INSERT, UPDATE, DELETE AS
-- R23 (kỳ mở), R3 (Kế toán/Quản lý), R15 (TK chi phí chi tiết 641/642), R16 (NgayChi >= NgayNhap), R17 (tổng trả <= giá trị PN)
-- Gọi sp_HachToan_PhieuChi`,

    trg_ButToan_KiemTra: `CREATE OR ALTER TRIGGER trg_ButToan_KiemTra ON BUT_TOAN AFTER INSERT, UPDATE, DELETE AS
-- R23 (kỳ mở), R3 (bút toán thủ công/kết chuyển do Kế toán/Quản lý lập)`,

    trg_DinhKhoan_KiemTra: `CREATE OR ALTER TRIGGER trg_DinhKhoan_KiemTra ON DINH_KHOAN AFTER INSERT, UPDATE, DELETE AS
-- R23 (kỳ mở), R20 (TK chi tiết), R27 (chu trình công nợ khớp chứng từ gốc), R18 (tổng Nợ = tổng Có), R26 (quỹ 111 >= 0)`,

    trg_KyKeToan_KiemTra: `CREATE OR ALTER TRIGGER trg_KyKeToan_KiemTra ON KY_KE_TOAN AFTER INSERT, UPDATE, DELETE AS
-- R23 (không xóa kỳ đã khóa/có chứng từ), R3 (Kế toán/Quản lý khóa sổ), R24 (không sửa thời gian, không chồng lấn, khóa/mở đúng thứ tự)`,

    trg_TaiKhoan_KiemTra: `CREATE OR ALTER TRIGGER trg_TaiKhoan_KiemTra ON TAI_KHOAN AFTER UPDATE AS
-- R20/R15: không chuyển tài khoản đã có phát sinh thành tài khoản tổng hợp`,

    sp_KhoaSoKy: `CREATE OR ALTER PROCEDURE sp_KhoaSoKy @MaKy CHAR(6), @MaNV CHAR(4) AS
-- CURSOR cur_TaiKhoan duyệt các TK chi tiết không số dư (5111, 632, 641, 642)
-- Kết chuyển sang 911 -> xác định lãi/lỗ sang 4212 -> ghi 1 bút toán Kết chuyển -> cập nhật DaKhoaSo = 1`,

    sp_BangCanDoiPhatSinh: `CREATE OR ALTER PROCEDURE sp_BangCanDoiPhatSinh @MaKy CHAR(6) AS
-- Tính DuNoDauKy, DuCoDauKy, PhatSinhNo, PhatSinhCo, DuNoCuoiKy, DuCoCuoiKy cho từng TK chi tiết`,

    sp_DeXuatNhapHang: `CREATE OR ALTER PROCEDURE sp_DeXuatNhapHang AS
-- CURSOR cur_SapHet duyệt vw_TonKho WHERE CoTheBan < 5 ORDER BY CoTheBan -> in đề xuất nhập thêm (10 - CoTheBan)`
  };

  /* -------------------------------------------------------------------
     Lớp QLBHEngine
     ------------------------------------------------------------------- */
  class QLBHEngine {
    constructor() {
      this.sqlSnippets = SQL_SNIPPETS;
      this.tables = {};
      this.nextMaBT = 1;
      this.history = [];
      this.resetData();
    }

    _emptyTables() {
      return {
        LOAI_SAN_PHAM: [],
        SAN_PHAM: [],
        NHA_CUNG_CAP: [],
        KHACH_HANG: [],
        NHAN_VIEN: [],
        KHUYEN_MAI: [],
        TAI_KHOAN: [],
        KY_KE_TOAN: [],
        PHIEU_NHAP: [],
        CHI_TIET_NHAP: [],
        HOA_DON: [],
        CHI_TIET_BAN: [],
        PHIEU_THU: [],
        PHIEU_XUAT: [],
        GIA_VON_XUAT: [],
        PHIEU_CHI: [],
        BUT_TOAN: [],
        DINH_KHOAN: []
      };
    }

    _createCtx(title, sql) {
      return {
        title,
        sql,
        logs: [],
        triggerSqls: [],
        cursorSteps: [],
        messages: [],
        log(source, type, message, rule = null) {
          this.logs.push({
            step: this.logs.length + 1,
            source,
            type,
            message,
            rule
          });
        },
        useSql(key) {
          if (SQL_SNIPPETS[key] && !this.triggerSqls.some(x => x.name === key)) {
            this.triggerSqls.push({ name: key, code: SQL_SNIPPETS[key] });
          }
        }
      };
    }

    runTransaction(title, sql, fn) {
      const snapshot = deepClone(this.tables);
      const snapshotBT = this.nextMaBT;
      const ctx = this._createCtx(title, sql);
      ctx.log('ENGINE', 'info', `BEGIN TRANSACTION — ${title}`);

      try {
        const data = fn(ctx);
        ctx.log('ENGINE', 'commit', 'COMMIT TRANSACTION — Giao dịch thành công.');
        const res = {
          ok: true,
          status: 'COMMIT',
          title,
          sql,
          data,
          logs: ctx.logs,
          triggerSqls: ctx.triggerSqls,
          cursorSteps: ctx.cursorSteps,
          messages: ctx.messages
        };
        this.history.unshift(res);
        if (this.history.length > 50) this.history.pop();
        return res;
      } catch (err) {
        this.tables = snapshot;
        this.nextMaBT = snapshotBT;
        const rule = err instanceof RuleError ? err.rule : 'SQL';
        ctx.log('RAISERROR', 'fail', err.message, rule);
        ctx.log('ENGINE', 'rollback', 'ROLLBACK TRANSACTION — Dữ liệu đã được hoàn nguyên.');
        const res = {
          ok: false,
          status: 'ROLLBACK',
          title,
          sql,
          rule,
          error: err.message,
          logs: ctx.logs,
          triggerSqls: ctx.triggerSqls,
          cursorSteps: ctx.cursorSteps,
          messages: ctx.messages
        };
        this.history.unshift(res);
        if (this.history.length > 50) this.history.pop();
        return res;
      }
    }

    /* =================================================================
       PHẦN 1. HÀM VÀ 3 VIEW (fn_KyConMo, vw_TonKho, vw_CongNo*)
       ================================================================= */
    fn_KyConMo(ngay) {
      const d = normDate(ngay);
      if (!d) return 0;
      const ok = this.tables.KY_KE_TOAN.some(
        k => d >= k.TuNgay && d <= k.DenNgay && k.DaKhoaSo === 0
      );
      return ok ? 1 : 0;
    }

    vw_TonKho() {
      const nhapMap = {};
      for (const c of this.tables.CHI_TIET_NHAP) {
        if (!nhapMap[c.MaSP]) nhapMap[c.MaSP] = { qty: 0, val: 0 };
        nhapMap[c.MaSP].qty += c.SoLuongNhap;
        nhapMap[c.MaSP].val += c.SoLuongNhap * c.DonGiaNhap;
      }

      const banMap = {};
      const xuatHDSet = new Set(this.tables.PHIEU_XUAT.map(px => px.MaHD));
      const xuatMap = {};
      for (const c of this.tables.CHI_TIET_BAN) {
        const sl = c.SoLuongBan + c.SoLuongTang;
        banMap[c.MaSP] = (banMap[c.MaSP] || 0) + sl;
        if (xuatHDSet.has(c.MaHD)) {
          xuatMap[c.MaSP] = (xuatMap[c.MaSP] || 0) + sl;
        }
      }

      const gvMap = {};
      for (const g of this.tables.GIA_VON_XUAT) {
        gvMap[g.MaSP] = (gvMap[g.MaSP] || 0) + g.GiaVon;
      }

      return this.tables.SAN_PHAM.map(sp => {
        const tongNhap = nhapMap[sp.MaSP] ? nhapMap[sp.MaSP].qty : 0;
        const giaTriNhap = nhapMap[sp.MaSP] ? nhapMap[sp.MaSP].val : 0;
        const tongDaBan = banMap[sp.MaSP] || 0;
        const tongDaXuat = xuatMap[sp.MaSP] || 0;
        const giaVonDaXuat = gvMap[sp.MaSP] || 0;
        return {
          MaSP: sp.MaSP,
          TenSP: sp.TenSP,
          TongNhap: tongNhap,
          TongDaBan: tongDaBan,
          TongDaXuat: tongDaXuat,
          TonKho: tongNhap - tongDaXuat,
          CoTheBan: tongNhap - tongDaBan,
          GiaTriTon: giaTriNhap - giaVonDaXuat
        };
      });
    }

    vw_CongNoKhachHang() {
      const map = {};
      for (const dk of this.tables.DINH_KHOAN) {
        if (dk.MaTK !== '131' || !dk.MaKH) continue;
        if (!map[dk.MaKH]) map[dk.MaKH] = { PhatSinhNo: 0, PhatSinhCo: 0 };
        map[dk.MaKH].PhatSinhNo += dk.SoTienNo;
        map[dk.MaKH].PhatSinhCo += dk.SoTienCo;
      }
      return Object.keys(map)
        .sort()
        .map(maKH => {
          const kh = this.tables.KHACH_HANG.find(x => x.MaKH === maKH);
          const r = map[maKH];
          return {
            MaKH: maKH,
            HoTen: kh ? kh.HoTen : '',
            PhatSinhNo: r.PhatSinhNo,
            PhatSinhCo: r.PhatSinhCo,
            ConPhaiThu: r.PhatSinhNo - r.PhatSinhCo
          };
        });
    }

    vw_CongNoNhaCungCap() {
      const map = {};
      for (const dk of this.tables.DINH_KHOAN) {
        if (dk.MaTK !== '331' || !dk.MaNCC) continue;
        if (!map[dk.MaNCC]) map[dk.MaNCC] = { PhatSinhCo: 0, PhatSinhNo: 0 };
        map[dk.MaNCC].PhatSinhCo += dk.SoTienCo;
        map[dk.MaNCC].PhatSinhNo += dk.SoTienNo;
      }
      return Object.keys(map)
        .sort()
        .map(maNCC => {
          const ncc = this.tables.NHA_CUNG_CAP.find(x => x.MaNCC === maNCC);
          const r = map[maNCC];
          return {
            MaNCC: maNCC,
            TenNCC: ncc ? ncc.TenNCC : '',
            PhatSinhCo: r.PhatSinhCo,
            PhatSinhNo: r.PhatSinhNo,
            ConPhaiTra: r.PhatSinhCo - r.PhatSinhNo
          };
        });
    }

    /* =================================================================
       PHẦN 2. THỦ TỤC HẠCH TOÁN TỰ ĐỘNG
       ================================================================= */
    _sp_HachToan_PhieuNhap(dsMaPN, ctx) {
      const uniquePN = [...new Set(dsMaPN)].filter(Boolean);
      if (uniquePN.length === 0) return;
      ctx.useSql('sp_HachToan_PhieuNhap');
      ctx.log('sp_HachToan_PhieuNhap', 'action', `Hạch toán lại phiếu nhập: ${uniquePN.join(', ')}`);

      // Xóa định khoản cũ (tạm bỏ qua R18 trong lúc sp đồng bộ như SQL Server xóa toàn bộ của BT)
      const btIds = this.tables.BUT_TOAN.filter(bt => uniquePN.includes(bt.MaPN)).map(bt => bt.MaBT);
      if (btIds.length > 0) {
        const deletedDK = this.tables.DINH_KHOAN.filter(dk => btIds.includes(dk.MaBT));
        this.tables.DINH_KHOAN = this.tables.DINH_KHOAN.filter(dk => !btIds.includes(dk.MaBT));
        if (deletedDK.length > 0) {
          this._trg_DinhKhoan_KiemTra([], deletedDK, ctx);
        }
      }

      for (const maPN of uniquePN) {
        const pn = this.tables.PHIEU_NHAP.find(x => x.MaPN === maPN);
        const cts = this.tables.CHI_TIET_NHAP.filter(c => c.MaPN === maPN);
        const tienHang = cts.reduce((s, c) => s + c.SoLuongNhap * c.DonGiaNhap, 0);
        const tienThue = cts.reduce((s, c) => s + sqlRound(c.SoLuongNhap * c.DonGiaNhap * c.ThueSuat / 100), 0);

        const existingBT = this.tables.BUT_TOAN.find(bt => bt.MaPN === maPN);
        if (!pn || tienHang + tienThue <= 0) {
          if (existingBT) {
            this._internalDeleteButToan([existingBT], ctx);
          }
          continue;
        }

        let bt = existingBT;
        if (!bt) {
          bt = this._internalInsertButToan({
            NgayHachToan: pn.NgayNhap,
            DienGiai: `Nhập hàng theo phiếu nhập ${pn.MaPN}`,
            LoaiBT: 'Tự động',
            MaPN: pn.MaPN,
            MaPT: null,
            MaPX: null,
            MaPC: null,
            MaNV: null
          }, ctx);
        } else if (bt.NgayHachToan !== pn.NgayNhap) {
          const oldBT = deepClone(bt);
          bt.NgayHachToan = pn.NgayNhap;
          this._trg_ButToan_KiemTra([bt], [oldBT], ctx);
        }

        const rows = [];
        if (tienHang > 0) rows.push({ MaBT: bt.MaBT, STT: 1, MaTK: '156', SoTienNo: tienHang, SoTienCo: 0, MaKH: null, MaNCC: null });
        if (tienThue > 0) rows.push({ MaBT: bt.MaBT, STT: 2, MaTK: '1331', SoTienNo: tienThue, SoTienCo: 0, MaKH: null, MaNCC: null });
        if (tienHang + tienThue > 0) rows.push({ MaBT: bt.MaBT, STT: 3, MaTK: '331', SoTienNo: 0, SoTienCo: tienHang + tienThue, MaKH: null, MaNCC: pn.MaNCC });

        this._internalInsertDinhKhoanBatch(rows, ctx);
      }
    }

    _sp_HachToan_PhieuThu(dsMaPT, ctx) {
      const uniquePT = [...new Set(dsMaPT)].filter(Boolean);
      if (uniquePT.length === 0) return;
      ctx.useSql('sp_HachToan_PhieuThu');
      ctx.log('sp_HachToan_PhieuThu', 'action', `Đồng bộ hạch toán (MERGE) phiếu thu: ${uniquePT.join(', ')}`);

      const insertedDK = [];
      const deletedDK = [];

      for (const maPT of uniquePT) {
        const pt = this.tables.PHIEU_THU.find(x => x.MaPT === maPT);
        if (!pt) continue;
        const hd = this.tables.HOA_DON.find(x => x.MaHD === pt.MaHD);
        const dienGiai = `Thu tiền khách hàng theo phiếu thu ${pt.MaPT}, hóa đơn ${pt.MaHD}`;

        let bt = this.tables.BUT_TOAN.find(x => x.MaPT === maPT);
        if (!bt) {
          bt = this._internalInsertButToan({
            NgayHachToan: pt.NgayThu,
            DienGiai: dienGiai,
            LoaiBT: 'Tự động',
            MaPN: null,
            MaPT: pt.MaPT,
            MaPX: null,
            MaPC: null,
            MaNV: null
          }, ctx);
        } else if (bt.NgayHachToan !== pt.NgayThu || bt.DienGiai !== dienGiai) {
          const oldBT = deepClone(bt);
          bt.NgayHachToan = pt.NgayThu;
          bt.DienGiai = dienGiai;
          this._trg_ButToan_KiemTra([bt], [oldBT], ctx);
        }

        // MERGE đồng bộ trong 1 bước duy nhất -> trigger DINH_KHOAN chỉ chạy 1 lần ở trạng thái cuối
        const targetRows = [
          { MaBT: bt.MaBT, STT: 1, MaTK: pt.HinhThucTT === 'Tiền mặt' ? '111' : '112', SoTienNo: pt.SoTien, SoTienCo: 0, MaKH: null, MaNCC: null },
          { MaBT: bt.MaBT, STT: 2, MaTK: '131', SoTienNo: 0, SoTienCo: pt.SoTien, MaKH: hd.MaKH, MaNCC: null }
        ];

        for (const s of targetRows) {
          this._checkDinhKhoanRowConstraints(s, true);
          const existing = this.tables.DINH_KHOAN.find(t => t.MaBT === s.MaBT && t.STT === s.STT);
          if (existing) {
            if (existing.MaTK !== s.MaTK || existing.SoTienNo !== s.SoTienNo || existing.SoTienCo !== s.SoTienCo || (existing.MaKH || '') !== (s.MaKH || '')) {
              deletedDK.push(deepClone(existing));
              Object.assign(existing, s);
              insertedDK.push(deepClone(existing));
            }
          } else {
            this.tables.DINH_KHOAN.push(deepClone(s));
            insertedDK.push(deepClone(s));
          }
        }

        // Xóa các dòng thừa nếu có
        const validSTTs = new Set(targetRows.map(x => x.STT));
        const extra = this.tables.DINH_KHOAN.filter(t => t.MaBT === bt.MaBT && !validSTTs.has(t.STT));
        for (const ex of extra) deletedDK.push(deepClone(ex));
        this.tables.DINH_KHOAN = this.tables.DINH_KHOAN.filter(t => !(t.MaBT === bt.MaBT && !validSTTs.has(t.STT)));
      }

      if (insertedDK.length > 0 || deletedDK.length > 0) {
        this._trg_DinhKhoan_KiemTra(insertedDK, deletedDK, ctx);
      }
    }

    _sp_HachToan_PhieuChi(dsMaPC, ctx) {
      const uniquePC = [...new Set(dsMaPC)].filter(Boolean);
      if (uniquePC.length === 0) return;
      ctx.useSql('sp_HachToan_PhieuChi');
      ctx.log('sp_HachToan_PhieuChi', 'action', `Hạch toán lại phiếu chi: ${uniquePC.join(', ')}`);

      const btIds = this.tables.BUT_TOAN.filter(bt => uniquePC.includes(bt.MaPC)).map(bt => bt.MaBT);
      if (btIds.length > 0) {
        const deletedDK = this.tables.DINH_KHOAN.filter(dk => btIds.includes(dk.MaBT));
        this.tables.DINH_KHOAN = this.tables.DINH_KHOAN.filter(dk => !btIds.includes(dk.MaBT));
        if (deletedDK.length > 0) {
          this._trg_DinhKhoan_KiemTra([], deletedDK, ctx);
        }
      }

      for (const maPC of uniquePC) {
        const pc = this.tables.PHIEU_CHI.find(x => x.MaPC === maPC);
        if (!pc) continue;
        const pn = pc.MaPN ? this.tables.PHIEU_NHAP.find(x => x.MaPN === pc.MaPN) : null;
        const dienGiai = `Phiếu chi ${pc.MaPC}: ${pc.DienGiai || pc.LoaiChi}`;

        let bt = this.tables.BUT_TOAN.find(x => x.MaPC === maPC);
        if (!bt) {
          bt = this._internalInsertButToan({
            NgayHachToan: pc.NgayChi,
            DienGiai: dienGiai,
            LoaiBT: 'Tự động',
            MaPN: null,
            MaPT: null,
            MaPX: null,
            MaPC: pc.MaPC,
            MaNV: null
          }, ctx);
        } else if (bt.NgayHachToan !== pc.NgayChi || bt.DienGiai !== dienGiai) {
          const oldBT = deepClone(bt);
          bt.NgayHachToan = pc.NgayChi;
          bt.DienGiai = dienGiai;
          this._trg_ButToan_KiemTra([bt], [oldBT], ctx);
        }

        const tkNo = pc.LoaiChi === 'Trả NCC' ? '331' : pc.MaTKChiPhi;
        const tkCo = pc.HinhThucTT === 'Tiền mặt' ? '111' : '112';
        const rows = [
          { MaBT: bt.MaBT, STT: 1, MaTK: tkNo, SoTienNo: pc.SoTien, SoTienCo: 0, MaKH: null, MaNCC: pn ? pn.MaNCC : null },
          { MaBT: bt.MaBT, STT: 2, MaTK: tkCo, SoTienNo: 0, SoTienCo: pc.SoTien, MaKH: null, MaNCC: null }
        ];
        this._internalInsertDinhKhoanBatch(rows, ctx);
      }
    }