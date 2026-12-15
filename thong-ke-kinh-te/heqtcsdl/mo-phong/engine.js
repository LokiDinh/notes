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
/* =================================================================
       PHẦN 3. TRIGGER KHO VÀ KHUYẾN MÃI (4 trigger)
       ================================================================= */
    _trg_CapNhatTonKho_Ban(inserted, deleted, ctx) {
      if (inserted.length === 0) return;
      ctx.useSql('trg_CapNhatTonKho_Ban');
      const tonKho = this.vw_TonKho();
      const maSPSet = new Set(inserted.map(i => i.MaSP));
      const bad = tonKho.find(t => maSPSet.has(t.MaSP) && t.CoTheBan < 0);
      if (bad) {
        const sumIns = inserted
          .filter(i => i.MaSP === bad.MaSP)
          .reduce((s, i) => s + i.SoLuongBan + i.SoLuongTang, 0);
        const sumDel = deleted
          .filter(d => d.MaSP === bad.MaSP)
          .reduce((s, d) => s + d.SoLuongBan + d.SoLuongTang, 0);
        const coTheBanTruoc = bad.CoTheBan + sumIns - sumDel;
        throw new RuleError('R1', `R1: Sản phẩm ${bad.MaSP} không đủ hàng, chỉ còn ${coTheBanTruoc} có thể bán.`);
      }
      ctx.log('trg_CapNhatTonKho_Ban', 'pass', 'Kiểm tra R1 (tồn kho có thể bán >= 0): Đạt.', 'R1');
    }

    _trg_CapNhatTonKho_Nhap(inserted, deleted, ctx) {
      if (deleted.length === 0) return;
      ctx.useSql('trg_CapNhatTonKho_Nhap');
      const tonKho = this.vw_TonKho();
      const maSPSet = new Set(deleted.map(d => d.MaSP));
      const bad = tonKho.find(t => maSPSet.has(t.MaSP) && t.CoTheBan < 0);
      if (bad) {
        throw new RuleError('R1', `R1: Không thể sửa/xóa dòng nhập của sản phẩm ${bad.MaSP}, số đã bán sẽ lớn hơn số đã nhập.`);
      }
      ctx.log('trg_CapNhatTonKho_Nhap', 'pass', 'Kiểm tra R1 phía nhập (CoTheBan >= 0): Đạt.', 'R1');
    }

    _trg_ChiTietBan_KhuyenMai(inserted, deleted, ctx, updatedCols = null) {
      if (inserted.length === 0) return;
      ctx.useSql('trg_ChiTietBan_KhuyenMai');
      const isInsert = deleted.length === 0;
      const checkR4Cols = isInsert || !updatedCols ||
        updatedCols.includes('DonGiaBan') || updatedCols.includes('MaKM') ||
        updatedCols.includes('MaSP') || updatedCols.includes('SoLuongBan');

      if (checkR4Cols) {
        for (const i of inserted) {
          const sp = this.tables.SAN_PHAM.find(x => x.MaSP === i.MaSP);
          if (sp && i.SoLuongBan > 0 && i.DonGiaBan < sp.GiaNiemYet && !i.MaKM) {
            throw new RuleError('R4', 'R4: Đơn giá bán thấp hơn giá niêm yết nhưng không gắn mã khuyến mãi.');
          }
        }
      }

      for (const i of inserted) {
        if (i.SoLuongTang > 0) {
          const km = i.MaKM ? this.tables.KHUYEN_MAI.find(x => x.MaKM === i.MaKM) : null;
          if (!km || km.HinhThuc !== 'Tặng kèm') {
            throw new RuleError('R6', 'R6: Dòng có hàng tặng phải gắn chương trình khuyến mãi hình thức Tặng kèm.');
          }
        }
      }

      for (const i of inserted) {
        if (!i.MaKM) continue;
        const hd = this.tables.HOA_DON.find(x => x.MaHD === i.MaHD);
        const km = this.tables.KHUYEN_MAI.find(x => x.MaKM === i.MaKM);
        if (hd && km && (hd.NgayBan < km.NgayBatDau || hd.NgayBan > km.NgayKetThuc)) {
          throw new RuleError('R5', 'R5: Ngày bán nằm ngoài thời gian của chương trình khuyến mãi.');
        }
      }
      ctx.log('trg_ChiTietBan_KhuyenMai', 'pass', 'Kiểm tra R4, R5, R6 (khuyến mãi trên chi tiết bán): Đạt.', 'R4/R5/R6');
    }

    _trg_KhuyenMai_KiemTra(inserted, deleted, ctx, updatedCols = null) {
      if (inserted.length === 0) return;
      ctx.useSql('trg_KhuyenMai_KiemTra');
      const checkDate = !updatedCols || updatedCols.includes('NgayBatDau') || updatedCols.includes('NgayKetThuc');
      const checkType = !updatedCols || updatedCols.includes('HinhThuc');

      if (checkDate) {
        for (const i of inserted) {
          const ctbs = this.tables.CHI_TIET_BAN.filter(c => c.MaKM === i.MaKM);
          for (const c of ctbs) {
            const hd = this.tables.HOA_DON.find(x => x.MaHD === c.MaHD);
            if (hd && (hd.NgayBan < i.NgayBatDau || hd.NgayBan > i.NgayKetThuc)) {
              throw new RuleError('R5', 'R5: Thời gian mới của chương trình không còn bao các hóa đơn đã áp dụng.');
            }
          }
        }
      }

      if (checkType) {
        for (const i of inserted) {
          if (i.HinhThuc !== 'Tặng kèm') {
            const hasGift = this.tables.CHI_TIET_BAN.some(c => c.MaKM === i.MaKM && c.SoLuongTang > 0);
            if (hasGift) {
              throw new RuleError('R6', 'R6: Chương trình đang có hàng tặng, không đổi được sang Giảm giá.');
            }
          }
        }
      }
      ctx.log('trg_KhuyenMai_KiemTra', 'pass', 'Kiểm tra R5, R6 trên KHUYEN_MAI: Đạt.', 'R5/R6');
    }

    /* =================================================================
       PHẦN 4. TRIGGER CHỨNG TỪ (7 trigger)
       ================================================================= */
    _trg_PhieuNhap_KiemTra(inserted, deleted, ctx, updatedCols = null) {
      ctx.useSql('trg_PhieuNhap_KiemTra');
      if (inserted.some(i => this.fn_KyConMo(i.NgayNhap) === 0) ||
          deleted.some(d => this.fn_KyConMo(d.NgayNhap) === 0)) {
        throw new RuleError('R23', 'R23: Ngày phiếu nhập thuộc kỳ kế toán đã khóa sổ hoặc chưa mở.');
      }

      const checkNV = deleted.length === 0 || !updatedCols || updatedCols.includes('MaNV');
      if (checkNV) {
        for (const i of inserted) {
          const nv = this.tables.NHAN_VIEN.find(x => x.MaNV === i.MaNV);
          if (!nv || !['Thủ kho', 'Quản lý'].includes(nv.ChucVu)) {
            throw new RuleError('R3', 'R3: Phiếu nhập chỉ do Thủ kho hoặc Quản lý lập.');
          }
        }
      }

      for (const i of inserted) {
        const badPC = this.tables.PHIEU_CHI.find(pc => pc.MaPN === i.MaPN && pc.NgayChi < i.NgayNhap);
        if (badPC) {
          throw new RuleError('R16', 'R16: Ngày nhập mới sau ngày đã trả tiền cho phiếu nhập.');
        }
      }

      ctx.log('trg_PhieuNhap_KiemTra', 'pass', 'Kiểm tra R23, R3, R16 trên PHIEU_NHAP: Đạt.', 'R3/R16/R23');

      if (inserted.length > 0 && deleted.length > 0) {
        const dsPN = inserted.map(i => i.MaPN);
        const dsPC = this.tables.PHIEU_CHI
          .filter(pc => dsPN.includes(pc.MaPN))
          .map(pc => pc.MaPC);
        this._sp_HachToan_PhieuNhap(dsPN, ctx);
        this._sp_HachToan_PhieuChi(dsPC, ctx);
      }
    }

    _trg_ChiTietNhap_PhieuNhap(inserted, deleted, ctx) {
      ctx.useSql('trg_ChiTietNhap_PhieuNhap');
      const dsPN = [...new Set([...inserted.map(i => i.MaPN), ...deleted.map(d => d.MaPN)])];

      for (const maPN of dsPN) {
        const pn = this.tables.PHIEU_NHAP.find(x => x.MaPN === maPN);
        if (pn && this.fn_KyConMo(pn.NgayNhap) === 0) {
          throw new RuleError('R23', 'R23: Phiếu nhập thuộc kỳ kế toán đã khóa sổ.');
        }
      }

      for (const d of deleted) {
        const pnExists = this.tables.PHIEU_NHAP.some(x => x.MaPN === d.MaPN);
        const hasLine = this.tables.CHI_TIET_NHAP.some(c => c.MaPN === d.MaPN);
        if (pnExists && !hasLine) {
          throw new RuleError('R2', 'R2: Không xóa được dòng cuối cùng của phiếu nhập. Muốn hủy thì xóa cả phiếu nhập.');
        }
      }

      for (const maPN of dsPN) {
        const daTra = this.tables.PHIEU_CHI
          .filter(pc => pc.MaPN === maPN)
          .reduce((s, pc) => s + pc.SoTien, 0);
        const giaTriPN = this.tables.CHI_TIET_NHAP
          .filter(c => c.MaPN === maPN)
          .reduce((s, c) => s + c.SoLuongNhap * c.DonGiaNhap + sqlRound(c.SoLuongNhap * c.DonGiaNhap * c.ThueSuat / 100), 0);
        if (daTra > giaTriPN) {
          throw new RuleError('R17', 'R17: Giá trị phiếu nhập sẽ nhỏ hơn số tiền đã trả nhà cung cấp.');
        }
      }

      ctx.log('trg_ChiTietNhap_PhieuNhap', 'pass', 'Kiểm tra R23, R2, R17 trên CHI_TIET_NHAP: Đạt.', 'R2/R17/R23');
      this._sp_HachToan_PhieuNhap(dsPN, ctx);
    }

    _trg_HoaDon_KiemTra(inserted, deleted, ctx, updatedCols = null) {
      ctx.useSql('trg_HoaDon_KiemTra');
      if (inserted.some(i => this.fn_KyConMo(i.NgayBan) === 0) ||
          deleted.some(d => this.fn_KyConMo(d.NgayBan) === 0)) {
        throw new RuleError('R23', 'R23: Ngày hóa đơn thuộc kỳ kế toán đã khóa sổ hoặc chưa mở.');
      }

      if (deleted.length > 0 && inserted.length > 0) {
        for (const i of inserted) {
          if (this.tables.PHIEU_XUAT.some(px => px.MaHD === i.MaHD)) {
            throw new RuleError('R13', 'R13: Hóa đơn đã xuất kho, không được sửa.');
          }
        }
      }

      const checkNV = deleted.length === 0 || !updatedCols || updatedCols.includes('MaNV');
      if (checkNV) {
        for (const i of inserted) {
          const nv = this.tables.NHAN_VIEN.find(x => x.MaNV === i.MaNV);
          if (!nv || !['Bán hàng', 'Quản lý'].includes(nv.ChucVu)) {
            throw new RuleError('R3', 'R3: Hóa đơn chỉ do nhân viên Bán hàng hoặc Quản lý lập.');
          }
        }
      }

      const checkNgay = deleted.length > 0 && (!updatedCols || updatedCols.includes('NgayBan'));
      if (checkNgay) {
        for (const i of inserted) {
          if (this.tables.PHIEU_THU.some(pt => pt.MaHD === i.MaHD && pt.NgayThu < i.NgayBan)) {
            throw new RuleError('R8', 'R8: Ngày bán mới sau ngày thu tiền của hóa đơn.');
          }
          const ctbs = this.tables.CHI_TIET_BAN.filter(c => c.MaHD === i.MaHD && c.MaKM);
          for (const c of ctbs) {
            const km = this.tables.KHUYEN_MAI.find(x => x.MaKM === c.MaKM);
            if (km && (i.NgayBan < km.NgayBatDau || i.NgayBan > km.NgayKetThuc)) {
              throw new RuleError('R5', 'R5: Ngày bán mới nằm ngoài thời gian khuyến mãi đã áp dụng.');
            }
          }
        }
      }

      ctx.log('trg_HoaDon_KiemTra', 'pass', 'Kiểm tra R23, R13, R3, R8, R5 trên HOA_DON: Đạt.', 'R3/R5/R8/R13/R23');

      if (inserted.length > 0 && deleted.length > 0) {
        const dsHD = new Set(inserted.map(i => i.MaHD));
        const dsPT = this.tables.PHIEU_THU.filter(pt => dsHD.has(pt.MaHD)).map(pt => pt.MaPT);
        this._sp_HachToan_PhieuThu(dsPT, ctx);
      }
    }

    _trg_ChiTietBan_HoaDon(inserted, deleted, ctx) {
      ctx.useSql('trg_ChiTietBan_HoaDon');
      const dsHD = [...new Set([...inserted.map(i => i.MaHD), ...deleted.map(d => d.MaHD)])];

      for (const maHD of dsHD) {
        const hd = this.tables.HOA_DON.find(x => x.MaHD === maHD);
        if (hd && this.fn_KyConMo(hd.NgayBan) === 0) {
          throw new RuleError('R23', 'R23: Hóa đơn thuộc kỳ kế toán đã khóa sổ.');
        }
      }

      for (const maHD of dsHD) {
        if (this.tables.PHIEU_XUAT.some(px => px.MaHD === maHD)) {
          throw new RuleError('R13', 'R13: Hóa đơn đã xuất kho, không được thêm, sửa, xóa chi tiết bán.');
        }
      }

      for (const maHD of dsHD) {
        const daThu = this.tables.PHIEU_THU
          .filter(pt => pt.MaHD === maHD)
          .reduce((s, pt) => s + pt.SoTien, 0);
        const tongHD = this.tables.CHI_TIET_BAN
          .filter(c => c.MaHD === maHD)
          .reduce((s, c) => s + c.SoLuongBan * c.DonGiaBan, 0);
        if (daThu > tongHD) {
          throw new RuleError('R9', 'R9: Tổng tiền hóa đơn sẽ nhỏ hơn số tiền khách đã trả.');
        }
      }

      for (const d of deleted) {
        const hdExists = this.tables.HOA_DON.some(x => x.MaHD === d.MaHD);
        const hasLine = this.tables.CHI_TIET_BAN.some(c => c.MaHD === d.MaHD);
        if (hdExists && !hasLine) {
          throw new RuleError('R2', 'R2: Không xóa được dòng cuối cùng của hóa đơn. Muốn hủy thì xóa cả hóa đơn.');
        }
      }

      ctx.log('trg_ChiTietBan_HoaDon', 'pass', 'Kiểm tra R23, R13, R9, R2 trên CHI_TIET_BAN: Đạt.', 'R2/R9/R13/R23');
    }

    _trg_PhieuThu_KiemTra(inserted, deleted, ctx, updatedCols = null) {
      ctx.useSql('trg_PhieuThu_KiemTra');
      const dsHD = [...new Set([...inserted.map(i => i.MaHD), ...deleted.map(d => d.MaHD)])];

      if (inserted.some(i => this.fn_KyConMo(i.NgayThu) === 0) ||
          deleted.some(d => this.fn_KyConMo(d.NgayThu) === 0)) {
        throw new RuleError('R23', 'R23: Ngày phiếu thu thuộc kỳ kế toán đã khóa sổ hoặc chưa mở.');
      }

      for (const maHD of dsHD) {
        if (this.tables.PHIEU_XUAT.some(px => px.MaHD === maHD)) {
          throw new RuleError('R13', 'R13: Hóa đơn đã xuất kho, không được thêm, sửa, xóa phiếu thu.');
        }
      }

      const checkNV = deleted.length === 0 || !updatedCols || updatedCols.includes('MaNV');
      if (checkNV) {
        for (const i of inserted) {
          const nv = this.tables.NHAN_VIEN.find(x => x.MaNV === i.MaNV);
          if (!nv || !['Thu ngân', 'Quản lý'].includes(nv.ChucVu)) {
            throw new RuleError('R3', 'R3: Phiếu thu chỉ do Thu ngân hoặc Quản lý lập.');
          }
        }
      }

      for (const i of inserted) {
        const hd = this.tables.HOA_DON.find(x => x.MaHD === i.MaHD);
        if (hd && i.NgayThu < hd.NgayBan) {
          throw new RuleError('R8', 'R8: Ngày thu tiền trước ngày bán.');
        }
      }

      for (const maHD of dsHD) {
        const daThu = this.tables.PHIEU_THU
          .filter(pt => pt.MaHD === maHD)
          .reduce((s, pt) => s + pt.SoTien, 0);
        const tongHD = this.tables.CHI_TIET_BAN
          .filter(c => c.MaHD === maHD)
          .reduce((s, c) => s + c.SoLuongBan * c.DonGiaBan, 0);
        if (daThu > tongHD) {
          throw new RuleError('R9', 'R9: Tổng tiền đã thu vượt tổng tiền hóa đơn.');
        }
      }

      ctx.log('trg_PhieuThu_KiemTra', 'pass', 'Kiểm tra R23, R13, R3, R8, R9 trên PHIEU_THU: Đạt.', 'R3/R8/R9/R13/R23');

      if (inserted.length > 0) {
        this._sp_HachToan_PhieuThu(inserted.map(i => i.MaPT), ctx);
      }
    }

    _trg_PhieuXuat_KiemTra(inserted, deleted, ctx, updatedCols = null) {
      ctx.useSql('trg_PhieuXuat_KiemTra');
      if (inserted.some(i => this.fn_KyConMo(i.NgayXuat) === 0) ||
          deleted.some(d => this.fn_KyConMo(d.NgayXuat) === 0)) {
        throw new RuleError('R23', 'R23: Ngày phiếu xuất thuộc kỳ kế toán đã khóa sổ hoặc chưa mở.');
      }

      const coThem = inserted.length > 0;
      const coXoa = deleted.length > 0;

      // R25
      if (coThem && coXoa && (!updatedCols || updatedCols.includes('MaHD') || updatedCols.includes('NgayXuat'))) {
        throw new RuleError('R25', 'R25: Không sửa hóa đơn hoặc ngày của phiếu xuất. Hãy xóa rồi lập lại phiếu xuất.');
      }
      if (coThem && !coXoa) {
        const insSet = new Set(inserted.map(i => i.MaPX));
        const minNgay = inserted.map(i => i.NgayXuat).sort()[0];
        const laterExists = this.tables.PHIEU_XUAT.some(px => !insSet.has(px.MaPX) && px.NgayXuat > minNgay);
        if (laterExists) {
          throw new RuleError('R25', 'R25: Ngày phiếu xuất mới trước phiếu xuất gần nhất đã lập.');
        }
      }
      if (!coThem && coXoa) {
        for (const d of deleted) {
          const newerExists = this.tables.PHIEU_XUAT.some(
            px => px.NgayXuat > d.NgayXuat || (px.NgayXuat === d.NgayXuat && px.MaPX > d.MaPX)
          );
          if (newerExists) {
            throw new RuleError('R25', 'R25: Chỉ được hủy phiếu xuất gần nhất.');
          }
        }
        ctx.log('trg_PhieuXuat_KiemTra', 'pass', 'Kiểm tra R23, R25 khi hủy phiếu xuất gần nhất: Đạt.', 'R23/R25');
        return;
      }

      const checkNV = !coXoa || !updatedCols || updatedCols.includes('MaNV');
      if (checkNV) {
        for (const i of inserted) {
          const nv = this.tables.NHAN_VIEN.find(x => x.MaNV === i.MaNV);
          if (!nv || !['Thủ kho', 'Quản lý'].includes(nv.ChucVu)) {
            throw new RuleError('R3', 'R3: Phiếu xuất chỉ do Thủ kho hoặc Quản lý lập.');
          }
        }
      }
      if (coXoa) {
        ctx.log('trg_PhieuXuat_KiemTra', 'pass', 'Cập nhật người lập phiếu xuất (R3, R23, R25): Đạt.', 'R3/R23/R25');
        return;
      }

      for (const i of inserted) {
        const ctbs = this.tables.CHI_TIET_BAN.filter(c => c.MaHD === i.MaHD);
        if (ctbs.length === 0) {
          throw new RuleError('R2', 'R2: Hóa đơn chưa có chi tiết bán, không thể xuất kho.');
        }
        const hd = this.tables.HOA_DON.find(x => x.MaHD === i.MaHD);
        if (hd && i.NgayXuat < hd.NgayBan) {
          throw new RuleError('R10', 'R10: Ngày xuất kho trước ngày bán.');
        }
        const pts = this.tables.PHIEU_THU.filter(pt => pt.MaHD === i.MaHD);
        const daThu = pts.reduce((s, pt) => s + pt.SoTien, 0);
        const tongHD = ctbs.reduce((s, c) => s + c.SoLuongBan * c.DonGiaBan, 0);
        if (daThu !== tongHD) {
          throw new RuleError('R11', 'R11: Hóa đơn chưa thu đủ tiền, chưa được xuất kho.');
        }
        if (pts.length > 0) {
          const maxNgayThu = pts.map(pt => pt.NgayThu).sort().pop();
          if (i.NgayXuat < maxNgayThu) {
            throw new RuleError('R11', 'R11: Ngày xuất kho trước lần thu tiền cuối cùng.');
          }
        }
      }

      ctx.log('trg_PhieuXuat_KiemTra', 'pass', 'Kiểm tra R23, R25, R3, R2, R10, R11 trên PHIEU_XUAT: Đạt.', 'R2/R3/R10/R11/R23/R25');

      // CURSOR cur_PhieuXuat: duyệt lần lượt theo NgayXuat, MaPX
      const sortedIns = [...inserted].sort((a, b) =>
        a.NgayXuat !== b.NgayXuat ? a.NgayXuat.localeCompare(b.NgayXuat) : a.MaPX.localeCompare(b.MaPX)
      );

      let iter = 0;
      for (const row of sortedIns) {
        iter++;
        const maPX = row.MaPX;
        const maHD = row.MaHD;
        const ngay = row.NgayXuat;

        const ctbs = this.tables.CHI_TIET_BAN.filter(c => c.MaHD === maHD);
        const bySP = {};
        for (const c of ctbs) {
          bySP[c.MaSP] = (bySP[c.MaSP] || 0) + c.SoLuongBan + c.SoLuongTang;
        }

        const tonList = [];
        for (const maSP of Object.keys(bySP).sort()) {
          const slXuat = bySP[maSP];

          // Tổng nhập tính đến ngày xuất
          let nhapQty = 0;
          let nhapVal = 0;
          for (const ct of this.tables.CHI_TIET_NHAP) {
            if (ct.MaSP !== maSP) continue;
            const pn = this.tables.PHIEU_NHAP.find(x => x.MaPN === ct.MaPN);
            if (pn && pn.NgayNhap <= ngay) {
              nhapQty += ct.SoLuongNhap;
              nhapVal += ct.SoLuongNhap * ct.DonGiaNhap;
            }
          }

          // Tổng đã xuất ở các phiếu xuất trước (đã có GIA_VON_XUAT)
          let xuatTruocQty = 0;
          let xuatTruocVal = 0;
          for (const g of this.tables.GIA_VON_XUAT) {
            if (g.MaSP !== maSP || g.MaPX === maPX) continue;
            xuatTruocVal += g.GiaVon;
            const p2 = this.tables.PHIEU_XUAT.find(x => x.MaPX === g.MaPX);
            if (p2) {
              const slP2 = this.tables.CHI_TIET_BAN
                .filter(cb => cb.MaHD === p2.MaHD && cb.MaSP === maSP)
                .reduce((s, cb) => s + cb.SoLuongBan + cb.SoLuongTang, 0);
              xuatTruocQty += slP2;
            }
          }

          tonList.push({
            MaSP: maSP,
            SoLuongXuat: slXuat,
            SoLuongTon: nhapQty - xuatTruocQty,
            GiaTriTon: nhapVal - xuatTruocVal
          });
        }

        // R1 phía xuất kho
        const thieu = tonList.find(t => t.SoLuongTon < t.SoLuongXuat);
        if (thieu) {
          throw new RuleError(
            'R1',
            `R1: Phiếu xuất ${maPX}: tồn kho của sản phẩm ${thieu.MaSP} tính đến ngày xuất không đủ để giao.`
          );
        }

        // Ghi GIA_VON_XUAT
        let tongGiaVon = 0;
        const gvDetail = [];
        for (const t of tonList) {
          const giaVon = t.SoLuongXuat >= t.SoLuongTon
            ? t.GiaTriTon
            : sqlRound((t.GiaTriTon * t.SoLuongXuat) / t.SoLuongTon);
          this.tables.GIA_VON_XUAT.push({ MaPX: maPX, MaSP: t.MaSP, GiaVon: giaVon });
          tongGiaVon += giaVon;
          gvDetail.push({
            MaSP: t.MaSP,
            SoLuongTonTruoc: t.SoLuongTon,
            GiaTriTonTruoc: t.GiaTriTon,
            SoLuongXuat: t.SoLuongXuat,
            DonGiaBinhQuan: t.SoLuongTon > 0 ? Math.round(t.GiaTriTon / t.SoLuongTon) : 0,
            GiaVon: giaVon
          });
        }

        const tongTien = ctbs.reduce((s, c) => s + c.SoLuongBan * c.DonGiaBan, 0);
        const doanhThu = ctbs.reduce(
          (s, c) => s + sqlRound((c.SoLuongBan * c.DonGiaBan * 100) / (100 + c.ThueSuat)),
          0
        );
        const thueGTGT = tongTien - doanhThu;
        const hd = this.tables.HOA_DON.find(x => x.MaHD === maHD);

        ctx.cursorSteps.push({
          cursor: 'cur_PhieuXuat',
          iteration: iter,
          MaPX: maPX,
          MaHD: maHD,
          NgayXuat: ngay,
          chiTietGiaVon: gvDetail,
          TongGiaVon: tongGiaVon,
          DoanhThu: doanhThu,
          ThueGTGT: thueGTGT,
          TongTien: tongTien
        });

        ctx.log(
          'cur_PhieuXuat',
          'action',
          `Vòng ${iter} (${maPX} - ${maHD}, ngày ${ngay}): Doanh thu = ${fmtNum(doanhThu)}đ, Thuế = ${fmtNum(thueGTGT)}đ, Giá vốn = ${fmtNum(tongGiaVon)}đ.`
        );

        if (tongTien + tongGiaVon > 0) {
          const bt = this._internalInsertButToan({
            NgayHachToan: ngay,
            DienGiai: `Giao hàng theo phiếu xuất ${maPX}, hóa đơn ${maHD}: ghi nhận doanh thu và giá vốn`,
            LoaiBT: 'Tự động',
            MaPN: null,
            MaPT: null,
            MaPX: maPX,
            MaPC: null,
            MaNV: null
          }, ctx);

          const dkRows = [
            { MaBT: bt.MaBT, STT: 1, MaTK: '131', SoTienNo: tongTien, SoTienCo: 0, MaKH: hd.MaKH, MaNCC: null },
            { MaBT: bt.MaBT, STT: 2, MaTK: '5111', SoTienNo: 0, SoTienCo: doanhThu, MaKH: null, MaNCC: null },
            { MaBT: bt.MaBT, STT: 3, MaTK: '3331', SoTienNo: 0, SoTienCo: thueGTGT, MaKH: null, MaNCC: null },
            { MaBT: bt.MaBT, STT: 4, MaTK: '632', SoTienNo: tongGiaVon, SoTienCo: 0, MaKH: null, MaNCC: null },
            { MaBT: bt.MaBT, STT: 5, MaTK: '156', SoTienNo: 0, SoTienCo: tongGiaVon, MaKH: null, MaNCC: null }
          ].filter(r => r.SoTienNo + r.SoTienCo > 0);

          this._internalInsertDinhKhoanBatch(dkRows, ctx);
        }
      }
    }

    _trg_PhieuChi_KiemTra(inserted, deleted, ctx, updatedCols = null) {
      ctx.useSql('trg_PhieuChi_KiemTra');
      if (inserted.some(i => this.fn_KyConMo(i.NgayChi) === 0) ||
          deleted.some(d => this.fn_KyConMo(d.NgayChi) === 0)) {
        throw new RuleError('R23', 'R23: Ngày phiếu chi thuộc kỳ kế toán đã khóa sổ hoặc chưa mở.');
      }

      if (inserted.length === 0) {
        ctx.log('trg_PhieuChi_KiemTra', 'pass', 'Kiểm tra R23 khi xóa phiếu chi: Đạt.', 'R23');
        return;
      }

      const checkNV = deleted.length === 0 || !updatedCols || updatedCols.includes('MaNV');
      if (checkNV) {
        for (const i of inserted) {
          const nv = this.tables.NHAN_VIEN.find(x => x.MaNV === i.MaNV);
          if (!nv || !['Kế toán', 'Quản lý'].includes(nv.ChucVu)) {
            throw new RuleError('R3', 'R3: Phiếu chi chỉ do Kế toán hoặc Quản lý lập.');
          }
        }
      }

      for (const i of inserted) {
        if (i.LoaiChi === 'Chi phí') {
          const tk = this.tables.TAI_KHOAN.find(x => x.MaTK === i.MaTKChiPhi);
          const okPrefix = i.MaTKChiPhi && (i.MaTKChiPhi.startsWith('641') || i.MaTKChiPhi.startsWith('642'));
          if (!tk || tk.LaTKChiTiet === 0 || !okPrefix) {
            throw new RuleError('R15', 'R15: Tài khoản chi phí phải là tài khoản chi tiết thuộc nhóm 641 hoặc 642.');
          }
        }
        if (i.MaPN) {
          const pn = this.tables.PHIEU_NHAP.find(x => x.MaPN === i.MaPN);
          if (pn && i.NgayChi < pn.NgayNhap) {
            throw new RuleError('R16', 'R16: Ngày trả tiền trước ngày nhập hàng.');
          }
        }
      }

      const dsPN = [...new Set(inserted.map(i => i.MaPN).filter(Boolean))];
      for (const maPN of dsPN) {
        const tongTra = this.tables.PHIEU_CHI
          .filter(pc => pc.MaPN === maPN)
          .reduce((s, pc) => s + pc.SoTien, 0);
        const giaTriPN = this.tables.CHI_TIET_NHAP
          .filter(c => c.MaPN === maPN)
          .reduce((s, c) => s + c.SoLuongNhap * c.DonGiaNhap + sqlRound(c.SoLuongNhap * c.DonGiaNhap * c.ThueSuat / 100), 0);
        if (tongTra > giaTriPN) {
          throw new RuleError('R17', 'R17: Tổng tiền trả vượt giá trị phiếu nhập (gồm thuế).');
        }
      }

      ctx.log('trg_PhieuChi_KiemTra', 'pass', 'Kiểm tra R23, R3, R15, R16, R17 trên PHIEU_CHI: Đạt.', 'R3/R15/R16/R17/R23');
      this._sp_HachToan_PhieuChi(inserted.map(i => i.MaPC), ctx);
    }

    /* =================================================================
       PHẦN 5. TRIGGER KẾ TOÁN (4 trigger)
       ================================================================= */
    _trg_ButToan_KiemTra(inserted, deleted, ctx) {
      ctx.useSql('trg_ButToan_KiemTra');
      if (inserted.some(i => this.fn_KyConMo(i.NgayHachToan) === 0) ||
          deleted.some(d => this.fn_KyConMo(d.NgayHachToan) === 0)) {
        throw new RuleError('R23', 'R23: Ngày hạch toán thuộc kỳ kế toán đã khóa sổ hoặc chưa mở.');
      }

      for (const i of inserted) {
        if (i.MaNV) {
          const nv = this.tables.NHAN_VIEN.find(x => x.MaNV === i.MaNV);
          if (!nv || !['Kế toán', 'Quản lý'].includes(nv.ChucVu)) {
            throw new RuleError('R3', 'R3: Bút toán thủ công và kết chuyển chỉ do Kế toán hoặc Quản lý lập.');
          }
        }
      }
      ctx.log('trg_ButToan_KiemTra', 'pass', 'Kiểm tra R23, R3 trên BUT_TOAN: Đạt.', 'R3/R23');
    }

    _trg_DinhKhoan_KiemTra(inserted, deleted, ctx) {
      ctx.useSql('trg_DinhKhoan_KiemTra');
      const maBTSet = new Set([...inserted.map(i => i.MaBT), ...deleted.map(d => d.MaBT)]);

      for (const maBT of maBTSet) {
        const bt = this.tables.BUT_TOAN.find(x => x.MaBT === maBT);
        if (bt && this.fn_KyConMo(bt.NgayHachToan) === 0) {
          throw new RuleError('R23', 'R23: Bút toán thuộc kỳ kế toán đã khóa sổ.');
        }
      }

      for (const i of inserted) {
        const tk = this.tables.TAI_KHOAN.find(x => x.MaTK === i.MaTK);
        if (!tk || tk.LaTKChiTiet === 0) {
          throw new RuleError('R20', 'R20: Chỉ được hạch toán vào tài khoản chi tiết.');
        }
      }

      // R27 (chu trình): đối tượng công nợ trên bút toán tự động phải khớp chứng từ gốc
      for (const i of inserted) {
        const bt = this.tables.BUT_TOAN.find(x => x.MaBT === i.MaBT);
        if (!bt || bt.LoaiBT !== 'Tự động') continue;

        if (i.MaTK === '131') {
          const pt = bt.MaPT ? this.tables.PHIEU_THU.find(x => x.MaPT === bt.MaPT) : null;
          const px = bt.MaPX ? this.tables.PHIEU_XUAT.find(x => x.MaPX === bt.MaPX) : null;
          const maHD = pt ? pt.MaHD : (px ? px.MaHD : null);
          const hd = maHD ? this.tables.HOA_DON.find(x => x.MaHD === maHD) : null;
          if (!hd || i.MaKH !== hd.MaKH) {
            throw new RuleError('R27', 'R27: Đối tượng công nợ trên định khoản không khớp khách hàng hoặc nhà cung cấp của chứng từ gốc.');
          }
        }
        if (i.MaTK === '331') {
          const pc = bt.MaPC ? this.tables.PHIEU_CHI.find(x => x.MaPC === bt.MaPC) : null;
          const maPN = bt.MaPN || (pc ? pc.MaPN : null);
          const pn = maPN ? this.tables.PHIEU_NHAP.find(x => x.MaPN === maPN) : null;
          if (!pn || i.MaNCC !== pn.MaNCC) {
            throw new RuleError('R27', 'R27: Đối tượng công nợ trên định khoản không khớp khách hàng hoặc nhà cung cấp của chứng từ gốc.');
          }
        }
      }

      // R18: bút toán cân
      for (const maBT of maBTSet) {
        const rows = this.tables.DINH_KHOAN.filter(dk => dk.MaBT === maBT);
        const chenh = rows.reduce((s, dk) => s + dk.SoTienNo - dk.SoTienCo, 0);
        if (chenh !== 0) {
          throw new RuleError('R18', 'R18: Bút toán không cân, tổng Nợ khác tổng Có. Các dòng của một bút toán phải ghi trong cùng một lệnh.');
        }
      }

      // R26: quỹ tiền mặt (TK 111) không âm
      const touch111 = inserted.some(i => i.MaTK === '111') || deleted.some(d => d.MaTK === '111');
      if (touch111) {
        const du111 = this.tables.DINH_KHOAN
          .filter(dk => dk.MaTK === '111')
          .reduce((s, dk) => s + dk.SoTienNo - dk.SoTienCo, 0);
        if (du111 < 0) {
          throw new RuleError('R26', 'R26: Không đủ tiền mặt trong quỹ.');
        }
      }

      ctx.log('trg_DinhKhoan_KiemTra', 'pass', 'Kiểm tra R23, R20, R27, R18, R26 trên DINH_KHOAN: Đạt.', 'R18/R20/R23/R26/R27');
    }

    _trg_KyKeToan_KiemTra(inserted, deleted, ctx, updatedCols = null) {
      ctx.useSql('trg_KyKeToan_KiemTra');
      if (inserted.length === 0) {
        for (const d of deleted) {
          const hasBT = this.tables.BUT_TOAN.some(bt => bt.NgayHachToan >= d.TuNgay && bt.NgayHachToan <= d.DenNgay);
          const hasHD = this.tables.HOA_DON.some(hd => hd.NgayBan >= d.TuNgay && hd.NgayBan <= d.DenNgay);
          if (d.DaKhoaSo === 1 || hasBT || hasHD) {
            throw new RuleError('R23', 'R23: Không xóa kỳ kế toán đã khóa sổ hoặc đã có chứng từ.');
          }
        }
        ctx.log('trg_KyKeToan_KiemTra', 'pass', 'Kiểm tra R23 khi xóa kỳ kế toán: Đạt.', 'R23');
        return;
      }

      for (const i of inserted) {
        if (i.MaNVKhoaSo) {
          const nv = this.tables.NHAN_VIEN.find(x => x.MaNV === i.MaNVKhoaSo);
          if (!nv || !['Kế toán', 'Quản lý'].includes(nv.ChucVu)) {
            throw new RuleError('R3', 'R3: Chỉ Kế toán hoặc Quản lý được khóa sổ kỳ kế toán.');
          }
        }
      }

      if (deleted.length > 0 && (!updatedCols || updatedCols.includes('TuNgay') || updatedCols.includes('DenNgay') || updatedCols.includes('MaKy'))) {
        throw new RuleError('R24', 'R24: Không sửa thời gian của kỳ kế toán đã tạo.');
      }

      for (const i of inserted) {
        const overlap = this.tables.KY_KE_TOAN.some(
          k => k.MaKy !== i.MaKy && k.TuNgay <= i.DenNgay && i.TuNgay <= k.DenNgay
        );
        if (overlap) {
          throw new RuleError('R24', 'R24: Thời gian của kỳ kế toán bị chồng lấn với kỳ khác.');
        }
        if (i.DaKhoaSo === 1) {
          const prevOpen = this.tables.KY_KE_TOAN.some(k => k.DenNgay < i.TuNgay && k.DaKhoaSo === 0);
          if (prevOpen) {
            throw new RuleError('R24', 'R24: Phải khóa sổ các kỳ trước trước khi khóa kỳ này.');
          }
        }
        if (i.DaKhoaSo === 0) {
          const nextClosed = this.tables.KY_KE_TOAN.some(k => k.TuNgay > i.DenNgay && k.DaKhoaSo === 1);
          if (nextClosed) {
            throw new RuleError('R24', 'R24: Không mở lại kỳ khi kỳ sau đã khóa sổ.');
          }
        }
      }

      ctx.log('trg_KyKeToan_KiemTra', 'pass', 'Kiểm tra R3, R24 trên KY_KE_TOAN: Đạt.', 'R3/R24');
    }

    _trg_TaiKhoan_KiemTra(inserted, deleted, ctx) {
      ctx.useSql('trg_TaiKhoan_KiemTra');
      for (const i of inserted) {
        const d = deleted.find(x => x.MaTK === i.MaTK);
        if (d && i.LaTKChiTiet === 0 && d.LaTKChiTiet === 1) {
          const usedInDK = this.tables.DINH_KHOAN.some(dk => dk.MaTK === i.MaTK);
          const usedInPC = this.tables.PHIEU_CHI.some(pc => pc.MaTKChiPhi === i.MaTK);
          if (usedInDK || usedInPC) {
            throw new RuleError('R20', 'R20: Tài khoản đã có phát sinh, không chuyển thành tài khoản tổng hợp được.');
          }
        }
      }
      ctx.log('trg_TaiKhoan_KiemTra', 'pass', 'Kiểm tra R15, R20 trên TAI_KHOAN: Đạt.', 'R15/R20');
    }

    /* =================================================================
       PHẦN 6. KIỂM TRA CHECK / PK / FK / UNIQUE & HÀM NỘI BỘ
       ================================================================= */
    _checkDinhKhoanRowConstraints(row, allowDuplicatePK = false) {
      if (!this.tables.BUT_TOAN.some(b => b.MaBT === row.MaBT)) {
        throw new RuleError('FK', `FK_DK_BT: Bút toán ${row.MaBT} không tồn tại.`);
      }
      if (!this.tables.TAI_KHOAN.some(t => t.MaTK === row.MaTK)) {
        throw new RuleError('FK', `FK_DK_TK: Tài khoản ${row.MaTK} không tồn tại.`);
      }
      if (row.MaKH && !this.tables.KHACH_HANG.some(k => k.MaKH === row.MaKH)) {
        throw new RuleError('FK', `FK_DK_KH: Khách hàng ${row.MaKH} không tồn tại.`);
      }
      if (row.MaNCC && !this.tables.NHA_CUNG_CAP.some(n => n.MaNCC === row.MaNCC)) {
        throw new RuleError('FK', `FK_DK_NCC: Nhà cung cấp ${row.MaNCC} không tồn tại.`);
      }
      if (!allowDuplicatePK && this.tables.DINH_KHOAN.some(d => d.MaBT === row.MaBT && d.STT === row.STT)) {
        throw new RuleError('PK', `Trùng khóa chính DINH_KHOAN (${row.MaBT}, ${row.STT}).`);
      }

      // R19
      const okR19 = (row.SoTienNo > 0 && row.SoTienCo === 0) || (row.SoTienCo > 0 && row.SoTienNo === 0);
      if (!okR19) {
        throw new RuleError('R19', 'R19: Mỗi dòng định khoản chỉ ghi một phía (Nợ > 0 và Có = 0, hoặc Có > 0 và Nợ = 0).');
      }

      // R28
      const okR28 =
        (row.MaTK === '131' && row.MaKH !== null && row.MaNCC === null) ||
        (row.MaTK === '331' && row.MaNCC !== null && row.MaKH === null) ||
        (row.MaTK !== '131' && row.MaTK !== '331' && row.MaKH === null && row.MaNCC === null);
      if (!okR28) {
        throw new RuleError('R28', 'R28: Dòng TK 131 phải có MaKH, dòng TK 331 phải có MaNCC, tài khoản khác không gắn đối tượng công nợ.');
      }
    }

    _checkButToanRowConstraints(row, excludeMaBT = null) {
      if (!['Tự động', 'Thủ công', 'Kết chuyển'].includes(row.LoaiBT)) {
        throw new RuleError('CHECK', 'LoaiBT không hợp lệ.');
      }
      if (row.MaNV && !this.tables.NHAN_VIEN.some(n => n.MaNV === row.MaNV)) {
        throw new RuleError('FK', `FK_BT_NV: Nhân viên ${row.MaNV} không tồn tại.`);
      }
      const docCount = (row.MaPN ? 1 : 0) + (row.MaPT ? 1 : 0) + (row.MaPX ? 1 : 0) + (row.MaPC ? 1 : 0);
      const okR21 =
        (row.LoaiBT === 'Tự động' && !row.MaNV && docCount === 1) ||
        (row.LoaiBT !== 'Tự động' && !!row.MaNV && docCount === 0);
      if (!okR21) {
        throw new RuleError('R21', 'R21: Bút toán tự động gắn đúng một chứng từ gốc và không có người lập; bút toán khác không gắn chứng từ và phải có người lập.');
      }

      // R22: unique filtered index
      const others = this.tables.BUT_TOAN.filter(b => b.MaBT !== excludeMaBT);
      if (row.MaPN && others.some(b => b.MaPN === row.MaPN)) {
        throw new RuleError('R22', `R22: Phiếu nhập ${row.MaPN} đã có bút toán tự động (UX_BT_PN).`);
      }
      if (row.MaPT && others.some(b => b.MaPT === row.MaPT)) {
        throw new RuleError('R22', `R22: Phiếu thu ${row.MaPT} đã có bút toán tự động (UX_BT_PT).`);
      }
      if (row.MaPX && others.some(b => b.MaPX === row.MaPX)) {
        throw new RuleError('R22', `R22: Phiếu xuất ${row.MaPX} đã có bút toán tự động (UX_BT_PX).`);
      }
      if (row.MaPC && others.some(b => b.MaPC === row.MaPC)) {
        throw new RuleError('R22', `R22: Phiếu chi ${row.MaPC} đã có bút toán tự động (UX_BT_PC).`);
      }
    }

    _internalInsertButToan(data, ctx) {
      const row = {
        MaBT: this.nextMaBT++,
        NgayHachToan: normDate(data.NgayHachToan),
        DienGiai: data.DienGiai || null,
        LoaiBT: data.LoaiBT,
        MaPN: data.MaPN || null,
        MaPT: data.MaPT || null,
        MaPX: data.MaPX || null,
        MaPC: data.MaPC || null,
        MaNV: data.MaNV || null
      };
      this._checkButToanRowConstraints(row);
      this.tables.BUT_TOAN.push(row);
      this._trg_ButToan_KiemTra([row], [], ctx);
      return row;
    }

    _internalDeleteButToan(btList, ctx) {
      if (btList.length === 0) return;
      const ids = new Set(btList.map(b => b.MaBT));
      const deletedBTs = this.tables.BUT_TOAN.filter(b => ids.has(b.MaBT));
      this.tables.BUT_TOAN = this.tables.BUT_TOAN.filter(b => !ids.has(b.MaBT));
      this._trg_ButToan_KiemTra([], deletedBTs, ctx);

      // ON DELETE CASCADE -> DINH_KHOAN
      const deletedDK = this.tables.DINH_KHOAN.filter(dk => ids.has(dk.MaBT));
      if (deletedDK.length > 0) {
        this.tables.DINH_KHOAN = this.tables.DINH_KHOAN.filter(dk => !ids.has(dk.MaBT));
        this._trg_DinhKhoan_KiemTra([], deletedDK, ctx);
      }
    }

    _internalInsertDinhKhoanBatch(rows, ctx) {
      if (rows.length === 0) return;
      const inserted = [];
      for (const raw of rows) {
        const row = {
          MaBT: Number(raw.MaBT),
          STT: Number(raw.STT),
          MaTK: String(raw.MaTK),
          SoTienNo: Number(raw.SoTienNo) || 0,
          SoTienCo: Number(raw.SoTienCo) || 0,
          MaKH: raw.MaKH || null,
          MaNCC: raw.MaNCC || null
        };
        this._checkDinhKhoanRowConstraints(row, false);
        this.tables.DINH_KHOAN.push(row);
        inserted.push(row);
      }
      this._trg_DinhKhoan_KiemTra(inserted, [], ctx);
    }

    /* =================================================================
       PHẦN 7. THỦ TỤC NGHIỆP VỤ & CURSOR (sp_KhoaSoKy, sp_BangCanDoiPhatSinh, sp_DeXuatNhapHang)
       ================================================================= */
    sp_KhoaSoKy(maKy, maNV) {
      const sql = `EXEC sp_KhoaSoKy @MaKy = '${maKy}', @MaNV = '${maNV}';`;
      return this.runTransaction(`Khóa sổ kỳ ${maKy} (sp_KhoaSoKy)`, sql, ctx => {
        ctx.useSql('sp_KhoaSoKy');
        const ky = this.tables.KY_KE_TOAN.find(k => k.MaKy === maKy && k.DaKhoaSo === 0);
        if (!ky) {
          throw new RuleError('R24', `Kỳ ${maKy} không tồn tại hoặc đã khóa sổ.`);
        }

        const tkList = this.tables.TAI_KHOAN
          .filter(t => t.LaTKChiTiet === 1 && t.TinhChat === 'Không số dư' && t.MaTK !== '911')
          .sort((a, b) => a.MaTK.localeCompare(b.MaTK));

        const dong = [];
        let doanhThu = 0;
        let chiPhi = 0;
        let iter = 0;

        for (const tk of tkList) {
          iter++;
          let sumNo = 0;
          let sumCo = 0;
          for (const dk of this.tables.DINH_KHOAN) {
            if (dk.MaTK !== tk.MaTK) continue;
            const bt = this.tables.BUT_TOAN.find(b => b.MaBT === dk.MaBT);
            if (bt && bt.NgayHachToan >= ky.TuNgay && bt.NgayHachToan <= ky.DenNgay) {
              sumNo += dk.SoTienNo;
              sumCo += dk.SoTienCo;
            }
          }
          const chenh = sumNo - sumCo;
          let hanhDong = 'Không phát sinh (bỏ qua)';

          if (chenh > 0) {
            dong.push({ MaTK: '911', SoTienNo: chenh, SoTienCo: 0 });
            dong.push({ MaTK: tk.MaTK, SoTienNo: 0, SoTienCo: chenh });
            chiPhi += chenh;
            hanhDong = `Nợ 911 / Có ${tk.MaTK}: ${fmtNum(chenh)}đ`;
          } else if (chenh < 0) {
            dong.push({ MaTK: tk.MaTK, SoTienNo: -chenh, SoTienCo: 0 });
            dong.push({ MaTK: '911', SoTienNo: 0, SoTienCo: -chenh });
            doanhThu += -chenh;
            hanhDong = `Nợ ${tk.MaTK} / Có 911: ${fmtNum(-chenh)}đ`;
          }

          ctx.cursorSteps.push({
            cursor: 'cur_TaiKhoan',
            iteration: iter,
            MaTK: tk.MaTK,
            TenTK: tk.TenTK,
            PhatSinhNo: sumNo,
            PhatSinhCo: sumCo,
            ChenhLech: chenh,
            HanhDong: hanhDong
          });
          ctx.log('cur_TaiKhoan', 'action', `Vòng ${iter} (TK ${tk.MaTK} - ${tk.TenTK}): ${hanhDong}`);
        }

        const loiNhuan = doanhThu - chiPhi;
        if (loiNhuan > 0) {
          dong.push({ MaTK: '911', SoTienNo: loiNhuan, SoTienCo: 0 });
          dong.push({ MaTK: '4212', SoTienNo: 0, SoTienCo: loiNhuan });
          ctx.log('sp_KhoaSoKy', 'action', `Kết chuyển lãi sang 4212: Nợ 911 / Có 4212 = ${fmtNum(loiNhuan)}đ.`);
        } else if (loiNhuan < 0) {
          dong.push({ MaTK: '4212', SoTienNo: -loiNhuan, SoTienCo: 0 });
          dong.push({ MaTK: '911', SoTienNo: 0, SoTienCo: -loiNhuan });
          ctx.log('sp_KhoaSoKy', 'action', `Kết chuyển lỗ sang 4212: Nợ 4212 / Có 911 = ${fmtNum(-loiNhuan)}đ.`);
        }

        if (dong.length > 0) {
          const bt = this._internalInsertButToan({
            NgayHachToan: ky.DenNgay,
            DienGiai: `Kết chuyển xác định kết quả kinh doanh kỳ ${maKy}`,
            LoaiBT: 'Kết chuyển',
            MaPN: null,
            MaPT: null,
            MaPX: null,
            MaPC: null,
            MaNV: maNV
          }, ctx);

          const dkRows = dong.map((d, idx) => ({
            MaBT: bt.MaBT,
            STT: idx + 1,
            MaTK: d.MaTK,
            SoTienNo: d.SoTienNo,
            SoTienCo: d.SoTienCo,
            MaKH: null,
            MaNCC: null
          }));
          this._internalInsertDinhKhoanBatch(dkRows, ctx);
        }

        const oldKy = deepClone(ky);
        ky.DaKhoaSo = 1;
        ky.NgayKhoaSo = todayISO();
        ky.MaNVKhoaSo = maNV;
        this._trg_KyKeToan_KiemTra([ky], [oldKy], ctx, ['DaKhoaSo', 'NgayKhoaSo', 'MaNVKhoaSo']);

        const msg = `Đã khóa sổ kỳ ${maKy}. Doanh thu thuần: ${fmtNum(doanhThu)}đ; giá vốn và chi phí: ${fmtNum(chiPhi)}đ; lợi nhuận: ${fmtNum(loiNhuan)}đ.`;
        ctx.messages.push(msg);
        return { MaKy: maKy, DoanhThu: doanhThu, ChiPhiVaGiaVon: chiPhi, LoiNhuan: loiNhuan, message: msg };
      });
    }

    sp_BangCanDoiPhatSinh(maKy) {
      const ky = this.tables.KY_KE_TOAN.find(k => k.MaKy === maKy);
      if (!ky) return [];
      const ps = {};
      for (const dk of this.tables.DINH_KHOAN) {
        const bt = this.tables.BUT_TOAN.find(b => b.MaBT === dk.MaBT);
        if (!bt || bt.NgayHachToan > ky.DenNgay) continue;
        if (!ps[dk.MaTK]) ps[dk.MaTK] = { DauKy: 0, PSNo: 0, PSCo: 0 };
        if (bt.NgayHachToan < ky.TuNgay) {
          ps[dk.MaTK].DauKy += dk.SoTienNo - dk.SoTienCo;
        } else {
          ps[dk.MaTK].PSNo += dk.SoTienNo;
          ps[dk.MaTK].PSCo += dk.SoTienCo;
        }
      }

      return Object.keys(ps)
        .sort()
        .map(maTK => {
          const tk = this.tables.TAI_KHOAN.find(t => t.MaTK === maTK);
          const r = ps[maTK];
          const cuoi = r.DauKy + r.PSNo - r.PSCo;
          return {
            MaTK: maTK,
            TenTK: tk ? tk.TenTK : '',
            DuNoDauKy: r.DauKy > 0 ? r.DauKy : 0,
            DuCoDauKy: r.DauKy < 0 ? -r.DauKy : 0,
            PhatSinhNo: r.PSNo,
            PhatSinhCo: r.PSCo,
            DuNoCuoiKy: cuoi > 0 ? cuoi : 0,
            DuCoCuoiKy: cuoi < 0 ? -cuoi : 0
          };
        });
    }

    sp_DeXuatNhapHang() {
      const sql = 'EXEC sp_DeXuatNhapHang;';
      return this.runTransaction('Đề xuất nhập hàng (sp_DeXuatNhapHang)', sql, ctx => {
        ctx.useSql('sp_DeXuatNhapHang');
        const list = this.vw_TonKho()
          .filter(t => t.CoTheBan < 5)
          .sort((a, b) => a.CoTheBan - b.CoTheBan || a.MaSP.localeCompare(b.MaSP));

        let iter = 0;
        for (const item of list) {
          iter++;
          const nhapThem = 10 - item.CoTheBan;
          const msg = `${item.MaSP} - ${item.TenSP}: còn ${item.CoTheBan}, đề xuất nhập thêm ${nhapThem}`;
          ctx.messages.push(msg);
          ctx.cursorSteps.push({
            cursor: 'cur_SapHet',
            iteration: iter,
            MaSP: item.MaSP,
            TenSP: item.TenSP,
            CoTheBan: item.CoTheBan,
            DeXuatNhap: nhapThem,
            Message: msg
          });
          ctx.log('cur_SapHet', 'action', `Vòng ${iter}: ${msg}`);
        }
        return ctx.cursorSteps;
      });
    }

    /* =================================================================
       PHẦN 8. CÁC HÀM THAO TÁC DỮ LIỆU (CRUD) DÙNG CHO FRONTEND & TEST
       ================================================================= */
    insertPhieuNhap(row) {
      const r = {
        MaPN: row.MaPN,
        NgayNhap: normDate(row.NgayNhap),
        SoHoaDonNCC: row.SoHoaDonNCC || null,
        MaNV: row.MaNV,
        MaNCC: row.MaNCC
      };
      const sql = `INSERT INTO PHIEU_NHAP VALUES ('${r.MaPN}', '${r.NgayNhap}', '${r.SoHoaDonNCC || ''}', '${r.MaNV}', '${r.MaNCC}');`;
      return this.runTransaction(`Thêm phiếu nhập ${r.MaPN}`, sql, ctx => {
        if (this.tables.PHIEU_NHAP.some(x => x.MaPN === r.MaPN)) throw new RuleError('PK', `Trùng MaPN ${r.MaPN}.`);
        if (r.NgayNhap > todayISO()) throw new RuleError('CHECK', 'NgayNhap không được sau ngày hiện tại.');
        if (!this.tables.NHAN_VIEN.some(x => x.MaNV === r.MaNV)) throw new RuleError('FK', `MaNV ${r.MaNV} không tồn tại.`);
        if (!this.tables.NHA_CUNG_CAP.some(x => x.MaNCC === r.MaNCC)) throw new RuleError('FK', `MaNCC ${r.MaNCC} không tồn tại.`);
        this.tables.PHIEU_NHAP.push(r);
        this._trg_PhieuNhap_KiemTra([r], [], ctx);
        return r;
      });
    }

    updatePhieuNhap(maPN, patch) {
      const cols = Object.keys(patch);
      const setStr = cols.map(k => `${k} = '${patch[k]}'`).join(', ');
      const sql = `UPDATE PHIEU_NHAP SET ${setStr} WHERE MaPN = '${maPN}';`;
      return this.runTransaction(`Sửa phiếu nhập ${maPN}`, sql, ctx => {
        const row = this.tables.PHIEU_NHAP.find(x => x.MaPN === maPN);
        if (!row) throw new RuleError('SQL', `Không tìm thấy phiếu nhập ${maPN}.`);
        const old = deepClone(row);
        if (patch.NgayNhap !== undefined) row.NgayNhap = normDate(patch.NgayNhap);
        if (patch.SoHoaDonNCC !== undefined) row.SoHoaDonNCC = patch.SoHoaDonNCC;
        if (patch.MaNV !== undefined) row.MaNV = patch.MaNV;
        if (patch.MaNCC !== undefined) row.MaNCC = patch.MaNCC;
        this._trg_PhieuNhap_KiemTra([row], [old], ctx, cols);
        return row;
      });
    }

    deletePhieuNhap(maPN) {
      const sql = `DELETE FROM PHIEU_NHAP WHERE MaPN = '${maPN}';`;
      return this.runTransaction(`Xóa phiếu nhập ${maPN}`, sql, ctx => {
        const idx = this.tables.PHIEU_NHAP.findIndex(x => x.MaPN === maPN);
        if (idx === -1) throw new RuleError('SQL', `Không tìm thấy phiếu nhập ${maPN}.`);
        if (this.tables.PHIEU_CHI.some(pc => pc.MaPN === maPN)) {
          throw new RuleError('FK', `FK_PC_PN: Phiếu nhập ${maPN} đã có phiếu chi, không thể xóa.`);
        }
        const [deletedPN] = this.tables.PHIEU_NHAP.splice(idx, 1);
        this._trg_PhieuNhap_KiemTra([], [deletedPN], ctx);

        // ON DELETE CASCADE -> CHI_TIET_NHAP
        const delCTN = this.tables.CHI_TIET_NHAP.filter(c => c.MaPN === maPN);
        if (delCTN.length > 0) {
          this.tables.CHI_TIET_NHAP = this.tables.CHI_TIET_NHAP.filter(c => c.MaPN !== maPN);
          this._trg_CapNhatTonKho_Nhap([], delCTN, ctx);
          this._trg_ChiTietNhap_PhieuNhap([], delCTN, ctx);
        }
        // ON DELETE CASCADE -> BUT_TOAN -> DINH_KHOAN
        const delBT = this.tables.BUT_TOAN.filter(b => b.MaPN === maPN);
        this._internalDeleteButToan(delBT, ctx);
        return deletedPN;
      });
    }

    insertChiTietNhap(row) {
      const r = {
        MaPN: row.MaPN,
        MaSP: row.MaSP,
        SoLuongNhap: Number(row.SoLuongNhap),
        DonGiaNhap: Number(row.DonGiaNhap),
        ThueSuat: row.ThueSuat !== undefined ? Number(row.ThueSuat) : 10
      };
      const sql = `INSERT INTO CHI_TIET_NHAP VALUES ('${r.MaPN}', '${r.MaSP}', ${r.SoLuongNhap}, ${r.DonGiaNhap}, ${r.ThueSuat});`;
      return this.runTransaction(`Thêm chi tiết nhập ${r.MaPN} - ${r.MaSP}`, sql, ctx => {
        if (this.tables.CHI_TIET_NHAP.some(x => x.MaPN === r.MaPN && x.MaSP === r.MaSP)) {
          throw new RuleError('PK', `Trùng khóa chính (${r.MaPN}, ${r.MaSP}).`);
        }
        if (!this.tables.PHIEU_NHAP.some(x => x.MaPN === r.MaPN)) throw new RuleError('FK', `MaPN ${r.MaPN} không tồn tại.`);
        if (!this.tables.SAN_PHAM.some(x => x.MaSP === r.MaSP)) throw new RuleError('FK', `MaSP ${r.MaSP} không tồn tại.`);
        if (!(r.SoLuongNhap > 0)) throw new RuleError('CHECK', 'SoLuongNhap phải > 0.');
        if (!(r.DonGiaNhap >= 0)) throw new RuleError('CHECK', 'DonGiaNhap phải >= 0.');
        if (![0, 5, 8, 10].includes(r.ThueSuat)) throw new RuleError('CHECK', 'ThueSuat phải thuộc {0, 5, 8, 10}.');
        this.tables.CHI_TIET_NHAP.push(r);
        this._trg_CapNhatTonKho_Nhap([r], [], ctx);
        this._trg_ChiTietNhap_PhieuNhap([r], [], ctx);
        return r;
      });
    }

    updateChiTietNhap(maPN, maSP, patch) {
      const cols = Object.keys(patch);
      const setStr = cols.map(k => `${k} = ${patch[k]}`).join(', ');
      const sql = `UPDATE CHI_TIET_NHAP SET ${setStr} WHERE MaPN = '${maPN}' AND MaSP = '${maSP}';`;
      return this.runTransaction(`Sửa chi tiết nhập ${maPN} - ${maSP}`, sql, ctx => {
        const row = this.tables.CHI_TIET_NHAP.find(x => x.MaPN === maPN && x.MaSP === maSP);
        if (!row) throw new RuleError('SQL', `Không tìm thấy dòng nhập (${maPN}, ${maSP}).`);
        const old = deepClone(row);
        if (patch.SoLuongNhap !== undefined) row.SoLuongNhap = Number(patch.SoLuongNhap);
        if (patch.DonGiaNhap !== undefined) row.DonGiaNhap = Number(patch.DonGiaNhap);
        if (patch.ThueSuat !== undefined) row.ThueSuat = Number(patch.ThueSuat);
        if (!(row.SoLuongNhap > 0)) throw new RuleError('CHECK', 'SoLuongNhap phải > 0.');
        if (!(row.DonGiaNhap >= 0)) throw new RuleError('CHECK', 'DonGiaNhap phải >= 0.');
        this._trg_CapNhatTonKho_Nhap([row], [old], ctx);
        this._trg_ChiTietNhap_PhieuNhap([row], [old], ctx);
        return row;
      });
    }

    deleteChiTietNhap(maPN, maSP = null) {
      const sql = maSP
        ? `DELETE FROM CHI_TIET_NHAP WHERE MaPN = '${maPN}' AND MaSP = '${maSP}';`
        : `DELETE FROM CHI_TIET_NHAP WHERE MaPN = '${maPN}';`;
      return this.runTransaction(`Xóa chi tiết nhập ${maPN}${maSP ? ' - ' + maSP : ''}`, sql, ctx => {
        const del = this.tables.CHI_TIET_NHAP.filter(x => x.MaPN === maPN && (!maSP || x.MaSP === maSP));
        if (del.length === 0) throw new RuleError('SQL', 'Không tìm thấy dòng chi tiết nhập cần xóa.');
        this.tables.CHI_TIET_NHAP = this.tables.CHI_TIET_NHAP.filter(x => !(x.MaPN === maPN && (!maSP || x.MaSP === maSP)));
        this._trg_CapNhatTonKho_Nhap([], del, ctx);
        this._trg_ChiTietNhap_PhieuNhap([], del, ctx);
        return del;
      });
    }

    insertHoaDon(row) {
      const r = { MaHD: row.MaHD, NgayBan: normDate(row.NgayBan), MaNV: row.MaNV, MaKH: row.MaKH };
      const sql = `INSERT INTO HOA_DON VALUES ('${r.MaHD}', '${r.NgayBan}', '${r.MaNV}', '${r.MaKH}');`;
      return this.runTransaction(`Lập hóa đơn ${r.MaHD}`, sql, ctx => {
        if (this.tables.HOA_DON.some(x => x.MaHD === r.MaHD)) throw new RuleError('PK', `Trùng MaHD ${r.MaHD}.`);
        if (r.NgayBan > todayISO()) throw new RuleError('CHECK', 'NgayBan không được sau ngày hiện tại.');
        if (!this.tables.NHAN_VIEN.some(x => x.MaNV === r.MaNV)) throw new RuleError('FK', `MaNV ${r.MaNV} không tồn tại.`);
        if (!this.tables.KHACH_HANG.some(x => x.MaKH === r.MaKH)) throw new RuleError('FK', `MaKH ${r.MaKH} không tồn tại.`);
        this.tables.HOA_DON.push(r);
        this._trg_HoaDon_KiemTra([r], [], ctx);
        return r;
      });
    }

    updateHoaDon(maHD, patch) {
      const cols = Object.keys(patch);
      const setStr = cols.map(k => `${k} = '${patch[k]}'`).join(', ');
      const sql = `UPDATE HOA_DON SET ${setStr} WHERE MaHD = '${maHD}';`;
      return this.runTransaction(`Sửa hóa đơn ${maHD}`, sql, ctx => {
        const row = this.tables.HOA_DON.find(x => x.MaHD === maHD);
        if (!row) throw new RuleError('SQL', `Không tìm thấy hóa đơn ${maHD}.`);
        const old = deepClone(row);
        if (patch.NgayBan !== undefined) row.NgayBan = normDate(patch.NgayBan);
        if (patch.MaNV !== undefined) row.MaNV = patch.MaNV;
        if (patch.MaKH !== undefined) row.MaKH = patch.MaKH;
        this._trg_HoaDon_KiemTra([row], [old], ctx, cols);
        return row;
      });
    }

    deleteHoaDon(maHD) {
      const sql = `DELETE FROM HOA_DON WHERE MaHD = '${maHD}';`;
      return this.runTransaction(`Xóa hóa đơn ${maHD}`, sql, ctx => {
        const idx = this.tables.HOA_DON.findIndex(x => x.MaHD === maHD);
        if (idx === -1) throw new RuleError('SQL', `Không tìm thấy hóa đơn ${maHD}.`);
        if (this.tables.PHIEU_THU.some(pt => pt.MaHD === maHD)) {
          throw new RuleError('FK', `FK_PT_HD: Hóa đơn ${maHD} đã có phiếu thu, không thể xóa.`);
        }
        if (this.tables.PHIEU_XUAT.some(px => px.MaHD === maHD)) {
          throw new RuleError('R13', `R13: Hóa đơn ${maHD} đã xuất kho, không thể xóa.`);
        }
        const [delHD] = this.tables.HOA_DON.splice(idx, 1);
        this._trg_HoaDon_KiemTra([], [delHD], ctx);

        const delCTB = this.tables.CHI_TIET_BAN.filter(c => c.MaHD === maHD);
        if (delCTB.length > 0) {
          this.tables.CHI_TIET_BAN = this.tables.CHI_TIET_BAN.filter(c => c.MaHD !== maHD);
          this._trg_ChiTietBan_HoaDon([], delCTB, ctx);
        }
        return delHD;
      });
    }

    insertChiTietBan(row) {
      const r = {
        MaHD: row.MaHD,
        MaSP: row.MaSP,
        SoLuongBan: Number(row.SoLuongBan),
        SoLuongTang: Number(row.SoLuongTang) || 0,
        DonGiaBan: Number(row.DonGiaBan),
        ThueSuat: row.ThueSuat !== undefined ? Number(row.ThueSuat) : 10,
        MaKM: row.MaKM || null
      };
      const kmSql = r.MaKM ? `'${r.MaKM}'` : 'NULL';
      const sql = `INSERT INTO CHI_TIET_BAN VALUES ('${r.MaHD}', '${r.MaSP}', ${r.SoLuongBan}, ${r.SoLuongTang}, ${r.DonGiaBan}, ${r.ThueSuat}, ${kmSql});`;
      return this.runTransaction(`Thêm chi tiết bán ${r.MaHD} - ${r.MaSP}`, sql, ctx => {
        if (this.tables.CHI_TIET_BAN.some(x => x.MaHD === r.MaHD && x.MaSP === r.MaSP)) {
          throw new RuleError('PK', `Trùng khóa chính (${r.MaHD}, ${r.MaSP}).`);
        }
        if (!this.tables.HOA_DON.some(x => x.MaHD === r.MaHD)) throw new RuleError('FK', `MaHD ${r.MaHD} không tồn tại.`);
        if (!this.tables.SAN_PHAM.some(x => x.MaSP === r.MaSP)) throw new RuleError('FK', `MaSP ${r.MaSP} không tồn tại.`);
        if (r.MaKM && !this.tables.KHUYEN_MAI.some(x => x.MaKM === r.MaKM)) throw new RuleError('FK', `MaKM ${r.MaKM} không tồn tại.`);
        if (r.SoLuongBan < 0 || r.SoLuongTang < 0 || r.SoLuongBan + r.SoLuongTang <= 0) {
          throw new RuleError('CHECK', 'Số lượng bán + tặng phải > 0.');
        }
        if (r.DonGiaBan < 0) throw new RuleError('CHECK', 'DonGiaBan phải >= 0.');
        // R7
        if (!(r.SoLuongBan > 0 || r.DonGiaBan === 0)) {
          throw new RuleError('R7', 'R7: Dòng chỉ có hàng tặng (SoLuongBan = 0) thì đơn giá bán phải bằng 0.');
        }
        this.tables.CHI_TIET_BAN.push(r);
        this._trg_ChiTietBan_HoaDon([r], [], ctx);
        this._trg_CapNhatTonKho_Ban([r], [], ctx);
        this._trg_ChiTietBan_KhuyenMai([r], [], ctx);
        return r;
      });
    }

    deleteChiTietBan(maHD, maSP) {
      const sql = `DELETE FROM CHI_TIET_BAN WHERE MaHD = '${maHD}' AND MaSP = '${maSP}';`;
      return this.runTransaction(`Xóa chi tiết bán ${maHD} - ${maSP}`, sql, ctx => {
        const idx = this.tables.CHI_TIET_BAN.findIndex(x => x.MaHD === maHD && x.MaSP === maSP);
        if (idx === -1) throw new RuleError('SQL', `Không tìm thấy dòng bán (${maHD}, ${maSP}).`);
        const [del] = this.tables.CHI_TIET_BAN.splice(idx, 1);
        this._trg_ChiTietBan_HoaDon([], [del], ctx);
        return del;
      });
    }

    insertPhieuThu(row) {
      const r = {
        MaPT: row.MaPT,
        NgayThu: normDate(row.NgayThu),
        SoTien: Number(row.SoTien),
        HinhThucTT: row.HinhThucTT,
        MaHD: row.MaHD,
        MaNV: row.MaNV
      };
      const sql = `INSERT INTO PHIEU_THU VALUES ('${r.MaPT}', '${r.NgayThu}', ${r.SoTien}, N'${r.HinhThucTT}', '${r.MaHD}', '${r.MaNV}');`;
      return this.runTransaction(`Lập phiếu thu ${r.MaPT} (${r.MaHD})`, sql, ctx => {
        if (this.tables.PHIEU_THU.some(x => x.MaPT === r.MaPT)) throw new RuleError('PK', `Trùng MaPT ${r.MaPT}.`);
        if (r.NgayThu > todayISO()) throw new RuleError('CHECK', 'NgayThu không được sau ngày hiện tại.');
        if (!(r.SoTien > 0)) throw new RuleError('CHECK', 'SoTien phải > 0.');
        if (!['Tiền mặt', 'Chuyển khoản', 'Thẻ'].includes(r.HinhThucTT)) throw new RuleError('CHECK', 'HinhThucTT không hợp lệ.');
        if (!this.tables.HOA_DON.some(x => x.MaHD === r.MaHD)) throw new RuleError('FK', `MaHD ${r.MaHD} không tồn tại.`);
        if (!this.tables.NHAN_VIEN.some(x => x.MaNV === r.MaNV)) throw new RuleError('FK', `MaNV ${r.MaNV} không tồn tại.`);
        this.tables.PHIEU_THU.push(r);
        this._trg_PhieuThu_KiemTra([r], [], ctx);
        return r;
      });
    }

    updatePhieuThu(maPT, patch) {
      const cols = Object.keys(patch);
      const setStr = cols.map(k => `${k} = ${typeof patch[k] === 'number' ? patch[k] : `N'${patch[k]}'`}`).join(', ');
      const sql = `UPDATE PHIEU_THU SET ${setStr} WHERE MaPT = '${maPT}';`;
      return this.runTransaction(`Sửa phiếu thu ${maPT}`, sql, ctx => {
        const row = this.tables.PHIEU_THU.find(x => x.MaPT === maPT);
        if (!row) throw new RuleError('SQL', `Không tìm thấy phiếu thu ${maPT}.`);
        const old = deepClone(row);
        if (patch.NgayThu !== undefined) row.NgayThu = normDate(patch.NgayThu);
        if (patch.SoTien !== undefined) row.SoTien = Number(patch.SoTien);
        if (patch.HinhThucTT !== undefined) row.HinhThucTT = patch.HinhThucTT;
        if (patch.MaHD !== undefined) row.MaHD = patch.MaHD;
        if (patch.MaNV !== undefined) row.MaNV = patch.MaNV;
        this._trg_PhieuThu_KiemTra([row], [old], ctx, cols);
        return row;
      });
    }

    deletePhieuThu(maPT) {
      const sql = `DELETE FROM PHIEU_THU WHERE MaPT = '${maPT}';`;
      return this.runTransaction(`Xóa phiếu thu ${maPT}`, sql, ctx => {
        const idx = this.tables.PHIEU_THU.findIndex(x => x.MaPT === maPT);
        if (idx === -1) throw new RuleError('SQL', `Không tìm thấy phiếu thu ${maPT}.`);
        const [del] = this.tables.PHIEU_THU.splice(idx, 1);
        this._trg_PhieuThu_KiemTra([], [del], ctx);
        const delBT = this.tables.BUT_TOAN.filter(b => b.MaPT === maPT);
        this._internalDeleteButToan(delBT, ctx);
        return del;
      });
    }

    insertPhieuXuat(row) {
      const r = { MaPX: row.MaPX, NgayXuat: normDate(row.NgayXuat), MaHD: row.MaHD, MaNV: row.MaNV };
      const sql = `INSERT INTO PHIEU_XUAT VALUES ('${r.MaPX}', '${r.NgayXuat}', '${r.MaHD}', '${r.MaNV}');`;
      return this.runTransaction(`Lập phiếu xuất ${r.MaPX} (${r.MaHD})`, sql, ctx => {
        if (this.tables.PHIEU_XUAT.some(x => x.MaPX === r.MaPX)) throw new RuleError('PK', `Trùng MaPX ${r.MaPX}.`);
        if (r.NgayXuat > todayISO()) throw new RuleError('CHECK', 'NgayXuat không được sau ngày hiện tại.');
        if (!this.tables.HOA_DON.some(x => x.MaHD === r.MaHD)) throw new RuleError('FK', `MaHD ${r.MaHD} không tồn tại.`);
        if (!this.tables.NHAN_VIEN.some(x => x.MaNV === r.MaNV)) throw new RuleError('FK', `MaNV ${r.MaNV} không tồn tại.`);
        // R12: UNIQUE(MaHD)
        if (this.tables.PHIEU_XUAT.some(x => x.MaHD === r.MaHD)) {
          throw new RuleError('R12', `R12: Hóa đơn ${r.MaHD} đã có phiếu xuất kho (UNIQUE MaHD).`);
        }
        this.tables.PHIEU_XUAT.push(r);
        this._trg_PhieuXuat_KiemTra([r], [], ctx);
        return r;
      });
    }

    deletePhieuXuat(maPX) {
      const sql = `DELETE FROM PHIEU_XUAT WHERE MaPX = '${maPX}';`;
      return this.runTransaction(`Hủy phiếu xuất ${maPX}`, sql, ctx => {
        const idx = this.tables.PHIEU_XUAT.findIndex(x => x.MaPX === maPX);
        if (idx === -1) throw new RuleError('SQL', `Không tìm thấy phiếu xuất ${maPX}.`);
        const [del] = this.tables.PHIEU_XUAT.splice(idx, 1);
        this._trg_PhieuXuat_KiemTra([], [del], ctx);
        // ON DELETE CASCADE -> GIA_VON_XUAT & BUT_TOAN -> DINH_KHOAN
        this.tables.GIA_VON_XUAT = this.tables.GIA_VON_XUAT.filter(g => g.MaPX !== maPX);
        const delBT = this.tables.BUT_TOAN.filter(b => b.MaPX === maPX);
        this._internalDeleteButToan(delBT, ctx);
        return del;
      });
    }

    insertPhieuChi(row) {
      const r = {
        MaPC: row.MaPC,
        NgayChi: normDate(row.NgayChi),
        SoTien: Number(row.SoTien),
        HinhThucTT: row.HinhThucTT,
        LoaiChi: row.LoaiChi,
        MaPN: row.MaPN || null,
        MaTKChiPhi: row.MaTKChiPhi || null,
        DienGiai: row.DienGiai || null,
        MaNV: row.MaNV
      };
      const sql = `INSERT INTO PHIEU_CHI VALUES ('${r.MaPC}', '${r.NgayChi}', ${r.SoTien}, N'${r.HinhThucTT}', N'${r.LoaiChi}', ${r.MaPN ? `'${r.MaPN}'` : 'NULL'}, ${r.MaTKChiPhi ? `'${r.MaTKChiPhi}'` : 'NULL'}, N'${r.DienGiai || ''}', '${r.MaNV}');`;
      return this.runTransaction(`Lập phiếu chi ${r.MaPC} (${r.LoaiChi})`, sql, ctx => {
        if (this.tables.PHIEU_CHI.some(x => x.MaPC === r.MaPC)) throw new RuleError('PK', `Trùng MaPC ${r.MaPC}.`);
        if (r.NgayChi > todayISO()) throw new RuleError('CHECK', 'NgayChi không được sau ngày hiện tại.');
        if (!(r.SoTien > 0)) throw new RuleError('CHECK', 'SoTien phải > 0.');
        if (!['Tiền mặt', 'Chuyển khoản'].includes(r.HinhThucTT)) throw new RuleError('CHECK', 'HinhThucTT không hợp lệ.');
        // R14
        const okR14 =
          (r.LoaiChi === 'Trả NCC' && r.MaPN !== null && r.MaTKChiPhi === null) ||
          (r.LoaiChi === 'Chi phí' && r.MaPN === null && r.MaTKChiPhi !== null);
        if (!okR14) {
          throw new RuleError('R14', 'R14: Phiếu chi Trả NCC phải có MaPN và không có MaTKChiPhi; phiếu chi Chi phí thì ngược lại.');
        }
        if (r.MaPN && !this.tables.PHIEU_NHAP.some(x => x.MaPN === r.MaPN)) throw new RuleError('FK', `MaPN ${r.MaPN} không tồn tại.`);
        if (r.MaTKChiPhi && !this.tables.TAI_KHOAN.some(x => x.MaTK === r.MaTKChiPhi)) throw new RuleError('FK', `MaTKChiPhi ${r.MaTKChiPhi} không tồn tại.`);
        if (!this.tables.NHAN_VIEN.some(x => x.MaNV === r.MaNV)) throw new RuleError('FK', `MaNV ${r.MaNV} không tồn tại.`);

        this.tables.PHIEU_CHI.push(r);
        this._trg_PhieuChi_KiemTra([r], [], ctx);
        return r;
      });
    }

    deletePhieuChi(maPC) {
      const sql = `DELETE FROM PHIEU_CHI WHERE MaPC = '${maPC}';`;
      return this.runTransaction(`Xóa phiếu chi ${maPC}`, sql, ctx => {
        const idx = this.tables.PHIEU_CHI.findIndex(x => x.MaPC === maPC);
        if (idx === -1) throw new RuleError('SQL', `Không tìm thấy phiếu chi ${maPC}.`);
        const [del] = this.tables.PHIEU_CHI.splice(idx, 1);
        this._trg_PhieuChi_KiemTra([], [del], ctx);
        const delBT = this.tables.BUT_TOAN.filter(b => b.MaPC === maPC);
        this._internalDeleteButToan(delBT, ctx);
        return del;
      });
    }

    insertButToanThuCong(btData, dkRows) {
      const sql = `INSERT INTO BUT_TOAN (NgayHachToan, DienGiai, LoaiBT, MaNV) VALUES ('${normDate(btData.NgayHachToan)}', N'${btData.DienGiai || ''}', N'${btData.LoaiBT || 'Thủ công'}', '${btData.MaNV}');\nINSERT INTO DINH_KHOAN (MaBT, STT, MaTK, SoTienNo, SoTienCo, MaKH, MaNCC) VALUES ...;`;
      return this.runTransaction(`Ghi bút toán thủ công (${btData.DienGiai || 'Thủ công'})`, sql, ctx => {
        const bt = this._internalInsertButToan({
          NgayHachToan: btData.NgayHachToan,
          DienGiai: btData.DienGiai,
          LoaiBT: btData.LoaiBT || 'Thủ công',
          MaPN: btData.MaPN || null,
          MaPT: btData.MaPT || null,
          MaPX: btData.MaPX || null,
          MaPC: btData.MaPC || null,
          MaNV: btData.MaNV !== undefined ? btData.MaNV : null
        }, ctx);
        const withBT = dkRows.map((d, idx) => ({
          MaBT: bt.MaBT,
          STT: d.STT || idx + 1,
          MaTK: d.MaTK,
          SoTienNo: Number(d.SoTienNo) || 0,
          SoTienCo: Number(d.SoTienCo) || 0,
          MaKH: d.MaKH || null,
          MaNCC: d.MaNCC || null
        }));
        this._internalInsertDinhKhoanBatch(withBT, ctx);
        return { butToan: bt, dinhKhoan: withBT };
      });
    }

    insertButToanRaw(btData) {
      const sql = `INSERT INTO BUT_TOAN (NgayHachToan, DienGiai, LoaiBT, MaNV, MaPN) VALUES ('${normDate(btData.NgayHachToan)}', N'${btData.DienGiai || ''}', N'${btData.LoaiBT}', ${btData.MaNV ? `'${btData.MaNV}'` : 'NULL'}, ${btData.MaPN ? `'${btData.MaPN}'` : 'NULL'});`;
      return this.runTransaction(`Thêm bút toán (${btData.LoaiBT})`, sql, ctx => {
        return this._internalInsertButToan(btData, ctx);
      });
    }

    insertDinhKhoanRaw(row) {
      const sql = `INSERT INTO DINH_KHOAN VALUES (${row.MaBT}, ${row.STT}, '${row.MaTK}', ${row.SoTienNo}, ${row.SoTienCo}, ${row.MaKH ? `'${row.MaKH}'` : 'NULL'}, ${row.MaNCC ? `'${row.MaNCC}'` : 'NULL'});`;
      return this.runTransaction(`Thêm dòng định khoản vào BT #${row.MaBT}`, sql, ctx => {
        this._internalInsertDinhKhoanBatch([row], ctx);
        return row;
      });
    }

    updateDinhKhoan(predicateFn, patch, sqlLabel) {
      return this.runTransaction('Cập nhật DINH_KHOAN', sqlLabel || 'UPDATE DINH_KHOAN SET ...;', ctx => {
        const targets = this.tables.DINH_KHOAN.filter(predicateFn);
        if (targets.length === 0) throw new RuleError('SQL', 'Không tìm thấy dòng định khoản cần sửa.');
        const deleted = targets.map(t => deepClone(t));
        for (const t of targets) {
          Object.assign(t, patch);
          this._checkDinhKhoanRowConstraints(t, true);
        }
        this._trg_DinhKhoan_KiemTra(targets, deleted, ctx);
        return targets;
      });
    }

    deleteButToan(predicateFn, sqlLabel) {
      return this.runTransaction('Xóa bút toán', sqlLabel || 'DELETE FROM BUT_TOAN WHERE ...;', ctx => {
        const targets = this.tables.BUT_TOAN.filter(predicateFn);
        if (targets.length === 0) throw new RuleError('SQL', 'Không tìm thấy bút toán cần xóa.');
        this._internalDeleteButToan(targets, ctx);
        return targets;
      });
    }

    insertKyKeToan(row) {
      const r = {
        MaKy: row.MaKy,
        TuNgay: normDate(row.TuNgay),
        DenNgay: normDate(row.DenNgay),
        DaKhoaSo: Number(row.DaKhoaSo) || 0,
        NgayKhoaSo: normDate(row.NgayKhoaSo),
        MaNVKhoaSo: row.MaNVKhoaSo || null
      };
      const sql = `INSERT INTO KY_KE_TOAN VALUES ('${r.MaKy}', '${r.TuNgay}', '${r.DenNgay}', ${r.DaKhoaSo}, ${r.NgayKhoaSo ? `'${r.NgayKhoaSo}'` : 'NULL'}, ${r.MaNVKhoaSo ? `'${r.MaNVKhoaSo}'` : 'NULL'});`;
      return this.runTransaction(`Tạo kỳ kế toán ${r.MaKy}`, sql, ctx => {
        if (this.tables.KY_KE_TOAN.some(k => k.MaKy === r.MaKy)) throw new RuleError('PK', `Trùng MaKy ${r.MaKy}.`);
        if (r.DenNgay < r.TuNgay) throw new RuleError('CHECK', 'DenNgay phải >= TuNgay.');
        const okState = (r.DaKhoaSo === 0 && !r.NgayKhoaSo && !r.MaNVKhoaSo) || (r.DaKhoaSo === 1 && !!r.NgayKhoaSo && !!r.MaNVKhoaSo);
        if (!okState) throw new RuleError('CHECK', 'Trạng thái khóa sổ không nhất quán.');
        this.tables.KY_KE_TOAN.push(r);
        this._trg_KyKeToan_KiemTra([r], [], ctx);
        return r;
      });
    }

    updateKyKeToan(maKy, patch) {
      const cols = Object.keys(patch);
      const setStr = cols.map(k => `${k} = ${patch[k] === null ? 'NULL' : (typeof patch[k] === 'number' ? patch[k] : `'${patch[k]}'`)}`).join(', ');
      const sql = `UPDATE KY_KE_TOAN SET ${setStr} WHERE MaKy = '${maKy}';`;
      return this.runTransaction(`Cập nhật kỳ kế toán ${maKy}`, sql, ctx => {
        const ky = this.tables.KY_KE_TOAN.find(k => k.MaKy === maKy);
        if (!ky) throw new RuleError('SQL', `Không tìm thấy kỳ ${maKy}.`);
        const old = deepClone(ky);
        if (patch.TuNgay !== undefined) ky.TuNgay = normDate(patch.TuNgay);
        if (patch.DenNgay !== undefined) ky.DenNgay = normDate(patch.DenNgay);
        if (patch.DaKhoaSo !== undefined) ky.DaKhoaSo = Number(patch.DaKhoaSo);
        if (patch.NgayKhoaSo !== undefined) ky.NgayKhoaSo = normDate(patch.NgayKhoaSo);
        if (patch.MaNVKhoaSo !== undefined) ky.MaNVKhoaSo = patch.MaNVKhoaSo;
        const okState = (ky.DaKhoaSo === 0 && !ky.NgayKhoaSo && !ky.MaNVKhoaSo) || (ky.DaKhoaSo === 1 && !!ky.NgayKhoaSo && !!ky.MaNVKhoaSo);
        if (!okState) throw new RuleError('CHECK', 'Trạng thái khóa sổ không nhất quán.');
        this._trg_KyKeToan_KiemTra([ky], [old], ctx, cols);
        return ky;
      });
    }

    deleteKyKeToan(maKy) {
      const sql = `DELETE FROM KY_KE_TOAN WHERE MaKy = '${maKy}';`;
      return this.runTransaction(`Xóa kỳ kế toán ${maKy}`, sql, ctx => {
        const idx = this.tables.KY_KE_TOAN.findIndex(k => k.MaKy === maKy);
        if (idx === -1) throw new RuleError('SQL', `Không tìm thấy kỳ ${maKy}.`);
        const [del] = this.tables.KY_KE_TOAN.splice(idx, 1);
        this._trg_KyKeToan_KiemTra([], [del], ctx);
        return del;
      });
    }

    updateTaiKhoan(maTK, patch) {
      const cols = Object.keys(patch);
      const setStr = cols.map(k => `${k} = ${patch[k]}`).join(', ');
      const sql = `UPDATE TAI_KHOAN SET ${setStr} WHERE MaTK = '${maTK}';`;
      return this.runTransaction(`Cập nhật tài khoản ${maTK}`, sql, ctx => {
        const tk = this.tables.TAI_KHOAN.find(t => t.MaTK === maTK);
        if (!tk) throw new RuleError('SQL', `Không tìm thấy tài khoản ${maTK}.`);
        const old = deepClone(tk);
        if (patch.LaTKChiTiet !== undefined) tk.LaTKChiTiet = Number(patch.LaTKChiTiet);
        this._trg_TaiKhoan_KiemTra([tk], [old], ctx);
        return tk;
      });
    }

    updateKhuyenMai(maKM, patch) {
      const cols = Object.keys(patch);
      const setStr = cols.map(k => `${k} = N'${patch[k]}'`).join(', ');
      const sql = `UPDATE KHUYEN_MAI SET ${setStr} WHERE MaKM = '${maKM}';`;
      return this.runTransaction(`Cập nhật khuyến mãi ${maKM}`, sql, ctx => {
        const km = this.tables.KHUYEN_MAI.find(k => k.MaKM === maKM);
        if (!km) throw new RuleError('SQL', `Không tìm thấy khuyến mãi ${maKM}.`);
        const old = deepClone(km);
        if (patch.NgayBatDau !== undefined) km.NgayBatDau = normDate(patch.NgayBatDau);
        if (patch.NgayKetThuc !== undefined) km.NgayKetThuc = normDate(patch.NgayKetThuc);
        if (patch.HinhThuc !== undefined) km.HinhThuc = patch.HinhThuc;
        if (km.NgayKetThuc < km.NgayBatDau) throw new RuleError('CHECK', 'NgayKetThuc phải >= NgayBatDau.');
        this._trg_KhuyenMai_KiemTra([km], [old], ctx, cols);
        return km;
      });
    }

    /* =================================================================
       PHẦN 9. KHÔI PHỤC DỮ LIỆU MẪU (resetData) & KIỂM TRA CHÉO (selfCheck)
       ================================================================= */
    resetData() {
      const seed = global.QLBH_SEED;
      if (!seed) throw new Error('Thiếu QLBH_SEED từ data.js');

      this.tables = this._emptyTables();
      this.nextMaBT = 1;
      this.history = [];

      // Nạp 8 bảng danh mục
      for (const tbl of Object.keys(seed.danhMuc)) {
        this.tables[tbl] = deepClone(seed.danhMuc[tbl]);
      }

      // Chạy tuần tự toàn bộ giao dịch mẫu qua đúng trigger (giống file 03_QLBH_GiaDung_data_2.sql)
      const gd = seed.giaoDich;
      const mustOk = res => {
        if (!res.ok) throw new Error(`Lỗi nạp dữ liệu mẫu (${res.title}): ${res.error}`);
      };

      mustOk(this.insertButToanThuCong(gd.gopVon.butToan, gd.gopVon.dinhKhoan));
      for (const pn of gd.PHIEU_NHAP) mustOk(this.insertPhieuNhap(pn));
      for (const ctn of gd.CHI_TIET_NHAP) mustOk(this.insertChiTietNhap(ctn));
      for (const hd of gd.HOA_DON) mustOk(this.insertHoaDon(hd));
      for (const ctb of gd.CHI_TIET_BAN) mustOk(this.insertChiTietBan(ctb));
      for (const pt of gd.PHIEU_THU) mustOk(this.insertPhieuThu(pt));
      for (const px of gd.PHIEU_XUAT) mustOk(this.insertPhieuXuat(px));
      for (const pc of gd.PHIEU_CHI) mustOk(this.insertPhieuChi(pc));
      for (const ks of gd.khoaSo) mustOk(this.sp_KhoaSoKy(ks.MaKy, ks.MaNV));

      // Xóa log nạp mẫu để màn hình lịch sử gọn gàng khi mới mở trang
      this.history = [];
      return this.selfCheck();
    }

    selfCheck() {
      const kyCanKiem = [
        { MaKy: '202608', label: 'Tháng 8/2026', expected: { DoanhThu: 0, GiaVon: 0, ChiPhi: 8000000, LoiNhuan: -8000000 } },
        { MaKy: '202609', label: 'Tháng 9/2026', expected: { DoanhThu: 12346364, GiaVon: 11585000, ChiPhi: 8000000, LoiNhuan: -7238636 } },
        { MaKy: '202610', label: 'Tháng 10/2026', expected: { DoanhThu: 39166364, GiaVon: 39000000, ChiPhi: 10500000, LoiNhuan: -10333636 } }
      ];

      const results = kyCanKiem.map(item => {
        const ky = this.tables.KY_KE_TOAN.find(k => k.MaKy === item.MaKy);
        let doanhThu = 0;
        let giaVon = 0;
        let chiPhi = 0;

        if (ky) {
          for (const dk of this.tables.DINH_KHOAN) {
            const bt = this.tables.BUT_TOAN.find(b => b.MaBT === dk.MaBT);
            if (!bt || bt.LoaiBT === 'Kết chuyển') continue;
            if (bt.NgayHachToan < ky.TuNgay || bt.NgayHachToan > ky.DenNgay) continue;

            if (dk.MaTK === '5111') doanhThu += dk.SoTienCo - dk.SoTienNo;
            else if (dk.MaTK === '632') giaVon += dk.SoTienNo - dk.SoTienCo;
            else if (dk.MaTK === '641' || dk.MaTK === '642') chiPhi += dk.SoTienNo - dk.SoTienCo;
          }
        }

        const loiNhuan = doanhThu - giaVon - chiPhi;
        const actual = { DoanhThu: doanhThu, GiaVon: giaVon, ChiPhi: chiPhi, LoiNhuan: loiNhuan };
        const matched =
          actual.DoanhThu === item.expected.DoanhThu &&
          actual.GiaVon === item.expected.GiaVon &&
          actual.ChiPhi === item.expected.ChiPhi &&
          actual.LoiNhuan === item.expected.LoiNhuan;

        return { MaKy: item.MaKy, label: item.label, actual, expected: item.expected, matched };
      });

      return {
        allMatched: results.every(r => r.matched),
        periods: results
      };
    }
  }

  global.QLBHEngine = QLBHEngine;
})(window);