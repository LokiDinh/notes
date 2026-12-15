/* =====================================================================
   constraints.js - Module độc lập bổ sung Tab "Ràng buộc" (R1–R28)
   Không sửa bất kỳ file cũ nào (index.html, style.css, data.js, engine.js, app.js).
   Chỉ cần thêm <script src="constraints.js"></script> sau app.js trong index.html.
   ===================================================================== */
(function () {
  'use strict';

  if (!window.QLBHEngine) {
    console.error('constraints.js: Không tìm thấy window.QLBHEngine. Hãy nạp engine.js trước.');
    return;
  }

  const ruleEngine = new window.QLBHEngine();
  const ruleRunState = {};
  let isTabActive = false;
  let selectedGroupFilter = 'ALL';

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
    if ($('constraints-module-style')) return;
    const style = document.createElement('style');
    style.id = 'constraints-module-style';
    style.textContent = `
      .cmod-bar { display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; width:100%; }
      .cmod-wrap { padding:10px; background:#ffffff; }
      .cmod-note { margin:0 0 10px; padding:8px 12px; border-radius:8px; background:#f8fafc; border:1px solid #cbd5e1; font-size:0.88rem; color:#334155; }
      .cmod-group-head { margin:14px 0 8px; padding:7px 12px; background:#0f172a; color:#ffffff; border-radius:7px; font-weight:700; font-size:0.93rem; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }
      .cmod-group-head:first-of-type { margin-top:4px; }
      .cmod-group-sub { font-size:0.82rem; font-weight:600; color:#93c5fd; }
      .cmod-code-btn { border:1.5px solid #b91c1c; background:#fff1f2; color:#991b1b; font-weight:800; font-size:0.88rem; padding:5px 10px; border-radius:6px; cursor:pointer; white-space:nowrap; transition:background 0.15s, color 0.15s; }
      .cmod-code-btn:hover { background:#b91c1c; color:#ffffff; }
      .cmod-code-btn.tested-ok { border-color:#15803d; background:#dcfce7; color:#14532d; }
      .cmod-code-btn.tested-ok:hover { background:#15803d; color:#ffffff; }
      .cmod-code-btn.tested-err { border-color:#b45309; background:#fef3c7; color:#78350f; }
      .cmod-impl { display:inline-block; margin-top:4px; font-size:0.78rem; font-weight:700; padding:1px 6px; border-radius:4px; background:#e2e8f0; color:#334155; }
      .cmod-plus { color:#b91c1c; font-weight:800; }
      .cmod-minus { color:#94a3b8; font-weight:700; }
      .cmod-status { font-size:0.8rem; margin-top:4px; font-weight:700; }
      .cmod-status.ok { color:#15803d; }
      .cmod-status.err { color:#b91c1c; }
    `;
    document.head.appendChild(style);
  }

  /* -------------------------------------------------------------------
     Hiển thị RAISERROR + ROLLBACK trực tiếp lên khung Backend Trace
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

  function renderToBackendTrace(ruleCode, res) {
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
    titleEl.textContent = `[Vi phạm ${ruleCode}] ${res.title}`;
    sqlEl.textContent = res.sql || '';
    if (counterEl) counterEl.textContent = `Bước ${logs.length} / ${logs.length}`;

    if ($('btn-step-prev')) $('btn-step-prev').disabled = true;
    if ($('btn-step-next')) $('btn-step-next').disabled = true;
    if ($('btn-step-all')) $('btn-step-all').disabled = true;

    badge.textContent = res.ok ? 'COMMIT' : `ROLLBACK (${res.rule || ruleCode})`;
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
      alertEl.className = 'trace-alert ok';
      alertEl.innerHTML = `✓ COMMIT — Giao dịch không bị chặn (cần kiểm tra lại kịch bản test ${esc(ruleCode)}).`;
    } else {
      alertEl.className = 'trace-alert err';
      alertEl.innerHTML = `✗ RAISERROR [${esc(res.rule || ruleCode)}] — ${esc(res.error)}<br><small>ROLLBACK TRANSACTION — Dữ liệu giữ nguyên như trước khi chạy.</small>`;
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

  /* -------------------------------------------------------------------
     DANH MỤC ĐẦY ĐỦ 28 RÀNG BUỘC (R1–R28) NHÓM THEO LOẠI
     Kèm bảng tầm ảnh hưởng Thêm / Xóa / Sửa
     ------------------------------------------------------------------- */
  const CONSTRAINT_GROUPS = [
    {
      id: 'LTT',
      title: '1. Ràng buộc liên thuộc tính',
      subtitle: '5 ràng buộc · Cài đặt bằng CHECK',
      rules: [
        {
          code: 'R7',
          impl: 'CHECK',
          desc: 'Dòng chi tiết bán chỉ có hàng tặng (SoLuongBan = 0) thì đơn giá bán phải bằng 0.',
          impacts: [
            { bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (SoLuongBan, DonGiaBan)' }
          ]
        },
        {
          code: 'R14',
          impl: 'CHECK',
          desc: 'Phiếu chi Trả NCC phải có MaPN và MaTKChiPhi NULL; phiếu chi Chi phí thì ngược lại.',
          impacts: [
            { bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (LoaiChi, MaPN, MaTKChiPhi)' }
          ]
        },
        {
          code: 'R19',
          impl: 'CHECK',
          desc: 'Mỗi dòng định khoản chỉ ghi một phía: SoTienNo > 0 và SoTienCo = 0, hoặc ngược lại.',
          impacts: [
            { bang: 'DINH_KHOAN', them: '+', xoa: '−', sua: '+ (SoTienNo, SoTienCo)' }
          ]
        },
        {
          code: 'R21',
          impl: 'CHECK',
          desc: 'Bút toán Tự động gắn đúng 1 chứng từ gốc và MaNV NULL; Thủ công/Kết chuyển không gắn chứng từ và phải có MaNV.',
          impacts: [
            { bang: 'BUT_TOAN', them: '+', xoa: '−', sua: '+ (LoaiBT, MaPN, MaPT, MaPX, MaPC, MaNV)' }
          ]
        },
        {
          code: 'R28',
          impl: 'CHECK',
          desc: 'Dòng TK 131 bắt buộc có MaKH (MaNCC NULL); dòng TK 331 bắt buộc có MaNCC (MaKH NULL); tài khoản khác để trống cả hai.',
          impacts: [
            { bang: 'DINH_KHOAN', them: '+', xoa: '−', sua: '+ (MaTK, MaKH, MaNCC)' }
          ]
        }
      ]
    },
    {
      id: 'LB',
      title: '2. Ràng buộc liên bộ',
      subtitle: '6 ràng buộc · Cài đặt bằng UNIQUE, Filtered Index, Trigger',
      rules: [
        {
          code: 'R12',
          impl: 'UNIQUE',
          desc: 'Mỗi hóa đơn chỉ được xuất kho tối đa một lần (MaHD duy nhất trên PHIEU_XUAT).',
          impacts: [
            { bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '+ (MaHD)' }
          ]
        },
        {
          code: 'R18',
          impl: 'Trigger',
          desc: 'Trong mỗi bút toán, tổng số tiền bên Nợ phải bằng tổng số tiền bên Có.',
          impacts: [
            { bang: 'DINH_KHOAN', them: '+', xoa: '+', sua: '+ (SoTienNo, SoTienCo, MaBT)' }
          ]
        },
        {
          code: 'R22',
          impl: 'Unique Index',
          desc: 'Mỗi chứng từ gốc (MaPN, MaPT, MaPX, MaPC) sinh tối đa một bút toán tự động.',
          impacts: [
            { bang: 'BUT_TOAN', them: '+', xoa: '−', sua: '+ (MaPN, MaPT, MaPX, MaPC)' }
          ]
        },
        {
          code: 'R24',
          impl: 'Trigger',
          desc: 'Thời gian các kỳ kế toán không chồng lấn và không sửa sau khi tạo; khóa kỳ khi các kỳ trước đã khóa, mở lại khi kỳ sau chưa khóa.',
          impacts: [
            { bang: 'KY_KE_TOAN', them: '+', xoa: '−', sua: '+ (TuNgay, DenNgay, DaKhoaSo)' }
          ]
        },
        {
          code: 'R25',
          impl: 'Trigger',
          desc: 'Phiếu xuất lập theo trình tự thời gian: phiếu mới không trước phiếu gần nhất, chỉ hủy phiếu gần nhất, không sửa NgayXuat/MaHD.',
          impacts: [
            { bang: 'PHIEU_XUAT', them: '+', xoa: '+', sua: '+ (NgayXuat, MaHD)' }
          ]
        },
        {
          code: 'R26',
          impl: 'Trigger',
          desc: 'Số dư tiền mặt trong quỹ (tài khoản 111) không được âm.',
          impacts: [
            { bang: 'DINH_KHOAN', them: '+', xoa: '+', sua: '+ (MaTK, SoTienNo, SoTienCo)' },
            { bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (SoTien, HinhThucTT)' },
            { bang: 'PHIEU_THU', them: '−', xoa: '+', sua: '+ (SoTien, HinhThucTT)' },
            { bang: 'BUT_TOAN (CASCADE)', them: '−', xoa: '+', sua: '−' }
          ]
        }
      ]
    },
    {
      id: 'LTT_LQH',
      title: '3. Ràng buộc liên thuộc tính liên quan hệ',
      subtitle: '10 ràng buộc · Cài đặt bằng Trigger',
      rules: [
        {
          code: 'R3',
          impl: 'Trigger',
          desc: 'Người lập chứng từ & khóa sổ đúng chức vụ: Thủ kho (PN, PX), Bán hàng (HĐ), Thu ngân (PT), Kế toán (PC, BT thủ công/kết chuyển, khóa sổ); Quản lý lập mọi loại.',
          impacts: [
            { bang: 'PHIEU_NHAP, HOA_DON, PHIEU_THU, PHIEU_XUAT, PHIEU_CHI, BUT_TOAN', them: '+', xoa: '−', sua: '+ (MaNV)' },
            { bang: 'KY_KE_TOAN', them: '+', xoa: '−', sua: '+ (MaNVKhoaSo)' }
          ]
        },
        {
          code: 'R4',
          impl: 'Trigger',
          desc: 'Tại thời điểm thêm/sửa dòng bán, nếu đơn giá bán thấp hơn giá niêm yết hiện hành của sản phẩm thì phải gắn MaKM.',
          impacts: [
            { bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (DonGiaBan, MaKM, MaSP, SoLuongBan)' }
          ]
        },
        {
          code: 'R5',
          impl: 'Trigger',
          desc: 'Ngày bán của hóa đơn phải nằm trong thời gian [NgayBatDau, NgayKetThuc] của chương trình khuyến mãi.',
          impacts: [
            { bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (MaKM)' },
            { bang: 'HOA_DON', them: '−', xoa: '−', sua: '+ (NgayBan)' },
            { bang: 'KHUYEN_MAI', them: '−', xoa: '−', sua: '+ (NgayBatDau, NgayKetThuc)' }
          ]
        },
        {
          code: 'R6',
          impl: 'Trigger',
          desc: 'Dòng có số lượng tặng > 0 phải gắn chương trình khuyến mãi hình thức Tặng kèm.',
          impacts: [
            { bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (SoLuongTang, MaKM)' },
            { bang: 'KHUYEN_MAI', them: '−', xoa: '−', sua: '+ (HinhThuc)' }
          ]
        },
        {
          code: 'R8',
          impl: 'Trigger',
          desc: 'Ngày thu tiền (NgayThu) không được trước ngày bán (NgayBan) của hóa đơn.',
          impacts: [
            { bang: 'PHIEU_THU', them: '+', xoa: '−', sua: '+ (NgayThu, MaHD)' },
            { bang: 'HOA_DON', them: '−', xoa: '−', sua: '+ (NgayBan)' }
          ]
        },
        {
          code: 'R10',
          impl: 'Trigger',
          desc: 'Ngày xuất kho (NgayXuat) không được trước ngày bán (NgayBan) của hóa đơn.',
          impacts: [
            { bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '+ (NgayXuat, MaHD)' },
            { bang: 'HOA_DON', them: '−', xoa: '−', sua: '+ (NgayBan)' }
          ]
        },
        {
          code: 'R15',
          impl: 'Trigger',
          desc: 'Tài khoản chi phí trên phiếu chi phải là tài khoản chi tiết thuộc nhóm 641 hoặc 642.',
          impacts: [
            { bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (MaTKChiPhi)' },
            { bang: 'TAI_KHOAN', them: '−', xoa: '−', sua: '+ (LaTKChiTiet)' }
          ]
        },
        {
          code: 'R16',
          impl: 'Trigger',
          desc: 'Ngày chi trả nhà cung cấp (NgayChi) không được trước ngày nhập (NgayNhap) của phiếu nhập.',
          impacts: [
            { bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (NgayChi, MaPN)' },
            { bang: 'PHIEU_NHAP', them: '−', xoa: '−', sua: '+ (NgayNhap)' }
          ]
        },
        {
          code: 'R20',
          impl: 'Trigger',
          desc: 'Chỉ được hạch toán vào tài khoản chi tiết; tài khoản đã có phát sinh không được chuyển thành tài khoản tổng hợp.',
          impacts: [
            { bang: 'DINH_KHOAN', them: '+', xoa: '−', sua: '+ (MaTK)' },
            { bang: 'TAI_KHOAN', them: '−', xoa: '−', sua: '+ (LaTKChiTiet)' }
          ]
        },
        {
          code: 'R23',
          impl: 'Trigger',
          desc: 'Chứng từ và bút toán chỉ được thêm/sửa/xóa khi ngày thuộc kỳ kế toán đã tạo và đang mở; không xóa kỳ đã khóa hoặc đã có chứng từ.',
          impacts: [
            { bang: 'PHIEU_NHAP, CHI_TIET_NHAP, HOA_DON, CHI_TIET_BAN, PHIEU_THU, PHIEU_XUAT, PHIEU_CHI, BUT_TOAN, DINH_KHOAN', them: '+', xoa: '+', sua: '+' },
            { bang: 'KY_KE_TOAN', them: '−', xoa: '+', sua: '−' }
          ]
        }
      ]
    },
    {
      id: 'LB_LQH',
      title: '4. Ràng buộc liên bộ liên quan hệ',
      subtitle: '6 ràng buộc · Cài đặt bằng Trigger',
      rules: [
        {
          code: 'R1',
          impl: 'Trigger',
          desc: 'Tổng số lượng bán + tặng không vượt tổng số lượng nhập; tại ngày xuất kho, tồn kho tính đến ngày xuất phải đủ số lượng giao.',
          impacts: [
            { bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (SoLuongBan, SoLuongTang, MaSP)' },
            { bang: 'CHI_TIET_NHAP', them: '−', xoa: '+', sua: '+ (SoLuongNhap, MaSP)' },
            { bang: 'PHIEU_NHAP (CASCADE)', them: '−', xoa: '+', sua: '−' },
            { bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '−' }
          ]
        },
        {
          code: 'R2',
          impl: 'Trigger',
          desc: 'Mỗi phiếu nhập, hóa đơn phải có ít nhất một dòng chi tiết; hóa đơn chưa có chi tiết thì chưa được xuất kho.',
          impacts: [
            { bang: 'CHI_TIET_NHAP', them: '−', xoa: '+', sua: '+ (MaPN)' },
            { bang: 'CHI_TIET_BAN', them: '−', xoa: '+', sua: '+ (MaHD)' },
            { bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '−' }
          ]
        },
        {
          code: 'R9',
          impl: 'Trigger',
          desc: 'Tổng số tiền các phiếu thu của một hóa đơn không được vượt tổng tiền hóa đơn.',
          impacts: [
            { bang: 'PHIEU_THU', them: '+', xoa: '−', sua: '+ (SoTien, MaHD)' },
            { bang: 'CHI_TIET_BAN', them: '−', xoa: '+', sua: '+ (SoLuongBan, DonGiaBan)' }
          ]
        },
        {
          code: 'R11',
          impl: 'Trigger',
          desc: 'Hóa đơn chỉ được xuất kho khi tổng tiền đã thu bằng tổng tiền hóa đơn và ngày xuất không trước lần thu tiền cuối cùng.',
          impacts: [
            { bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '+ (MaHD, NgayXuat)' },
            { bang: 'PHIEU_THU', them: '−', xoa: '+', sua: '+ (SoTien, NgayThu)' },
            { bang: 'CHI_TIET_BAN', them: '+', xoa: '+', sua: '+ (SoLuongBan, DonGiaBan)' }
          ]
        },
        {
          code: 'R13',
          impl: 'Trigger',
          desc: 'Hóa đơn đã có phiếu xuất kho thì không được sửa/xóa hóa đơn, không được thêm/sửa/xóa chi tiết bán và phiếu thu của hóa đơn đó.',
          impacts: [
            { bang: 'HOA_DON', them: '−', xoa: '+', sua: '+' },
            { bang: 'CHI_TIET_BAN', them: '+', xoa: '+', sua: '+' },
            { bang: 'PHIEU_THU', them: '+', xoa: '+', sua: '+' }
          ]
        },
        {
          code: 'R17',
          impl: 'Trigger',
          desc: 'Tổng tiền các phiếu chi trả NCC của một phiếu nhập không vượt giá trị phiếu nhập đã gồm thuế GTGT.',
          impacts: [
            { bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (SoTien, MaPN)' },
            { bang: 'CHI_TIET_NHAP', them: '−', xoa: '+', sua: '+ (SoLuongNhap, DonGiaNhap, ThueSuat)' }
          ]
        }
      ]
    },
    {
      id: 'CHUTRINH',
      title: '5. Ràng buộc chu trình',
      subtitle: '1 ràng buộc · Cài đặt bằng Trigger',
      rules: [
        {
          code: 'R27',
          impl: 'Trigger',
          desc: 'Trên bút toán tự động, MaKH ở dòng TK 131 phải khớp MaKH của hóa đơn gốc (qua PT/PX); MaNCC ở dòng TK 331 phải khớp MaNCC của phiếu nhập gốc (trực tiếp hoặc qua PC).',
          impacts: [
            { bang: 'DINH_KHOAN', them: '+', xoa: '−', sua: '+ (MaTK, MaKH, MaNCC)' },
            { bang: 'HOA_DON', them: '−', xoa: '−', sua: '+ (MaKH → đồng bộ PT)' },
            { bang: 'PHIEU_NHAP', them: '−', xoa: '−', sua: '+ (MaNCC → đồng bộ PN/PC)' }
          ]
        }
      ]
    }
  ];

  /* -------------------------------------------------------------------
     KỊCH BẢN VI PHẠM CHO TỪNG MÃ R1–R28
     Mỗi lần bấm sẽ resetData() trước để đảm bảo trạng thái sạch,
     chạy lệnh vi phạm và hiển thị RAISERROR + ROLLBACK ở cột Backend.
     ------------------------------------------------------------------- */
  const VIOLATION_RUNNERS = {
    R1(eng) {
      return eng.insertChiTietBan({
        MaHD: 'HD010', MaSP: 'SP013', SoLuongBan: 1, SoLuongTang: 0,
        DonGiaBan: 690000, ThueSuat: 10, MaKM: null
      });
    },
    R2(eng) {
      return eng.deleteChiTietNhap('PN010', null);
    },
    R3(eng) {
      return eng.insertPhieuThu({
        MaPT: 'PT099', NgayThu: '2026-12-10', SoTien: 1000000,
        HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV02'
      });
    },
    R4(eng) {
      return eng.insertChiTietBan({
        MaHD: 'HD010', MaSP: 'SP008', SoLuongBan: 1, SoLuongTang: 0,
        DonGiaBan: 1200000, ThueSuat: 10, MaKM: null
      });
    },
    R5(eng) {
      return eng.insertChiTietBan({
        MaHD: 'HD010', MaSP: 'SP001', SoLuongBan: 1, SoLuongTang: 0,
        DonGiaBan: 6291000, ThueSuat: 10, MaKM: 'KM01'
      });
    },
    R6(eng) {
      return eng.insertChiTietBan({
        MaHD: 'HD010', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1,
        DonGiaBan: 0, ThueSuat: 10, MaKM: null
      });
    },
    R7(eng) {
      return eng.insertChiTietBan({
        MaHD: 'HD010', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1,
        DonGiaBan: 50000, ThueSuat: 10, MaKM: 'KM09'
      });
    },
    R8(eng) {
      return eng.insertPhieuThu({
        MaPT: 'PT099', NgayThu: '2026-11-01', SoTien: 1000000,
        HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV05'
      });
    },
    R9(eng) {
      return eng.insertPhieuThu({
        MaPT: 'PT099', NgayThu: '2026-12-10', SoTien: 20000000,
        HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV05'
      });
    },
    R10(eng) {
      eng.insertHoaDon({ MaHD: 'HD099', NgayBan: '2026-12-10', MaNV: 'NV02', MaKH: 'KH02' });
      eng.insertChiTietBan({
        MaHD: 'HD099', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0,
        DonGiaBan: 1790000, ThueSuat: 10, MaKM: null
      });
      const res = eng.insertPhieuXuat({
        MaPX: 'PX099', NgayXuat: '2026-12-01', MaHD: 'HD099', MaNV: 'NV07'
      });
      eng.deleteHoaDon('HD099');
      return res;
    },
    R11(eng) {
      return eng.insertPhieuXuat({
        MaPX: 'PX099', NgayXuat: '2026-12-10', MaHD: 'HD010', MaNV: 'NV07'
      });
    },
    R12(eng) {
      return eng.insertPhieuXuat({
        MaPX: 'PX099', NgayXuat: '2026-12-10', MaHD: 'HD001', MaNV: 'NV07'
      });
    },
    R13(eng) {
      return eng.insertChiTietBan({
        MaHD: 'HD011', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0,
        DonGiaBan: 1790000, ThueSuat: 10, MaKM: null
      });
    },
    R14(eng) {
      return eng.insertPhieuChi({
        MaPC: 'PC099', NgayChi: '2026-12-10', SoTien: 1000000,
        HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí',
        MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Vi phạm R14: sai loại chi', MaNV: 'NV11'
      });
    },
    R15(eng) {
      return eng.insertPhieuChi({
        MaPC: 'PC099', NgayChi: '2026-12-10', SoTien: 1000000,
        HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí',
        MaPN: null, MaTKChiPhi: '632', DienGiai: 'Vi phạm R15: sai tài khoản chi phí', MaNV: 'NV11'
      });
    },
    R16(eng) {
      return eng.insertPhieuChi({
        MaPC: 'PC099', NgayChi: '2026-11-01', SoTien: 1000000,
        HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC',
        MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Vi phạm R16: trả trước ngày nhập', MaNV: 'NV11'
      });
    },
    R17(eng) {
      return eng.insertPhieuChi({
        MaPC: 'PC099', NgayChi: '2026-12-10', SoTien: 40000000,
        HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC',
        MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Vi phạm R17: trả vượt giá trị PN010', MaNV: 'NV11'
      });
    },
    R18(eng) {
      return eng.insertButToanThuCong(
        { NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R18: bút toán không cân', LoaiBT: 'Thủ công', MaNV: 'NV11' },
        [
          { STT: 1, MaTK: '642', SoTienNo: 1000000, SoTienCo: 0 },
          { STT: 2, MaTK: '111', SoTienNo: 0, SoTienCo: 900000 }
        ]
      );
    },
    R19(eng) {
      return eng.insertDinhKhoanRaw({
        MaBT: 1, STT: 99, MaTK: '111', SoTienNo: 100, SoTienCo: 100, MaKH: null, MaNCC: null
      });
    },
    R20(eng) {
      return eng.insertButToanThuCong(
        { NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R20: hạch toán vào TK tổng hợp 511', LoaiBT: 'Thủ công', MaNV: 'NV11' },
        [
          { STT: 1, MaTK: '111', SoTienNo: 500000, SoTienCo: 0 },
          { STT: 2, MaTK: '511', SoTienNo: 0, SoTienCo: 500000 }
        ]
      );
    },
    R21(eng) {
      return eng.insertButToanRaw({
        NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R21: Thủ công gắn MaPN',
        LoaiBT: 'Thủ công', MaNV: 'NV11', MaPN: 'PN010'
      });
    },
    R22(eng) {
      return eng.insertButToanRaw({
        NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R22: PN010 đã có bút toán tự động',
        LoaiBT: 'Tự động', MaNV: null, MaPN: 'PN010'
      });
    },
    R23(eng) {
      return eng.insertHoaDon({
        MaHD: 'HD099', NgayBan: '2026-10-15', MaNV: 'NV02', MaKH: 'KH02'
      });
    },
    R24(eng) {
      return eng.updateKyKeToan('202609', {
        DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null
      });
    },
    R25(eng) {
      return eng.deletePhieuXuat('PX009');
    },
    R26(eng) {
      return eng.insertPhieuChi({
        MaPC: 'PC099', NgayChi: '2026-12-10', SoTien: 60000000,
        HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí',
        MaPN: null, MaTKChiPhi: '642', DienGiai: 'Vi phạm R26: chi vượt quỹ 111', MaNV: 'NV11'
      });
    },
    R27(eng) {
      const bt = eng.tables.BUT_TOAN.find(b => b.MaPT === 'PT011');
      return eng.updateDinhKhoan(
        dk => dk.MaBT === (bt ? bt.MaBT : -1) && dk.MaTK === '131',
        { MaKH: 'KH02' },
        "UPDATE DINH_KHOAN SET MaKH = 'KH02' WHERE MaTK = '131' AND MaBT = (SELECT MaBT FROM BUT_TOAN WHERE MaPT = 'PT011');"
      );
    },
    R28(eng) {
      return eng.insertButToanThuCong(
        { NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R28: TK 131 thiếu MaKH', LoaiBT: 'Thủ công', MaNV: 'NV11' },
        [
          { STT: 1, MaTK: '111', SoTienNo: 500000, SoTienCo: 0 },
          { STT: 2, MaTK: '131', SoTienNo: 0, SoTienCo: 500000, MaKH: null }
        ]
      );
    }
  };

  function runRuleViolation(code, showTrace = true) {
    const runner = VIOLATION_RUNNERS[code];
    if (!runner) return;
    ruleEngine.resetData();
    const res = runner(ruleEngine);
    const matched = !res.ok && res.rule === code;
    ruleRunState[code] = { matched, rule: res.rule, ok: res.ok, error: res.error };
    if (showTrace) {
      renderToBackendTrace(code, res);
    }
    if (isTabActive) renderConstraintsPanel();
  }

  function runAllRuleViolations() {
    let lastCode = null;
    let lastRes = null;
    for (const grp of CONSTRAINT_GROUPS) {
      for (const r of grp.rules) {
        ruleEngine.resetData();
        const res = VIOLATION_RUNNERS[r.code](ruleEngine);
        const matched = !res.ok && res.rule === r.code;
        ruleRunState[r.code] = { matched, rule: res.rule, ok: res.ok, error: res.error };
        lastCode = r.code;
        lastRes = res;
      }
    }
    if (lastCode && lastRes) {
      renderToBackendTrace(lastCode, lastRes);
    }
    if (isTabActive) renderConstraintsPanel();
  }

  function fmtImpact(val) {
    if (val === '−') return '<span class="cmod-minus">−</span>';
    return `<span class="cmod-plus">${esc(val)}</span>`;
  }

  /* -------------------------------------------------------------------
     Vẽ giao diện Tab "Ràng buộc" vào #data-toolbar và #data-content
     ------------------------------------------------------------------- */
  function renderConstraintsPanel() {
    const toolbar = $('data-toolbar');
    const content = $('data-content');
    if (!toolbar || !content) return;

    const totalRules = CONSTRAINT_GROUPS.reduce((s, g) => s + g.rules.length, 0);
    const testedCodes = Object.keys(ruleRunState);
    const matchedCount = testedCodes.filter(c => ruleRunState[c].matched).length;

    const filterOpts = `<option value="ALL">Tất cả 5 nhóm (${totalRules} ràng buộc)</option>` +
      CONSTRAINT_GROUPS.map(g =>
        `<option value="${g.id}" ${g.id === selectedGroupFilter ? 'selected' : ''}>${esc(g.title)} (${g.rules.length})</option>`
      ).join('');

    toolbar.innerHTML = `
      <div class="cmod-bar">
        <label style="display:flex;align-items:center;gap:8px;font-weight:700">Lọc nhóm:
          <select id="cmod-filter">${filterOpts}</select>
        </label>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="hint" style="margin:0;font-weight:700">${testedCodes.length > 0 ? `Đã kiểm chứng vi phạm: ${matchedCount}/${testedCodes.length}` : 'Bấm mã R để test RAISERROR + ROLLBACK'}</span>
          <button type="button" id="cmod-run-all" class="btn btn-small btn-primary">▶ Test tất cả (${totalRules})</button>
        </div>
      </div>
    `;

    $('cmod-filter').addEventListener('change', e => {
      selectedGroupFilter = e.target.value;
      renderConstraintsPanel();
    });
    $('cmod-run-all').addEventListener('click', runAllRuleViolations);

    const groupsToShow = selectedGroupFilter === 'ALL'
      ? CONSTRAINT_GROUPS
      : CONSTRAINT_GROUPS.filter(g => g.id === selectedGroupFilter);

    const htmlGroups = groupsToShow.map(grp => {
      const rowsHtml = grp.rules.map(r => {
        const st = ruleRunState[r.code];
        const btnCls = st ? (st.matched ? ' tested-ok' : ' tested-err') : '';
        const statusHtml = st
          ? (st.matched
            ? `<div class="cmod-status ok">✓ Đã chặn [${esc(st.rule)}]</div>`
            : `<div class="cmod-status err">✗ Thực tế: ${st.ok ? 'COMMIT' : esc(st.rule)}</div>`)
          : '';

        return r.impacts.map((imp, idx) => {
          const codeCell = idx === 0
            ? `<td rowspan="${r.impacts.length}">
                 <button type="button" class="cmod-code-btn${btnCls}" data-rcode="${r.code}" title="Bấm để chạy kịch bản vi phạm ${r.code}">▶ ${r.code}</button>
                 <div><span class="cmod-impl">${esc(r.impl)}</span></div>
                 ${statusHtml}
               </td>`
            : '';
          const descCell = idx === 0
            ? `<td rowspan="${r.impacts.length}">${esc(r.desc)}</td>`
            : '';
          return `
            <tr>
              ${codeCell}
              ${descCell}
              <td><code>${esc(imp.bang)}</code></td>
              <td style="text-align:center">${fmtImpact(imp.them)}</td>
              <td style="text-align:center">${fmtImpact(imp.xoa)}</td>
              <td>${fmtImpact(imp.sua)}</td>
            </tr>
          `;
        }).join('');
      }).join('');

      return `
        <div class="cmod-group-head">
          <span>${esc(grp.title)}</span>
          <span class="cmod-group-sub">${esc(grp.subtitle)}</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Nội dung ràng buộc</th>
                <th>Bảng chịu ảnh hưởng</th>
                <th style="text-align:center">Thêm</th>
                <th style="text-align:center">Xóa</th>
                <th>Sửa</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
    }).join('');

    content.innerHTML = `
      <div class="cmod-wrap">
        <div class="cmod-note">
          <strong>Ghi chú phân loại:</strong> Các ràng buộc cơ bản về <em>miền giá trị</em> (số lượng &gt; 0, đơn giá &ge; 0, ngày chứng từ &le; hiện tại, chức vụ, thuế suất 0/5/8/10%), <em>khóa chính (PK)</em> và <em>khóa ngoại (FK)</em> đã khai báo trực tiếp trong DDL file 01. Do lược đồ không lưu thuộc tính dẫn xuất nên 28 ràng buộc nghiệp vụ (R1–R28) được phân vào 5 nhóm dưới đây.
        </div>
        ${htmlGroups}
      </div>
    `;

    content.querySelectorAll('.cmod-code-btn').forEach(btn => {
      btn.addEventListener('click', () => runRuleViolation(btn.dataset.rcode, true));
    });
  }

  /* -------------------------------------------------------------------
     Tự gắn nút Tab "Ràng buộc" vào nav.data-tabs khi trang tải xong
     ------------------------------------------------------------------- */
  function mount() {
    injectStyles();
    const nav = document.querySelector('.panel-right .data-tabs');
    if (!nav) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn';
    btn.dataset.view = 'constraints';
    btn.textContent = 'Ràng buộc';
    nav.appendChild(btn);

    btn.addEventListener('click', () => {
      isTabActive = true;
      nav.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderConstraintsPanel();
    });

    nav.addEventListener('click', e => {
      const target = e.target.closest('.tab-btn');
      if (target && target !== btn) {
        isTabActive = false;
        btn.classList.remove('active');
      }
    });

    const resetBtn = $('btn-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        ruleEngine.resetData();
        for (const k of Object.keys(ruleRunState)) delete ruleRunState[k];
        if (isTabActive) {
          setTimeout(renderConstraintsPanel, 0);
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