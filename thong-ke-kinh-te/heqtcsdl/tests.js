/* =====================================================================
   tests.js - Module độc lập bổ sung Tab "Kịch bản test" (File 04)
   Không sửa bất kỳ file cũ nào (index.html, style.css, data.js, engine.js, app.js).
   Chỉ cần thêm <script src="tests.js"></script> ngay sau app.js trong index.html.
   ===================================================================== */
(function () {
  'use strict';

  if (!window.QLBHEngine) {
    console.error('tests.js: Không tìm thấy window.QLBHEngine. Hãy nạp engine.js trước.');
    return;
  }

  // Instance độc lập để chạy kiểm thử sạch theo dữ liệu mẫu file 03
  const testEngine = new window.QLBHEngine();
  const testResults = {};
  let isTabActive = false;

  /* -------------------------------------------------------------------
     Tiện ích
     ------------------------------------------------------------------- */
  function $(id) {
    return document.getElementById(id);
  }

  function esc(val) {
    if (val === null || val === undefined) return '<span style="color:#94a3b8">NULL</span>';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmt(n) {
    return (Number(n) || 0).toLocaleString('vi-VN');
  }

  function injectStyles() {
    if ($('tests-module-style')) return;
    const style = document.createElement('style');
    style.id = 'tests-module-style';
    style.textContent = `
      .tmod-bar { display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; width:100%; }
      .tmod-summary { padding:8px 12px; border-radius:8px; font-weight:700; font-size:0.94rem; border:1.5px solid #cbd5e1; background:#f8fafc; color:#0f172a; }
      .tmod-summary.ok { background:#dcfce7; border-color:#15803d; color:#14532d; }
      .tmod-summary.err { background:#fee2e2; border-color:#b91c1c; color:#7f1d1d; }
      .tmod-wrap { padding:10px; background:#ffffff; }
      .tmod-group { margin:12px 0 8px; padding:6px 10px; background:#1e293b; color:#ffffff; border-radius:6px; font-weight:700; font-size:0.92rem; }
      .tmod-group:first-child { margin-top:0; }
      .tmod-card { border:1.5px solid #cbd5e1; border-radius:8px; padding:10px 12px; margin-bottom:8px; background:#ffffff; }
      .tmod-card.pass { border-color:#15803d; background:#f0fdf4; }
      .tmod-card.fail { border-color:#b91c1c; background:#fef2f2; }
      .tmod-head { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }
      .tmod-title { font-weight:700; font-size:0.94rem; color:#0f172a; }
      .tmod-sql { margin:6px 0 8px; padding:6px 8px; background:#f1f5f9; border-radius:5px; font-size:0.84rem; color:#0f172a; word-break:break-word; }
      .tmod-compare { display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:0.88rem; }
      .tmod-box { padding:6px 9px; border-radius:6px; background:#ffffff; border:1px solid #cbd5e1; }
      .tmod-box strong { display:block; font-size:0.8rem; color:#475569; margin-bottom:2px; }
      .tmod-card.pass .tmod-actual { border-color:#15803d; color:#14532d; font-weight:700; }
      .tmod-card.fail .tmod-actual { border-color:#b91c1c; color:#7f1d1d; font-weight:700; }
      @media (max-width: 640px) { .tmod-compare { grid-template-columns:1fr; } }
    `;
    document.head.appendChild(style);
  }

  /* -------------------------------------------------------------------
     Hiển thị log & kết quả giao dịch vào khung Backend Trace có sẵn
     (dùng đúng các id trong index.html lượt 2)
     ------------------------------------------------------------------- */
  function buildSimpleTable(cols, rows) {
    if (!rows || rows.length === 0) return '<p class="hint" style="padding:10px">Không có dữ liệu.</p>';
    const thead = '<tr>' + cols.map(c => `<th>${esc(c)}</th>`).join('') + '</tr>';
    const tbody = rows.map(r =>
      '<tr>' + cols.map(c => `<td>${typeof r[c] === 'number' ? fmt(r[c]) : esc(r[c])}</td>`).join('') + '</tr>'
    ).join('');
    return `<table class="data-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;
  }

  function renderToBackendTrace(res) {
    const badge = $('tx-status-badge');
    const titleEl = $('trace-title');
    const sqlEl = $('trace-sql');
    const stepsEl = $('trace-steps');
    const alertEl = $('trace-alert');
    const counterEl = $('trace-counter');
    const cursorWrap = $('trace-cursor-wrap');
    const cursorTable = $('trace-cursor-table');
    const trigWrap = $('trace-trigger-sql-wrap');
    const trigBody = $('trace-trigger-sql');

    if (!badge || !titleEl || !sqlEl || !stepsEl || !alertEl) return;

    const logs = res.logs || [];
    titleEl.textContent = `[Kịch bản test] ${res.title}`;
    sqlEl.textContent = res.sql || '';
    if (counterEl) counterEl.textContent = `Bước ${logs.length} / ${logs.length}`;

    if ($('btn-step-prev')) $('btn-step-prev').disabled = true;
    if ($('btn-step-next')) $('btn-step-next').disabled = true;
    if ($('btn-step-all')) $('btn-step-all').disabled = true;

    badge.textContent = res.ok ? 'COMMIT' : `ROLLBACK (${res.rule || 'LỖI'})`;
    badge.className = 'badge ' + (res.ok ? 'badge-commit' : 'badge-rollback');

    stepsEl.innerHTML = logs.map((log, idx) => {
      const isCurr = idx === logs.length - 1 ? ' current' : '';
      const ruleHtml = log.rule ? `<span class="rule-pill">${esc(log.rule)}</span>` : '';
      return `
        <li class="step-item ${esc(log.type)}${isCurr}">
          <span class="step-num">${log.step}</span>
          <div>
            <span class="step-src">[${esc(log.source)}]</span>
            ${ruleHtml}
            <span>${esc(log.message)}</span>
          </div>
        </li>
      `;
    }).join('');

    if (res.ok) {
      const extraMsg = res.messages && res.messages.length
        ? '<br><small>' + res.messages.map(esc).join('<br>') + '</small>'
        : '';
      alertEl.className = 'trace-alert ok';
      alertEl.innerHTML = `✓ COMMIT — Giao dịch thành công.${extraMsg}`;
    } else {
      alertEl.className = 'trace-alert err';
      alertEl.innerHTML = `✗ RAISERROR [${esc(res.rule || 'SQL')}] — ${esc(res.error)}<br><small>Giao dịch đã ROLLBACK, dữ liệu được hoàn nguyên.</small>`;
    }

    if (cursorWrap && cursorTable) {
      if (res.cursorSteps && res.cursorSteps.length > 0) {
        cursorWrap.classList.remove('hidden');
        const cols = Object.keys(res.cursorSteps[0]).filter(k => k !== 'chiTietGiaVon');
        cursorTable.innerHTML = buildSimpleTable(cols, res.cursorSteps);
      } else {
        cursorWrap.classList.add('hidden');
      }
    }

    if (trigWrap && trigBody) {
      if (res.triggerSqls && res.triggerSqls.length > 0) {
        trigWrap.classList.remove('hidden');
        trigBody.innerHTML = res.triggerSqls.map(t => `
          <div class="trigger-code-block">
            <h5>${esc(t.name)}</h5>
            <pre class="sql-box">${esc(t.code)}</pre>
          </div>
        `).join('');
      } else {
        trigWrap.classList.add('hidden');
      }
    }
  }

  function makeQueryResult(title, sql, summaryText, sqlKey = null) {
    const triggerSqls = [];
    if (sqlKey && testEngine.sqlSnippets && testEngine.sqlSnippets[sqlKey]) {
      triggerSqls.push({ name: sqlKey, code: testEngine.sqlSnippets[sqlKey] });
    }
    return {
      ok: true,
      status: 'COMMIT',
      title,
      sql,
      logs: [
        { step: 1, source: 'ENGINE', type: 'info', message: `Thực thi câu lệnh: ${title}`, rule: null },
        { step: 2, source: 'RESULT', type: 'commit', message: summaryText, rule: null }
      ],
      triggerSqls,
      cursorSteps: [],
      messages: [summaryText]
    };
  }

  /* -------------------------------------------------------------------
     DANH SÁCH ĐẦY ĐỦ 50 KỊCH BẢN TỪ 04_QLBH_GiaDung_test_2.sql
     ------------------------------------------------------------------- */
  const SCENARIOS = [
    // ==================== 1. XEM KẾT QUẢ ====================
    {
      id: 'T01', group: '1. Xem kết quả (Views, CĐPS, Bút toán PX010)',
      name: 'Xem tồn kho (vw_TonKho)',
      sql: 'SELECT * FROM vw_TonKho;',
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — 15 sản phẩm (SP001 tồn 12, có thể bán 12)',
      run(eng) {
        const rows = eng.vw_TonKho();
        const sp1 = rows.find(r => r.MaSP === 'SP001');
        return makeQueryResult(
          this.name, this.sql,
          `Trả về ${rows.length} sản phẩm. SP001: Nhập ${sp1.TongNhap}, Đã xuất ${sp1.TongDaXuat}, Tồn ${sp1.TonKho}, Có thể bán ${sp1.CoTheBan}, Giá trị tồn ${fmt(sp1.GiaTriTon)}đ.`,
          'vw_TonKho'
        );
      }
    },
    {
      id: 'T02', group: '1. Xem kết quả (Views, CĐPS, Bút toán PX010)',
      name: 'Xem công nợ khách hàng (vw_CongNoKhachHang)',
      sql: 'SELECT * FROM vw_CongNoKhachHang;',
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — KH09 còn phải thu = -3.000.000đ (đặt cọc HD010)',
      run(eng) {
        const rows = eng.vw_CongNoKhachHang();
        const kh09 = rows.find(r => r.MaKH === 'KH09');
        return makeQueryResult(
          this.name, this.sql,
          `Trả về ${rows.length} khách hàng. KH09: ConPhaiThu = ${fmt(kh09 ? kh09.ConPhaiThu : 0)}đ (khách trả trước).`,
          'vw_CongNoKhachHang'
        );
      }
    },
    {
      id: 'T03', group: '1. Xem kết quả (Views, CĐPS, Bút toán PX010)',
      name: 'Xem công nợ nhà cung cấp (vw_CongNoNhaCungCap)',
      sql: 'SELECT * FROM vw_CongNoNhaCungCap;',
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — NCC01, NCC05, NCC06 còn nợ (PN008, PN009, PN010)',
      run(eng) {
        const rows = eng.vw_CongNoNhaCungCap();
        const conNo = rows.filter(r => r.ConPhaiTra > 0).map(r => `${r.MaNCC}: ${fmt(r.ConPhaiTra)}đ`).join('; ');
        return makeQueryResult(this.name, this.sql, `Các NCC còn nợ: ${conNo}.`, 'vw_CongNoNhaCungCap');
      }
    },
    {
      id: 'T04', group: '1. Xem kết quả (Views, CĐPS, Bút toán PX010)',
      name: 'Bảng cân đối số phát sinh tháng 10',
      sql: "EXEC sp_BangCanDoiPhatSinh @MaKy = '202610';",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — Tổng PS Nợ = Tổng PS Có, Tổng Dư Nợ CK = Dư Có CK',
      run(eng) {
        const rows = eng.sp_BangCanDoiPhatSinh('202610');
        const psNo = rows.reduce((s, r) => s + r.PhatSinhNo, 0);
        const psCo = rows.reduce((s, r) => s + r.PhatSinhCo, 0);
        const ckNo = rows.reduce((s, r) => s + r.DuNoCuoiKy, 0);
        const ckCo = rows.reduce((s, r) => s + r.DuCoCuoiKy, 0);
        return makeQueryResult(
          this.name, this.sql,
          `Kỳ 202610 (${rows.length} TK): PS Nợ = PS Có = ${fmt(psNo)}đ (${psNo === psCo ? 'Cân' : 'Lệch'}); Dư CK Nợ = Có = ${fmt(ckNo)}đ (${ckNo === ckCo ? 'Cân' : 'Lệch'}).`,
          'sp_BangCanDoiPhatSinh'
        );
      }
    },
    {
      id: 'T05', group: '1. Xem kết quả (Views, CĐPS, Bút toán PX010)',
      name: 'Xem bút toán giao hàng PX010 (HD011: doanh thu & giá vốn)',
      sql: "SELECT bt.MaBT, bt.NgayHachToan, bt.DienGiai, dk.STT, dk.MaTK, dk.SoTienNo, dk.SoTienCo, dk.MaKH, dk.MaNCC FROM BUT_TOAN bt JOIN DINH_KHOAN dk ON dk.MaBT = bt.MaBT WHERE bt.MaPX = 'PX010' ORDER BY dk.STT;",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — 5 dòng định khoản (131/5111/3331 và 632/156)',
      run(eng) {
        const bt = eng.tables.BUT_TOAN.find(b => b.MaPX === 'PX010');
        const dks = bt ? eng.tables.DINH_KHOAN.filter(d => d.MaBT === bt.MaBT).sort((a, b) => a.STT - b.STT) : [];
        const desc = dks.map(d => `TK ${d.MaTK} (${d.SoTienNo > 0 ? 'Nợ ' + fmt(d.SoTienNo) : 'Có ' + fmt(d.SoTienCo)})`).join('; ');
        return makeQueryResult(this.name, this.sql, `MaBT #${bt ? bt.MaBT : '?'} (${dks.length} dòng): ${desc}.`);
      }
    },
    {
      id: 'T06', group: '1. Xem kết quả (Views, CĐPS, Bút toán PX010)',
      name: 'Xem giá vốn bình quân 2 tủ lạnh SP001 ở PX010',
      sql: "SELECT * FROM GIA_VON_XUAT WHERE MaPX = 'PX010';",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — GiaVon = 11.164.286đ (bình quân 9 cái 5,6tr + 5 cái 5,55tr)',
      run(eng) {
        const g = eng.tables.GIA_VON_XUAT.find(x => x.MaPX === 'PX010' && x.MaSP === 'SP001');
        return makeQueryResult(this.name, this.sql, `PX010 · SP001: GiaVon = ${fmt(g ? g.GiaVon : 0)}đ.`);
      }
    },

    // ==================== 2. BÁN HÀNG, KHO, KHUYẾN MÃI ====================
    {
      id: 'T07', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R1 hợp lệ: bán 1 SP009 cho HD010 (rồi xóa dòng test)',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP009', 1, 0, 1790000, 10, NULL); -- + DELETE dọn",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — Hợp lệ (SP009 còn tồn)',
      run(eng) {
        const res = eng.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1790000, ThueSuat: 10, MaKM: null });
        if (res.ok) eng.deleteChiTietBan('HD010', 'SP009');
        return res;
      }
    },
    {
      id: 'T08', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R1 lỗi: bán 1 SP013 khi chưa có hàng trong kho',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP013', 1, 0, 690000, 10, NULL);",
      needReset: true,
      expectOk: false,
      expectRule: 'R1',
      expectText: 'ROLLBACK [R1] — SP013 chưa có hàng (CoTheBan = 0)',
      run(eng) {
        return eng.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP013', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 690000, ThueSuat: 10, MaKM: null });
      }
    },
    {
      id: 'T09', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R1 phía nhập: nhập 2 SP013, bán 2, sửa giảm số lượng nhập xuống 1',
      sql: "INSERT PN011 -> INSERT CTN (SP013, 2) -> INSERT CTB (HD010, SP013, 2) -> UPDATE CHI_TIET_NHAP SET SoLuongNhap = 1 -> dọn",
      needReset: true,
      expectOk: false,
      expectRule: 'R1',
      expectText: 'ROLLBACK [R1] — Đã bán 2, không thể giảm nhập xuống 1',
      run(eng) {
        eng.insertPhieuNhap({ MaPN: 'PN011', NgayNhap: '2026-12-10', SoHoaDonNCC: '0009999', MaNV: 'NV07', MaNCC: 'NCC08' });
        eng.insertChiTietNhap({ MaPN: 'PN011', MaSP: 'SP013', SoLuongNhap: 2, DonGiaNhap: 480000, ThueSuat: 10 });
        eng.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP013', SoLuongBan: 2, SoLuongTang: 0, DonGiaBan: 690000, ThueSuat: 10, MaKM: null });
        const res = eng.updateChiTietNhap('PN011', 'SP013', { SoLuongNhap: 1 });
        eng.deleteChiTietBan('HD010', 'SP013');
        eng.deletePhieuNhap('PN011');
        return res;
      }
    },
    {
      id: 'T10', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R2 lỗi: xóa dòng chi tiết duy nhất của phiếu nhập PN010',
      sql: "DELETE FROM CHI_TIET_NHAP WHERE MaPN = 'PN010';",
      needReset: true,
      expectOk: false,
      expectRule: 'R2',
      expectText: 'ROLLBACK [R2] — Phiếu nhập phải còn ít nhất 1 dòng',
      run(eng) {
        return eng.deleteChiTietNhap('PN010', null);
      }
    },
    {
      id: 'T11', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R3 lỗi: NV02 (Bán hàng) lập Phiếu thu PT013',
      sql: "INSERT INTO PHIEU_THU VALUES ('PT013', '2026/12/10', 1000000, N'Tiền mặt', 'HD010', 'NV02');",
      needReset: true,
      expectOk: false,
      expectRule: 'R3',
      expectText: 'ROLLBACK [R3] — Phiếu thu chỉ do Thu ngân/Quản lý lập',
      run(eng) {
        return eng.insertPhieuThu({ MaPT: 'PT013', NgayThu: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV02' });
      }
    },
    {
      id: 'T12', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R4 lỗi: bán SP008 giá 1.200.000đ (< niêm yết 1.590.000đ) không có MaKM',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP008', 1, 0, 1200000, 10, NULL);",
      needReset: true,
      expectOk: false,
      expectRule: 'R4',
      expectText: 'ROLLBACK [R4] — Dưới giá niêm yết phải gắn mã KM',
      run(eng) {
        return eng.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP008', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1200000, ThueSuat: 10, MaKM: null });
      }
    },
    {
      id: 'T13', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R5 lỗi: HD010 (12/11) áp dụng KM01 (tháng 9)',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP001', 1, 0, 6291000, 10, 'KM01');",
      needReset: true,
      expectOk: false,
      expectRule: 'R5',
      expectText: 'ROLLBACK [R5] — Ngày bán nằm ngoài thời gian KM',
      run(eng) {
        return eng.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP001', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 6291000, ThueSuat: 10, MaKM: 'KM01' });
      }
    },
    {
      id: 'T14', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R6 hợp lệ: tặng 1 SP015 theo KM09 (Tặng kèm) rồi xóa dòng test',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP015', 0, 1, 0, 10, 'KM09'); -- + DELETE dọn",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — Hợp lệ (KM09 là Tặng kèm, còn hiệu lực)',
      run(eng) {
        const res = eng.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP015', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 0, ThueSuat: 10, MaKM: 'KM09' });
        if (res.ok) eng.deleteChiTietBan('HD010', 'SP015');
        return res;
      }
    },
    {
      id: 'T15', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R6 lỗi: tặng 1 SP014 nhưng không gắn mã khuyến mãi',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP014', 0, 1, 0, 10, NULL);",
      needReset: true,
      expectOk: false,
      expectRule: 'R6',
      expectText: 'ROLLBACK [R6] — Hàng tặng phải gắn KM hình thức Tặng kèm',
      run(eng) {
        return eng.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 0, ThueSuat: 10, MaKM: null });
      }
    },
    {
      id: 'T16', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R7 lỗi: dòng chỉ có hàng tặng (SL bán = 0) nhưng đơn giá = 50.000đ',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP014', 0, 1, 50000, 10, 'KM09');",
      needReset: true,
      expectOk: false,
      expectRule: 'R7',
      expectText: 'ROLLBACK [R7] — CHECK hàng tặng phải có đơn giá = 0',
      run(eng) {
        return eng.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 50000, ThueSuat: 10, MaKM: 'KM09' });
      }
    },

    // ==================== 3. THU TIỀN, XUẤT KHO ====================
    {
      id: 'T17', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R8 lỗi: thu tiền ngày 01/11 trước ngày bán HD010 (12/11)',
      sql: "INSERT INTO PHIEU_THU VALUES ('PT013', '2026/11/01', 1000000, N'Tiền mặt', 'HD010', 'NV05');",
      needReset: true,
      expectOk: false,
      expectRule: 'R8',
      expectText: 'ROLLBACK [R8] — Ngày thu tiền trước ngày bán',
      run(eng) {
        return eng.insertPhieuThu({ MaPT: 'PT013', NgayThu: '2026-11-01', SoTien: 1000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV05' });
      }
    },
    {
      id: 'T18', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R9 lỗi: thu 20.000.000đ vượt tổng tiền HD010 (12.990.000đ)',
      sql: "INSERT INTO PHIEU_THU VALUES ('PT013', '2026/12/10', 20000000, N'Tiền mặt', 'HD010', 'NV05');",
      needReset: true,
      expectOk: false,
      expectRule: 'R9',
      expectText: 'ROLLBACK [R9] — Tổng tiền đã thu vượt tổng hóa đơn',
      run(eng) {
        return eng.insertPhieuThu({ MaPT: 'PT013', NgayThu: '2026-12-10', SoTien: 20000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV05' });
      }
    },
    {
      id: 'T19', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R10 lỗi: lập HD012 ngày 10/12 nhưng xuất kho ngày 01/12',
      sql: "INSERT HD012 ('2026/12/10') -> CTB SP009 -> INSERT PX011 ('2026/12/01', 'HD012') -> dọn",
      needReset: true,
      expectOk: false,
      expectRule: 'R10',
      expectText: 'ROLLBACK [R10] — Ngày xuất kho trước ngày bán',
      run(eng) {
        eng.insertHoaDon({ MaHD: 'HD012', NgayBan: '2026-12-10', MaNV: 'NV02', MaKH: 'KH02' });
        eng.insertChiTietBan({ MaHD: 'HD012', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1790000, ThueSuat: 10, MaKM: null });
        const res = eng.insertPhieuXuat({ MaPX: 'PX011', NgayXuat: '2026-12-01', MaHD: 'HD012', MaNV: 'NV07' });
        eng.deleteHoaDon('HD012');
        return res;
      }
    },
    {
      id: 'T20', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R11 lỗi: xuất kho HD010 khi mới đặt cọc 3.000.000đ',
      sql: "INSERT INTO PHIEU_XUAT VALUES ('PX011', '2026/12/10', 'HD010', 'NV07');",
      needReset: true,
      expectOk: false,
      expectRule: 'R11',
      expectText: 'ROLLBACK [R11] — Hóa đơn chưa thu đủ tiền',
      run(eng) {
        return eng.insertPhieuXuat({ MaPX: 'PX011', NgayXuat: '2026-12-10', MaHD: 'HD010', MaNV: 'NV07' });
      }
    },
    {
      id: 'T21', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R11 hợp lệ: thu nốt 9.990.000đ (PT013) -> xuất kho PX011 -> hủy dọn',
      sql: "INSERT PT013 (9.990.000) -> INSERT PX011 (HD010) -> DELETE PX011 -> DELETE PT013",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — Ghi nhận doanh thu, giá vốn HD010 (rồi hủy dọn)',
      run(eng) {
        eng.insertPhieuThu({ MaPT: 'PT013', NgayThu: '2026-12-10', SoTien: 9990000, HinhThucTT: 'Chuyển khoản', MaHD: 'HD010', MaNV: 'NV05' });
        const res = eng.insertPhieuXuat({ MaPX: 'PX011', NgayXuat: '2026-12-10', MaHD: 'HD010', MaNV: 'NV07' });
        if (res.ok) eng.deletePhieuXuat('PX011');
        eng.deletePhieuThu('PT013');
        return res;
      }
    },
    {
      id: 'T22', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R12 lỗi: lập phiếu xuất thứ 2 cho HD001 đã xuất kho',
      sql: "INSERT INTO PHIEU_XUAT VALUES ('PX011', '2026/12/10', 'HD001', 'NV07');",
      needReset: true,
      expectOk: false,
      expectRule: 'R12',
      expectText: 'ROLLBACK [R12] — UNIQUE MaHD trên PHIEU_XUAT',
      run(eng) {
        return eng.insertPhieuXuat({ MaPX: 'PX011', NgayXuat: '2026-12-10', MaHD: 'HD001', MaNV: 'NV07' });
      }
    },
    {
      id: 'T23', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R13 lỗi: thêm chi tiết bán vào HD011 đã xuất kho',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD011', 'SP009', 1, 0, 1790000, 10, NULL);",
      needReset: true,
      expectOk: false,
      expectRule: 'R13',
      expectText: 'ROLLBACK [R13] — Hóa đơn đã xuất kho, không đổi CTB',
      run(eng) {
        return eng.insertChiTietBan({ MaHD: 'HD011', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1790000, ThueSuat: 10, MaKM: null });
      }
    },
    {
      id: 'T24', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R13 lỗi: xóa phiếu thu PT012 của HD011 đã xuất kho',
      sql: "DELETE FROM PHIEU_THU WHERE MaPT = 'PT012';",
      needReset: true,
      expectOk: false,
      expectRule: 'R13',
      expectText: 'ROLLBACK [R13] — Hóa đơn đã xuất kho, không xóa PT',
      run(eng) {
        return eng.deletePhieuThu('PT012');
      }
    },
    {
      id: 'T25', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R25 lỗi: hủy phiếu xuất PX009 (không phải phiếu xuất gần nhất)',
      sql: "DELETE FROM PHIEU_XUAT WHERE MaPX = 'PX009';",
      needReset: true,
      expectOk: false,
      expectRule: 'R25',
      expectText: 'ROLLBACK [R25] — Chỉ được hủy phiếu xuất gần nhất (PX010)',
      run(eng) {
        return eng.deletePhieuXuat('PX009');
      }
    },
    {
      id: 'T26', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'R1 phía xuất kho: nhập ngày 10/12, bán 01/12, xuất ngày 05/12',
      sql: "PN012 (10/12, 2 SP013) -> HD013 (01/12) -> PT014 -> PX012 (05/12) -> dọn",
      needReset: true,
      expectOk: false,
      expectRule: 'R1',
      expectText: 'ROLLBACK [R1] — Tồn kho tính đến ngày 05/12 không đủ',
      run(eng) {
        eng.insertPhieuNhap({ MaPN: 'PN012', NgayNhap: '2026-12-10', SoHoaDonNCC: '0009998', MaNV: 'NV07', MaNCC: 'NCC08' });
        eng.insertChiTietNhap({ MaPN: 'PN012', MaSP: 'SP013', SoLuongNhap: 2, DonGiaNhap: 480000, ThueSuat: 10 });
        eng.insertHoaDon({ MaHD: 'HD013', NgayBan: '2026-12-01', MaNV: 'NV02', MaKH: 'KH02' });
        eng.insertChiTietBan({ MaHD: 'HD013', MaSP: 'SP013', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 690000, ThueSuat: 10, MaKM: null });
        eng.insertPhieuThu({ MaPT: 'PT014', NgayThu: '2026-12-01', SoTien: 690000, HinhThucTT: 'Tiền mặt', MaHD: 'HD013', MaNV: 'NV05' });
        const res = eng.insertPhieuXuat({ MaPX: 'PX012', NgayXuat: '2026-12-05', MaHD: 'HD013', MaNV: 'NV07' });
        eng.deletePhieuThu('PT014');
        eng.deleteHoaDon('HD013');
        eng.deletePhieuNhap('PN012');
        return res;
      }
    },
    {
      id: 'T27', group: '3. Thu tiền, Xuất kho (R8–R13, R25, R1 xuất, MERGE)',
      name: 'MERGE sửa phiếu thu tiền mặt PT011 -> Chuyển khoản -> trả lại',
      sql: "UPDATE PHIEU_THU SET HinhThucTT = N'Chuyển khoản' WHERE MaPT = 'PT011'; -- + trả lại Tiền mặt",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — Đổi Nợ 111 thành Nợ 112 bằng MERGE, không báo R26 oan',
      run(eng) {
        const res = eng.updatePhieuThu('PT011', { HinhThucTT: 'Chuyển khoản' });
        if (res.ok) eng.updatePhieuThu('PT011', { HinhThucTT: 'Tiền mặt' });
        return res;
      }
    },

    // ==================== 4. MUA HÀNG, CÔNG NỢ ====================
    {
      id: 'T28', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R14 lỗi: Phiếu chi Chi phí nhưng lại gắn MaPN = PN010',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 1000000, N'Tiền mặt', N'Chi phí', 'PN010', NULL, N'Sai loại chi', 'NV11');",
      needReset: true,
      expectOk: false,
      expectRule: 'R14',
      expectText: 'ROLLBACK [R14] — CHECK loại chi (Chi phí không gắn MaPN)',
      run(eng) {
        return eng.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Sai loại chi', MaNV: 'NV11' });
      }
    },
    {
      id: 'T29', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R15 lỗi: Phiếu chi Chi phí hạch toán vào TK 632',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 1000000, N'Tiền mặt', N'Chi phí', NULL, '632', N'Sai tài khoản', 'NV11');",
      needReset: true,
      expectOk: false,
      expectRule: 'R15',
      expectText: 'ROLLBACK [R15] — TK chi phí phải thuộc nhóm 641/642',
      run(eng) {
        return eng.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '632', DienGiai: 'Sai tài khoản', MaNV: 'NV11' });
      }
    },
    {
      id: 'T30', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R16 lỗi: trả NCC ngày 01/11 trước ngày nhập PN010 (03/11)',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/11/01', 1000000, N'Chuyển khoản', N'Trả NCC', 'PN010', NULL, N'Trả trước ngày nhập', 'NV11');",
      needReset: true,
      expectOk: false,
      expectRule: 'R16',
      expectText: 'ROLLBACK [R16] — Ngày trả tiền trước ngày nhập hàng',
      run(eng) {
        return eng.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-11-01', SoTien: 1000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Trả trước ngày nhập', MaNV: 'NV11' });
      }
    },
    {
      id: 'T31', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R17 lỗi: trả 40.000.000đ vượt giá trị PN010 (30.525.000đ)',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 40000000, N'Chuyển khoản', N'Trả NCC', 'PN010', NULL, N'Trả quá', 'NV11');",
      needReset: true,
      expectOk: false,
      expectRule: 'R17',
      expectText: 'ROLLBACK [R17] — Tổng trả vượt giá trị phiếu nhập',
      run(eng) {
        return eng.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 40000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Trả quá', MaNV: 'NV11' });
      }
    },
    {
      id: 'T32', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R17 hợp lệ: trả đủ 30.525.000đ cho PN010 rồi xóa phiếu chi test',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 30525000, N'Chuyển khoản', N'Trả NCC', 'PN010', NULL, N'Trả đủ PN010', 'NV11'); -- + DELETE dọn",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — Trả đủ PN010 hợp lệ',
      run(eng) {
        const res = eng.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 30525000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Trả đủ PN010', MaNV: 'NV11' });
        if (res.ok) eng.deletePhieuChi('PC015');
        return res;
      }
    },
    {
      id: 'T33', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R26 lỗi: chi tiền mặt 60.000.000đ vượt số dư quỹ 111',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 60000000, N'Tiền mặt', N'Chi phí', NULL, '642', N'Chi vượt quỹ', 'NV11');",
      needReset: true,
      expectOk: false,
      expectRule: 'R26',
      expectText: 'ROLLBACK [R26] — Không đủ tiền mặt trong quỹ (TK 111)',
      run(eng) {
        return eng.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 60000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '642', DienGiai: 'Chi vượt quỹ', MaNV: 'NV11' });
      }
    },

    // ==================== 5. KẾ TOÁN ====================
    {
      id: 'T34', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R18 lỗi: bút toán thủ công không cân (Nợ 642: 1tr / Có 111: 900k)',
      sql: "INSERT BUT_TOAN ('Thủ công') + DINH_KHOAN (642 Nợ 1.000.000, 111 Có 900.000);",
      needReset: true,
      expectOk: false,
      expectRule: 'R18',
      expectText: 'ROLLBACK [R18] — Bút toán không cân (tổng Nợ <> tổng Có)',
      run(eng) {
        return eng.insertButToanThuCong(
          { NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Thủ công', MaNV: 'NV11' },
          [
            { STT: 1, MaTK: '642', SoTienNo: 1000000, SoTienCo: 0 },
            { STT: 2, MaTK: '111', SoTienNo: 0, SoTienCo: 900000 }
          ]
        );
      }
    },
    {
      id: 'T35', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R20 lỗi: hạch toán vào tài khoản tổng hợp 511',
      sql: "INSERT BUT_TOAN ('Thủ công') + DINH_KHOAN (111 Nợ 500.000, 511 Có 500.000);",
      needReset: true,
      expectOk: false,
      expectRule: 'R20',
      expectText: 'ROLLBACK [R20] — Chỉ hạch toán vào tài khoản chi tiết',
      run(eng) {
        return eng.insertButToanThuCong(
          { NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Thủ công', MaNV: 'NV11' },
          [
            { STT: 1, MaTK: '111', SoTienNo: 500000, SoTienCo: 0 },
            { STT: 2, MaTK: '511', SoTienNo: 0, SoTienCo: 500000 }
          ]
        );
      }
    },
    {
      id: 'T36', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R28 lỗi: ghi vào TK 131 nhưng không có MaKH',
      sql: "INSERT BUT_TOAN ('Thủ công') + DINH_KHOAN (111 Nợ 500.000, 131 Có 500.000, MaKH = NULL);",
      needReset: true,
      expectOk: false,
      expectRule: 'R28',
      expectText: 'ROLLBACK [R28] — CHECK TK 131 bắt buộc có MaKH',
      run(eng) {
        return eng.insertButToanThuCong(
          { NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Thủ công', MaNV: 'NV11' },
          [
            { STT: 1, MaTK: '111', SoTienNo: 500000, SoTienCo: 0 },
            { STT: 2, MaTK: '131', SoTienNo: 0, SoTienCo: 500000, MaKH: null }
          ]
        );
      }
    },
    {
      id: 'T37', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R27 (chu trình) lỗi: sửa MaKH dòng 131 của PT011 thành KH02',
      sql: "UPDATE DINH_KHOAN SET MaKH = 'KH02' WHERE MaTK = '131' AND MaBT = (SELECT MaBT FROM BUT_TOAN WHERE MaPT = 'PT011');",
      needReset: true,
      expectOk: false,
      expectRule: 'R27',
      expectText: 'ROLLBACK [R27] — PT011 thu HD010 của KH09, không khớp KH02',
      run(eng) {
        const bt = eng.tables.BUT_TOAN.find(b => b.MaPT === 'PT011');
        return eng.updateDinhKhoan(
          dk => dk.MaBT === (bt ? bt.MaBT : -1) && dk.MaTK === '131',
          { MaKH: 'KH02' },
          this.sql
        );
      }
    },
    {
      id: 'T38', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R19 lỗi: dòng định khoản ghi đồng thời Nợ 100 và Có 100',
      sql: "INSERT INTO DINH_KHOAN VALUES (1, 99, '111', 100, 100, NULL, NULL);",
      needReset: true,
      expectOk: false,
      expectRule: 'R19',
      expectText: 'ROLLBACK [R19] — Mỗi dòng chỉ ghi một phía Nợ hoặc Có',
      run(eng) {
        return eng.insertDinhKhoanRaw({ MaBT: 1, STT: 99, MaTK: '111', SoTienNo: 100, SoTienCo: 100, MaKH: null, MaNCC: null });
      }
    },
    {
      id: 'T39', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R21 lỗi: bút toán Thủ công nhưng gắn chứng từ MaPN = PN010',
      sql: "INSERT INTO BUT_TOAN (NgayHachToan, DienGiai, LoaiBT, MaNV, MaPN) VALUES ('2026/12/10', N'Test', N'Thủ công', 'NV11', 'PN010');",
      needReset: true,
      expectOk: false,
      expectRule: 'R21',
      expectText: 'ROLLBACK [R21] — CHECK bút toán thủ công không gắn chứng từ',
      run(eng) {
        return eng.insertButToanRaw({ NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Thủ công', MaNV: 'NV11', MaPN: 'PN010' });
      }
    },
    {
      id: 'T40', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R22 lỗi: tạo bút toán Tự động thứ 2 cho phiếu nhập PN010',
      sql: "INSERT INTO BUT_TOAN (NgayHachToan, DienGiai, LoaiBT, MaPN) VALUES ('2026/12/10', N'Test', N'Tự động', 'PN010');",
      needReset: true,
      expectOk: false,
      expectRule: 'R22',
      expectText: 'ROLLBACK [R22] — PN010 đã có bút toán tự động (UX_BT_PN)',
      run(eng) {
        return eng.insertButToanRaw({ NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Tự động', MaNV: null, MaPN: 'PN010' });
      }
    },
    {
      id: 'T41', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R23 lỗi: lập hóa đơn vào tháng 10/2026 đã khóa sổ',
      sql: "INSERT INTO HOA_DON VALUES ('HD012', '2026/10/15', 'NV02', 'KH02');",
      needReset: true,
      expectOk: false,
      expectRule: 'R23',
      expectText: 'ROLLBACK [R23] — Kỳ 202610 đã khóa sổ',
      run(eng) {
        return eng.insertHoaDon({ MaHD: 'HD012', NgayBan: '2026-10-15', MaNV: 'NV02', MaKH: 'KH02' });
      }
    },
    {
      id: 'T42', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R23 lỗi: xóa phiếu chi PC001 thuộc tháng 8/2026 đã khóa sổ',
      sql: "DELETE FROM PHIEU_CHI WHERE MaPC = 'PC001';",
      needReset: true,
      expectOk: false,
      expectRule: 'R23',
      expectText: 'ROLLBACK [R23] — Kỳ 202608 đã khóa sổ',
      run(eng) {
        return eng.deletePhieuChi('PC001');
      }
    },
    {
      id: 'T43', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R3 lỗi: NV02 (Bán hàng) khóa sổ kỳ 202611',
      sql: "UPDATE KY_KE_TOAN SET DaKhoaSo = 1, NgayKhoaSo = '2026/12/10', MaNVKhoaSo = 'NV02' WHERE MaKy = '202611';",
      needReset: true,
      expectOk: false,
      expectRule: 'R3',
      expectText: 'ROLLBACK [R3] — Chỉ Kế toán/Quản lý được khóa sổ',
      run(eng) {
        return eng.updateKyKeToan('202611', { DaKhoaSo: 1, NgayKhoaSo: '2026-12-10', MaNVKhoaSo: 'NV02' });
      }
    },
    {
      id: 'T44', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R24 lỗi: mở lại kỳ 202609 khi kỳ sau (202610) đã khóa sổ',
      sql: "UPDATE KY_KE_TOAN SET DaKhoaSo = 0, NgayKhoaSo = NULL, MaNVKhoaSo = NULL WHERE MaKy = '202609';",
      needReset: true,
      expectOk: false,
      expectRule: 'R24',
      expectText: 'ROLLBACK [R24] — Không mở lại kỳ khi kỳ sau đã khóa',
      run(eng) {
        return eng.updateKyKeToan('202609', { DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null });
      }
    },
    {
      id: 'T45', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R24 lỗi: tạo kỳ 202613 chồng lấn thời gian với tháng 12',
      sql: "INSERT INTO KY_KE_TOAN VALUES ('202613', '2026/12/20', '2027/01/19', 0, NULL, NULL);",
      needReset: true,
      expectOk: false,
      expectRule: 'R24',
      expectText: 'ROLLBACK [R24] — Thời gian kỳ kế toán bị chồng lấn',
      run(eng) {
        return eng.insertKyKeToan({ MaKy: '202613', TuNgay: '2026-12-20', DenNgay: '2027-01-19', DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null });
      }
    },
    {
      id: 'T46', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R24 lỗi: sửa DenNgay của kỳ 202612 đã tạo',
      sql: "UPDATE KY_KE_TOAN SET DenNgay = '2026/12/20' WHERE MaKy = '202612';",
      needReset: true,
      expectOk: false,
      expectRule: 'R24',
      expectText: 'ROLLBACK [R24] — Không sửa thời gian của kỳ đã tạo',
      run(eng) {
        return eng.updateKyKeToan('202612', { DenNgay: '2026-12-20' });
      }
    },
    {
      id: 'T47', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R23 lỗi: xóa kỳ kế toán 202610 đã khóa sổ',
      sql: "DELETE FROM KY_KE_TOAN WHERE MaKy = '202610';",
      needReset: true,
      expectOk: false,
      expectRule: 'R23',
      expectText: 'ROLLBACK [R23] — Không xóa kỳ đã khóa sổ hoặc có chứng từ',
      run(eng) {
        return eng.deleteKyKeToan('202610');
      }
    },
    {
      id: 'T48', group: '5. Kế toán, Công nợ & Khóa sổ (R18–R24, R27–R28)',
      name: 'R20 lỗi: chuyển TK 642 (đã có phát sinh) thành tài khoản tổng hợp',
      sql: "UPDATE TAI_KHOAN SET LaTKChiTiet = 0 WHERE MaTK = '642';",
      needReset: true,
      expectOk: false,
      expectRule: 'R20',
      expectText: 'ROLLBACK [R20] — Tài khoản đã có phát sinh',
      run(eng) {
        return eng.updateTaiKhoan('642', { LaTKChiTiet: 0 });
      }
    },

    // ==================== 6. CURSOR ====================
    {
      id: 'T49', group: '6. Thủ tục Cursor (sp_DeXuatNhapHang & sp_KhoaSoKy)',
      name: 'Cursor sp_DeXuatNhapHang (đề xuất nhập sản phẩm còn < 5)',
      sql: 'EXEC sp_DeXuatNhapHang;',
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — Duyệt cursor cur_SapHet và in danh sách đề xuất',
      run(eng) {
        return eng.sp_DeXuatNhapHang();
      }
    },
    {
      id: 'T50', group: '6. Thủ tục Cursor (sp_DeXuatNhapHang & sp_KhoaSoKy)',
      name: 'Cursor sp_KhoaSoKy kỳ 202611 (kết chuyển 911, 4212 rồi mở lại & dọn)',
      sql: "EXEC sp_KhoaSoKy @MaKy = '202611', @MaNV = 'NV11'; -- + mở lại 202611 & xóa BT kết chuyển",
      needReset: true,
      expectOk: true,
      expectText: 'COMMIT — Kết chuyển 5111/632/642 sang 911 và lãi/lỗ sang 4212',
      run(eng) {
        const res = eng.sp_KhoaSoKy('202611', 'NV11');
        if (res.ok) {
          eng.updateKyKeToan('202611', { DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null });
          eng.deleteButToan(b => b.LoaiBT === 'Kết chuyển' && b.NgayHachToan === '2026-11-30');
        }
        return res;
      }
    }
  ];

  /* -------------------------------------------------------------------
     Chạy 1 kịch bản / Chạy tất cả & đối chiếu kết quả
     ------------------------------------------------------------------- */
  function evaluateScenario(sc, res) {
    let passed = false;
    let actualText = '';
    if (sc.expectOk) {
      passed = !!res.ok;
      actualText = res.ok
        ? `COMMIT${res.messages && res.messages[0] ? ' — ' + res.messages[0] : ''}`
        : `ROLLBACK [${res.rule || 'LỖI'}] — ${res.error}`;
    } else {
      passed = !res.ok && (!sc.expectRule || res.rule === sc.expectRule);
      actualText = res.ok
        ? 'COMMIT (Không báo lỗi như mong đợi!)'
        : `ROLLBACK [${res.rule || 'LỖI'}] — ${res.error}`;
    }
    testResults[sc.id] = { passed, actualText, res };
    return passed;
  }

  function runOne(id, showTrace = true) {
    const sc = SCENARIOS.find(x => x.id === id);
    if (!sc) return;
    if (sc.needReset) {
      testEngine.resetData();
    }
    const res = sc.run(testEngine);
    evaluateScenario(sc, res);
    if (showTrace) {
      renderToBackendTrace(res);
    }
    if (isTabActive) renderTestsPanel();
  }

  function runAll() {
    testEngine.resetData();
    let lastRes = null;
    for (const sc of SCENARIOS) {
      if (sc.needReset) testEngine.resetData();
      const res = sc.run(testEngine);
      evaluateScenario(sc, res);
      lastRes = res;
    }
    if (lastRes) renderToBackendTrace(lastRes);
    if (isTabActive) renderTestsPanel();
  }

  /* -------------------------------------------------------------------
     Vẽ giao diện Tab "Kịch bản test" vào #data-toolbar và #data-content
     ------------------------------------------------------------------- */
  function renderTestsPanel() {
    const toolbar = $('data-toolbar');
    const content = $('data-content');
    if (!toolbar || !content) return;

    const total = SCENARIOS.length;
    const ranIds = Object.keys(testResults);
    const passCount = ranIds.filter(id => testResults[id].passed).length;
    const failCount = ranIds.length - passCount;

    let sumCls = 'tmod-summary';
    let sumText = `Chưa chạy kịch bản nào (Tổng ${total} kịch bản từ file 04).`;
    if (ranIds.length > 0) {
      sumCls += failCount === 0 ? ' ok' : ' err';
      sumText = `Đạt ${passCount}/${total} (đã chạy ${ranIds.length}/${total}${failCount > 0 ? `, lệch ${failCount}` : ' — khớp 100%'})`;
    }

    toolbar.innerHTML = `
      <div class="tmod-bar">
        <div class="${sumCls}">${esc(sumText)}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" id="tmod-run-all" class="btn btn-small btn-primary">▶ Chạy tất cả (${total})</button>
          <button type="button" id="tmod-clear" class="btn btn-small btn-secondary">Xóa kết quả</button>
        </div>
      </div>
    `;

    $('tmod-run-all').addEventListener('click', runAll);
    $('tmod-clear').addEventListener('click', () => {
      for (const k of Object.keys(testResults)) delete testResults[k];
      renderTestsPanel();
    });

    const groups = [];
    for (const sc of SCENARIOS) {
      if (!groups.includes(sc.group)) groups.push(sc.group);
    }

    content.innerHTML = `<div class="tmod-wrap">${groups.map(grp => {
      const items = SCENARIOS.filter(s => s.group === grp);
      return `
        <div class="tmod-group">${esc(grp)}</div>
        ${items.map(sc => {
          const r = testResults[sc.id];
          const cls = r ? (r.passed ? 'pass' : 'fail') : '';
          const statusBadge = r
            ? (r.passed ? '<span class="badge badge-commit">✓ KHỚP</span>' : '<span class="badge badge-rollback">✗ LỆCH</span>')
            : '';
          return `
            <div class="tmod-card ${cls}">
              <div class="tmod-head">
                <span class="tmod-title"><code>${sc.id}</code> · ${esc(sc.name)}</span>
                <div style="display:flex;align-items:center;gap:6px">
                  ${statusBadge}
                  <button type="button" class="btn btn-small btn-primary tmod-run-one" data-tid="${sc.id}">Chạy</button>
                </div>
              </div>
              <div class="tmod-sql"><code>${esc(sc.sql)}</code></div>
              <div class="tmod-compare">
                <div class="tmod-box">
                  <strong>Kết quả mong đợi:</strong>
                  ${esc(sc.expectText)}
                </div>
                <div class="tmod-box tmod-actual">
                  <strong>Kết quả thực tế:</strong>
                  ${r ? esc(r.actualText) : '<span style="color:#94a3b8">Chưa chạy</span>'}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      `;
    }).join('')}</div>`;

    content.querySelectorAll('.tmod-run-one').forEach(btn => {
      btn.addEventListener('click', () => runOne(btn.dataset.tid, true));
    });
  }

  /* -------------------------------------------------------------------
     Tự gắn nút Tab "Kịch bản test" vào nav.data-tabs khi trang tải xong
     ------------------------------------------------------------------- */
  function mount() {
    injectStyles();
    const nav = document.querySelector('.panel-right .data-tabs');
    if (!nav) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn';
    btn.dataset.view = 'tests';
    btn.textContent = 'Kịch bản test';
    nav.appendChild(btn);

    btn.addEventListener('click', () => {
      isTabActive = true;
      nav.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderTestsPanel();
    });

    // Khi bấm vào bất kỳ tab nào khác trong nav.data-tabs, tắt cờ active của tests.js
    nav.addEventListener('click', e => {
      const target = e.target.closest('.tab-btn');
      if (target && target !== btn) {
        isTabActive = false;
        btn.classList.remove('active');
      }
    });

    // Đồng bộ khi người dùng bấm nút Khôi phục dữ liệu mẫu (#btn-reset) ở đầu trang
    const resetBtn = $('btn-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        testEngine.resetData();
        for (const k of Object.keys(testResults)) delete testResults[k];
        if (isTabActive) {
          setTimeout(renderTestsPanel, 0);
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();