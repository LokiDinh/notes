/* =====================================================================
   app.js - Giao diện tương tác Frontend/Backend + 3 Tab Thuyết trình
   (Kịch bản test File 04, Ràng buộc R1-R28, Minh họa 3 Cursor)
   Phụ thuộc: data.js (QLBH_SEED) và engine.js (QLBHEngine)
   ===================================================================== */
(function () {
  'use strict';

  const engine = new window.QLBHEngine();

  const state = {
    activeRole: 'thukho',
    activeView: 'tonkho',
    selectedTable: 'SAN_PHAM',
    selectedKyCDPS: '202610',
    selectedSoCaiFilter: 'ALL',
    lastResult: null,
    visibleSteps: 0,
    testResults: {},
    cursorMode: 'phieuxuat',
    cursorKy: '202610',
    cursorSteps: [],
    cursorIndex: 0
  };

  /* -------------------------------------------------------------------
     Tiện ích hiển thị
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

  function sqlRound(val) {
    const n = Number(val) || 0;
    return n >= 0 ? Math.floor(n + 0.5) : Math.ceil(n - 0.5);
  }

  function fillSelect(selectEl, items, getValue, getLabel, keepCurrent = true) {
    if (!selectEl) return;
    const prev = keepCurrent ? selectEl.value : null;
    selectEl.innerHTML = items
      .map(item => `<option value="${esc(getValue(item))}">${esc(getLabel(item))}</option>`)
      .join('');
    if (prev && items.some(item => String(getValue(item)) === String(prev))) {
      selectEl.value = prev;
    }
  }

  function nextCode(prefix, list, field, pad = 3) {
    let max = 0;
    for (const item of list) {
      const m = String(item[field] || '').match(/\d+$/);
      if (m) max = Math.max(max, parseInt(m[0], 10));
    }
    return prefix + String(max + 1).padStart(pad, '0');
  }

  function getCashBalance() {
    return engine.tables.DINH_KHOAN
      .filter(dk => dk.MaTK === '111')
      .reduce((s, dk) => s + dk.SoTienNo - dk.SoTienCo, 0);
  }

  /* -------------------------------------------------------------------
     1. Dải Kiểm chứng selfCheck()
     ------------------------------------------------------------------- */
  function renderSelfCheck() {
    const sc = engine.selfCheck();
    const overall = $('selfcheck-overall');
    overall.textContent = sc.allMatched ? '✓ Khớp 100% báo cáo (Tháng 8–10)' : '✗ Có sai lệch so với báo cáo';
    overall.className = 'badge ' + (sc.allMatched ? 'badge-commit' : 'badge-rollback');

    const grid = $('selfcheck-grid');
    grid.innerHTML = sc.periods.map(p => {
      const okDT = p.actual.DoanhThu === p.expected.DoanhThu;
      const okGV = p.actual.GiaVon === p.expected.GiaVon;
      const okCP = p.actual.ChiPhi === p.expected.ChiPhi;
      const mark = ok => ok
        ? '<span class="sc-mark-ok">✓</span>'
        : '<span class="sc-mark-err">✗</span>';

      return `
        <div class="sc-card">
          <div class="sc-card-head">
            <span>${esc(p.label)} (${esc(p.MaKy)})</span>
            <span>LN: ${fmt(p.actual.LoiNhuan)}đ</span>
          </div>
          <div class="sc-metrics">
            <span class="sc-item">${mark(okDT)} DT: <strong>${fmt(p.actual.DoanhThu)}</strong></span>
            <span class="sc-item">${mark(okGV)} GV: <strong>${fmt(p.actual.GiaVon)}</strong></span>
            <span class="sc-item">${mark(okCP)} CP: <strong>${fmt(p.actual.ChiPhi)}</strong></span>
          </div>
        </div>
      `;
    }).join('');
  }

  /* -------------------------------------------------------------------
     2. Cập nhật các dropdown và gợi ý trên Frontend
     ------------------------------------------------------------------- */
  function refreshFormOptions() {
    const t = engine.tables;
    const nvAll = t.NHAN_VIEN;

    $('pn-mapn').value = nextCode('PN', t.PHIEU_NHAP, 'MaPN', 3);
    $('px-mapx').value = nextCode('PX', t.PHIEU_XUAT, 'MaPX', 3);
    $('hd-mahd').value = nextCode('HD', t.HOA_DON, 'MaHD', 3);
    $('pt-mapt').value = nextCode('PT', t.PHIEU_THU, 'MaPT', 3);
    $('pc-mapc').value = nextCode('PC', t.PHIEU_CHI, 'MaPC', 3);

    const nvLabel = nv => `${nv.MaNV} - ${nv.HoTen} (${nv.ChucVu})`;
    fillSelect($('pn-manv'), nvAll, x => x.MaNV, nvLabel);
    if (!$('pn-manv').dataset.init) { $('pn-manv').value = 'NV07'; $('pn-manv').dataset.init = '1'; }

    fillSelect($('px-manv'), nvAll, x => x.MaNV, nvLabel);
    if (!$('px-manv').dataset.init) { $('px-manv').value = 'NV07'; $('px-manv').dataset.init = '1'; }

    fillSelect($('hd-manv'), nvAll, x => x.MaNV, nvLabel);
    if (!$('hd-manv').dataset.init) { $('hd-manv').value = 'NV02'; $('hd-manv').dataset.init = '1'; }

    fillSelect($('pt-manv'), nvAll, x => x.MaNV, nvLabel);
    if (!$('pt-manv').dataset.init) { $('pt-manv').value = 'NV05'; $('pt-manv').dataset.init = '1'; }

    fillSelect($('pc-manv'), nvAll, x => x.MaNV, nvLabel);
    if (!$('pc-manv').dataset.init) { $('pc-manv').value = 'NV11'; $('pc-manv').dataset.init = '1'; }

    fillSelect($('bt-manv'), nvAll, x => x.MaNV, nvLabel);
    if (!$('bt-manv').dataset.init) { $('bt-manv').value = 'NV11'; $('bt-manv').dataset.init = '1'; }

    fillSelect($('ks-manv'), nvAll, x => x.MaNV, nvLabel);
    if (!$('ks-manv').dataset.init) { $('ks-manv').value = 'NV11'; $('ks-manv').dataset.init = '1'; }

    fillSelect($('pn-mancc'), t.NHA_CUNG_CAP, x => x.MaNCC, x => `${x.MaNCC} - ${x.TenNCC}`);
    fillSelect($('ctn-mapn'), [...t.PHIEU_NHAP].reverse(), x => x.MaPN, x => `${x.MaPN} (${x.NgayNhap} · ${x.MaNCC})`);
    fillSelect($('ctn-masp'), t.SAN_PHAM, x => x.MaSP, x => `${x.MaSP} - ${x.TenSP}`);

    fillSelect(
      $('del-ctn-select'),
      [...t.CHI_TIET_NHAP].reverse(),
      x => `${x.MaPN}|${x.MaSP}`,
      x => `${x.MaPN} · ${x.MaSP} (SL: ${x.SoLuongNhap}, ĐG: ${fmt(x.DonGiaNhap)})`
    );
    fillSelect($('del-pn-select'), [...t.PHIEU_NHAP].reverse(), x => x.MaPN, x => `${x.MaPN} (${x.NgayNhap})`);

    const xuatSet = new Set(t.PHIEU_XUAT.map(p => p.MaHD));
    fillSelect(
      $('px-mahd'),
      [...t.HOA_DON].reverse(),
      x => x.MaHD,
      x => `${x.MaHD} (${x.NgayBan} · ${x.MaKH})${xuatSet.has(x.MaHD) ? ' [Đã xuất]' : ' [Chưa xuất]'}`
    );
    fillSelect(
      $('del-px-select'),
      [...t.PHIEU_XUAT].reverse(),
      x => x.MaPX,
      x => `${x.MaPX} · ${x.MaHD} (${x.NgayXuat})`
    );

    fillSelect($('hd-makh'), t.KHACH_HANG, x => x.MaKH, x => `${x.MaKH} - ${x.HoTen}`);
    fillSelect($('del-hd-select'), [...t.HOA_DON].reverse(), x => x.MaHD, x => `${x.MaHD} (${x.NgayBan} · ${x.MaKH})`);
    fillSelect($('ctb-mahd'), [...t.HOA_DON].reverse(), x => x.MaHD, x => `${x.MaHD} (${x.NgayBan} · ${x.MaKH})`);
    fillSelect($('ctb-masp'), t.SAN_PHAM, x => x.MaSP, x => `${x.MaSP} - ${x.TenSP} (NY: ${fmt(x.GiaNiemYet)}đ)`);

    const kmOptions = [{ MaKM: '', label: '-- Không áp dụng khuyến mãi --' }].concat(
      t.KHUYEN_MAI.map(k => ({
        MaKM: k.MaKM,
        label: `${k.MaKM} - ${k.TenKM} [${k.HinhThuc}: ${k.NgayBatDau} → ${k.NgayKetThuc}]`
      }))
    );
    fillSelect($('ctb-makm'), kmOptions, x => x.MaKM, x => x.label);

    fillSelect(
      $('del-ctb-select'),
      [...t.CHI_TIET_BAN].reverse(),
      x => `${x.MaHD}|${x.MaSP}`,
      x => `${x.MaHD} · ${x.MaSP} (Bán: ${x.SoLuongBan}, Tặng: ${x.SoLuongTang})`
    );

    fillSelect($('pt-mahd'), [...t.HOA_DON].reverse(), x => x.MaHD, x => `${x.MaHD} (${x.NgayBan} · ${x.MaKH})`);
    fillSelect(
      $('upd-pt-select'),
      [...t.PHIEU_THU].reverse(),
      x => x.MaPT,
      x => `${x.MaPT} · ${x.MaHD} · ${fmt(x.SoTien)}đ (${x.HinhThucTT})`
    );

    fillSelect($('pc-mapn'), [...t.PHIEU_NHAP].reverse(), x => x.MaPN, x => `${x.MaPN} (${x.NgayNhap} · ${x.MaNCC})`);
    fillSelect(
      $('pc-matk'),
      t.TAI_KHOAN,
      x => x.MaTK,
      x => `${x.MaTK} - ${x.TenTK}${x.LaTKChiTiet ? '' : ' [Tổng hợp]'}`
    );
    if (!$('pc-matk').dataset.init) { $('pc-matk').value = '642'; $('pc-matk').dataset.init = '1'; }

    fillSelect(
      $('del-pc-select'),
      [...t.PHIEU_CHI].reverse(),
      x => x.MaPC,
      x => `${x.MaPC} (${x.NgayChi}) · ${x.LoaiChi} · ${fmt(x.SoTien)}đ`
    );

    fillSelect(
      $('ks-maky'),
      t.KY_KE_TOAN,
      x => x.MaKy,
      x => `${x.MaKy} (${x.TuNgay} → ${x.DenNgay}) [${x.DaKhoaSo ? 'Đã khóa' : 'Đang mở'}]`
    );
    if (!$('ks-maky').dataset.init) { $('ks-maky').value = '202611'; $('ks-maky').dataset.init = '1'; }

    updateCTBHint();
    updatePTHint();
    updatePCCashHint();
    togglePCFields();
  }

  function updateCTBHint() {
    const maSP = $('ctb-masp').value;
    const sp = engine.tables.SAN_PHAM.find(x => x.MaSP === maSP);
    const tk = engine.vw_TonKho().find(x => x.MaSP === maSP);
    if (sp && tk) {
      $('ctb-price-hint').textContent =
        `Giá niêm yết: ${fmt(sp.GiaNiemYet)}đ · Tồn kho: ${tk.TonKho} · Còn có thể bán: ${tk.CoTheBan}`;
      $('ctb-dongia').value = sp.GiaNiemYet;
    }
  }

  function updatePTHint() {
    const maHD = $('pt-mahd').value;
    const hd = engine.tables.HOA_DON.find(x => x.MaHD === maHD);
    if (!hd) return;
    const tongHD = engine.tables.CHI_TIET_BAN
      .filter(c => c.MaHD === maHD)
      .reduce((s, c) => s + c.SoLuongBan * c.DonGiaBan, 0);
    const daThu = engine.tables.PHIEU_THU
      .filter(p => p.MaHD === maHD)
      .reduce((s, p) => s + p.SoTien, 0);
    const conLai = Math.max(0, tongHD - daThu);
    $('pt-hd-info').textContent =
      `Hóa đơn ${maHD} (ngày ${hd.NgayBan}): Tổng ${fmt(tongHD)}đ · Đã thu ${fmt(daThu)}đ · Còn lại ${fmt(conLai)}đ.`;
    if (conLai > 0) $('pt-sotien').value = conLai;
  }

  function updatePCCashHint() {
    $('pc-cash-hint').textContent = `Số dư quỹ tiền mặt hiện tại (TK 111): ${fmt(getCashBalance())}đ (R26 không được âm).`;
  }

  function togglePCFields() {
    const loai = $('pc-loaichi').value;
    $('pc-wrap-pn').style.opacity = loai === 'Trả NCC' ? '1' : '0.45';
    $('pc-wrap-tk').style.opacity = loai === 'Chi phí' ? '1' : '0.45';
  }

  /* -------------------------------------------------------------------
     3. Dòng định khoản động cho Bút toán thủ công
     ------------------------------------------------------------------- */
  function createDKRow(preset = {}) {
    const div = document.createElement('div');
    div.className = 'dk-row';

    const tkOpts = engine.tables.TAI_KHOAN.map(t =>
      `<option value="${esc(t.MaTK)}" ${preset.MaTK === t.MaTK ? 'selected' : ''}>${esc(t.MaTK)} - ${esc(t.TenTK)}${t.LaTKChiTiet ? '' : ' [TH]'}</option>`
    ).join('');

    const khOpts = '<option value="">-- Đối tượng --</option>' +
      engine.tables.KHACH_HANG.map(k => `<option value="KH:${esc(k.MaKH)}">KH: ${esc(k.MaKH)}</option>`).join('') +
      engine.tables.NHA_CUNG_CAP.map(n => `<option value="NCC:${esc(n.MaNCC)}">NCC: ${esc(n.MaNCC)}</option>`).join('');

    div.innerHTML = `
      <select class="dk-tk" title="Tài khoản">${tkOpts}</select>
      <input type="number" class="dk-no" placeholder="Nợ" min="0" step="1000" value="${preset.SoTienNo || 0}" title="Số tiền Nợ">
      <input type="number" class="dk-co" placeholder="Có" min="0" step="1000" value="${preset.SoTienCo || 0}" title="Số tiền Có">
      <select class="dk-obj" title="Đối tượng công nợ (TK 131/331)">${khOpts}</select>
      <button type="button" class="btn btn-small btn-danger dk-del" title="Xóa dòng">✕</button>
    `;

    div.querySelector('.dk-del').addEventListener('click', () => {
      if ($('bt-dk-rows').children.length > 1) div.remove();
    });
    return div;
  }

  function initManualDKRows() {
    const wrap = $('bt-dk-rows');
    wrap.innerHTML = '';
    wrap.appendChild(createDKRow({ MaTK: '111', SoTienNo: 10000000, SoTienCo: 0 }));
    wrap.appendChild(createDKRow({ MaTK: '112', SoTienNo: 0, SoTienCo: 10000000 }));
  }

  /* -------------------------------------------------------------------
     4. Hiển thị luồng Trigger từng bước ở Cột phải (Backend)
     ------------------------------------------------------------------- */
  function showTransactionResult(res, showAllImmediately = false) {
    state.lastResult = res;
    if (!res || !res.logs) {
      state.visibleSteps = 0;
    } else {
      state.visibleSteps = showAllImmediately ? res.logs.length : (res.logs.length > 0 ? 1 : 0);
    }
    renderTrace();
    renderSelfCheck();
    refreshFormOptions();
    renderDataView();
  }

  function renderTrace() {
    const res = state.lastResult;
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

    if (!res) {
      badge.textContent = 'Sẵn sàng';
      badge.className = 'badge badge-idle';
      titleEl.textContent = 'Chưa có giao dịch mới';
      sqlEl.textContent = '-- Chờ lệnh thực thi...';
      stepsEl.innerHTML = '';
      alertEl.className = 'trace-alert hidden';
      counterEl.textContent = '';
      cursorWrap.classList.add('hidden');
      trigWrap.classList.add('hidden');
      $('btn-step-prev').disabled = true;
      $('btn-step-next').disabled = true;
      $('btn-step-all').disabled = true;
      return;
    }

    const total = res.logs.length;
    const shown = Math.min(state.visibleSteps, total);
    const finished = shown >= total;

    titleEl.textContent = res.title;
    sqlEl.textContent = res.sql;
    counterEl.textContent = `Bước ${shown} / ${total}`;

    $('btn-step-prev').disabled = shown <= 1;
    $('btn-step-next').disabled = finished;
    $('btn-step-all').disabled = finished;

    if (finished) {
      badge.textContent = res.ok ? 'COMMIT' : `ROLLBACK (${res.rule || 'LỖI'})`;
      badge.className = 'badge ' + (res.ok ? 'badge-commit' : 'badge-rollback');
    } else {
      badge.textContent = `Đang chạy bước ${shown}/${total}...`;
      badge.className = 'badge badge-idle';
    }

    stepsEl.innerHTML = res.logs.slice(0, shown).map((log, idx) => {
      const isCurr = idx === shown - 1 ? ' current' : '';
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

    if (finished) {
      if (res.ok) {
        const extraMsg = res.messages && res.messages.length
          ? '<br><small>' + res.messages.map(esc).join('<br>') + '</small>'
          : '';
        alertEl.className = 'trace-alert ok';
        alertEl.innerHTML = `✓ COMMIT — Giao dịch đã được lưu thành công.${extraMsg}`;
      } else {
        alertEl.className = 'trace-alert err';
        alertEl.innerHTML = `✗ RAISERROR [${esc(res.rule || 'SQL')}] — ${esc(res.error)}<br><small>Giao dịch đã ROLLBACK, dữ liệu giữ nguyên như trước khi chạy.</small>`;
      }
    } else {
      alertEl.className = 'trace-alert hidden';
    }

    if (res.cursorSteps && res.cursorSteps.length > 0) {
      cursorWrap.classList.remove('hidden');
      const cols = Object.keys(res.cursorSteps[0]).filter(k => k !== 'chiTietGiaVon');
      cursorTable.innerHTML = buildSimpleTable(cols, res.cursorSteps);
    } else {
      cursorWrap.classList.add('hidden');
    }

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

  /* -------------------------------------------------------------------
     5. Các tab xem dữ liệu Backend
     ------------------------------------------------------------------- */
  function buildSimpleTable(cols, rows, numericCols = new Set(), highlightIndex = -1) {
    if (!rows || rows.length === 0) {
      return '<p class="hint" style="padding:12px">Không có dữ liệu.</p>';
    }
    const thead = '<tr>' + cols.map(c => `<th class="${numericCols.has(c) ? 'num' : ''}">${esc(c)}</th>`).join('') + '</tr>';
    const tbody = rows.map((r, idx) => {
      const cls = idx === highlightIndex ? ' class="row-highlight"' : '';
      return `<tr${cls}>` + cols.map(c => {
        const v = r[c];
        if (numericCols.has(c) && typeof v === 'number') {
          return `<td class="num">${fmt(v)}</td>`;
        }
        return `<td>${esc(v)}</td>`;
      }).join('') + '</tr>';
    }).join('');
    return `<table class="data-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;
  }

  function renderDataView() {
    const toolbar = $('data-toolbar');
    const content = $('data-content');
    toolbar.innerHTML = '';

    if (state.activeView === 'tonkho') {
      const rows = engine.vw_TonKho();
      toolbar.innerHTML = `<span class="hint" style="margin:0">View <code>vw_TonKho</code> — Tổng ${rows.length} sản phẩm</span>`;
      const numCols = new Set(['TongNhap', 'TongDaBan', 'TongDaXuat', 'TonKho', 'CoTheBan', 'GiaTriTon']);
      content.innerHTML = buildSimpleTable(
        ['MaSP', 'TenSP', 'TongNhap', 'TongDaBan', 'TongDaXuat', 'TonKho', 'CoTheBan', 'GiaTriTon'],
        rows,
        numCols
      );
      return;
    }

    if (state.activeView === 'congno') {
      const khRows = engine.vw_CongNoKhachHang();
      const nccRows = engine.vw_CongNoNhaCungCap();
      toolbar.innerHTML = `<span class="hint" style="margin:0">Số âm ở <code>ConPhaiThu</code> là khách đặt cọc trước khi giao hàng.</span>`;
      content.innerHTML = `
        <h4 class="section-heading" style="padding:0 10px">Công nợ Phải thu Khách hàng — <code>vw_CongNoKhachHang</code> (TK 131)</h4>
        ${buildSimpleTable(['MaKH', 'HoTen', 'PhatSinhNo', 'PhatSinhCo', 'ConPhaiThu'], khRows, new Set(['PhatSinhNo', 'PhatSinhCo', 'ConPhaiThu']))}
        <h4 class="section-heading" style="padding:0 10px">Công nợ Phải trả Nhà cung cấp — <code>vw_CongNoNhaCungCap</code> (TK 331)</h4>
        ${buildSimpleTable(['MaNCC', 'TenNCC', 'PhatSinhCo', 'PhatSinhNo', 'ConPhaiTra'], nccRows, new Set(['PhatSinhCo', 'PhatSinhNo', 'ConPhaiTra']))}
      `;
      return;
    }

    if (state.activeView === 'socai') {
      toolbar.innerHTML = `
        <label style="display:flex;align-items:center;gap:8px;font-weight:700">Lọc loại bút toán:
          <select id="socai-filter">
            <option value="ALL">Tất cả</option>
            <option value="Tự động">Tự động</option>
            <option value="Thủ công">Thủ công</option>
            <option value="Kết chuyển">Kết chuyển</option>
          </select>
        </label>
      `;
      const sel = $('socai-filter');
      sel.value = state.selectedSoCaiFilter;
      sel.addEventListener('change', () => {
        state.selectedSoCaiFilter = sel.value;
        renderDataView();
      });

      const joined = [];
      for (const bt of [...engine.tables.BUT_TOAN].reverse()) {
        if (state.selectedSoCaiFilter !== 'ALL' && bt.LoaiBT !== state.selectedSoCaiFilter) continue;
        const dks = engine.tables.DINH_KHOAN
          .filter(d => d.MaBT === bt.MaBT)
          .sort((a, b) => a.STT - b.STT);
        const chungTu = bt.MaPN || bt.MaPT || bt.MaPX || bt.MaPC || bt.MaNV || '';
        for (const d of dks) {
          joined.push({
            MaBT: bt.MaBT,
            Ngay: bt.NgayHachToan,
            LoaiBT: bt.LoaiBT,
            ChungTu: chungTu,
            DienGiai: bt.DienGiai,
            MaTK: d.MaTK,
            No: d.SoTienNo,
            Co: d.SoTienCo,
            DoiTuong: d.MaKH || d.MaNCC || ''
          });
        }
      }
      content.innerHTML = buildSimpleTable(
        ['MaBT', 'Ngay', 'LoaiBT', 'ChungTu', 'DienGiai', 'MaTK', 'No', 'Co', 'DoiTuong'],
        joined,
        new Set(['No', 'Co'])
      );
      return;
    }

    if (state.activeView === 'cdps') {
      const kyOpts = engine.tables.KY_KE_TOAN.map(k =>
        `<option value="${esc(k.MaKy)}" ${k.MaKy === state.selectedKyCDPS ? 'selected' : ''}>Kỳ ${esc(k.MaKy)} (${esc(k.TuNgay)} → ${esc(k.DenNgay)})${k.DaKhoaSo ? ' [Đã khóa]' : ''}</option>`
      ).join('');
      toolbar.innerHTML = `
        <label style="display:flex;align-items:center;gap:8px;font-weight:700">Chọn kỳ:
          <select id="cdps-ky-select">${kyOpts}</select>
        </label>
      `;
      $('cdps-ky-select').addEventListener('change', e => {
        state.selectedKyCDPS = e.target.value;
        renderDataView();
      });

      const rows = engine.sp_BangCanDoiPhatSinh(state.selectedKyCDPS);
      const totals = rows.reduce((acc, r) => ({
        DuNoDauKy: acc.DuNoDauKy + r.DuNoDauKy,
        DuCoDauKy: acc.DuCoDauKy + r.DuCoDauKy,
        PhatSinhNo: acc.PhatSinhNo + r.PhatSinhNo,
        PhatSinhCo: acc.PhatSinhCo + r.PhatSinhCo,
        DuNoCuoiKy: acc.DuNoCuoiKy + r.DuNoCuoiKy,
        DuCoCuoiKy: acc.DuCoCuoiKy + r.DuCoCuoiKy
      }), { DuNoDauKy: 0, DuCoDauKy: 0, PhatSinhNo: 0, PhatSinhCo: 0, DuNoCuoiKy: 0, DuCoCuoiKy: 0 });

      const bodyHtml = rows.map(r => `
        <tr>
          <td><strong>${esc(r.MaTK)}</strong></td>
          <td>${esc(r.TenTK)}</td>
          <td class="num">${fmt(r.DuNoDauKy)}</td>
          <td class="num">${fmt(r.DuCoDauKy)}</td>
          <td class="num">${fmt(r.PhatSinhNo)}</td>
          <td class="num">${fmt(r.PhatSinhCo)}</td>
          <td class="num">${fmt(r.DuNoCuoiKy)}</td>
          <td class="num">${fmt(r.DuCoCuoiKy)}</td>
        </tr>
      `).join('');

      content.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>MaTK</th><th>TenTK</th>
              <th class="num">Dư Nợ ĐK</th><th class="num">Dư Có ĐK</th>
              <th class="num">PS Nợ</th><th class="num">PS Có</th>
              <th class="num">Dư Nợ CK</th><th class="num">Dư Có CK</th>
            </tr>
          </thead>
          <tbody>${bodyHtml}</tbody>
          <tfoot>
            <tr>
              <td colspan="2">TỔNG CỘNG</td>
              <td class="num">${fmt(totals.DuNoDauKy)}</td>
              <td class="num">${fmt(totals.DuCoDauKy)}</td>
              <td class="num">${fmt(totals.PhatSinhNo)}</td>
              <td class="num">${fmt(totals.PhatSinhCo)}</td>
              <td class="num">${fmt(totals.DuNoCuoiKy)}</td>
              <td class="num">${fmt(totals.DuCoCuoiKy)}</td>
            </tr>
          </tfoot>
        </table>
      `;
      return;
    }

    if (state.activeView === 'tables') {
      const tableNames = Object.keys(engine.tables);
      const opts = tableNames.map(name =>
        `<option value="${name}" ${name === state.selectedTable ? 'selected' : ''}>${name} (${engine.tables[name].length} dòng)</option>`
      ).join('');
      toolbar.innerHTML = `
        <label style="display:flex;align-items:center;gap:8px;font-weight:700">Chọn bảng (18 bảng):
          <select id="raw-table-select">${opts}</select>
        </label>
      `;
      $('raw-table-select').addEventListener('change', e => {
        state.selectedTable = e.target.value;
        renderDataView();
      });

      const rows = engine.tables[state.selectedTable] || [];
      const cols = rows.length > 0 ? Object.keys(rows[0]) : [];
      const numCols = new Set(['GiaNiemYet', 'DonGiaNhap', 'DonGiaBan', 'SoTien', 'GiaVon', 'SoTienNo', 'SoTienCo', 'SoLuongNhap', 'SoLuongBan', 'SoLuongTang']);
      content.innerHTML = buildSimpleTable(cols, rows, numCols);
    }
  }

  /* -------------------------------------------------------------------
     6. TAB MỚI 1: KỊCH BẢN TEST — KHỚP ĐỦ FILE 04_QLBH_GiaDung_test_2.sql
     ------------------------------------------------------------------- */
  function makeQueryResult(title, sql, summaryText, viewToOpen) {
    if (viewToOpen) {
      state.activeView = viewToOpen;
      document.querySelectorAll('.data-tabs .tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.view === viewToOpen);
      });
    }
    return {
      ok: true,
      status: 'COMMIT',
      title,
      sql,
      logs: [
        { step: 1, source: 'ENGINE', type: 'info', message: `Thực thi truy vấn: ${title}`, rule: null },
        { step: 2, source: 'RESULT', type: 'commit', message: summaryText, rule: null }
      ],
      triggerSqls: [],
      cursorSteps: [],
      messages: [summaryText]
    };
  }

  const TEST_SCENARIOS = [
    // --- XEM KẾT QUẢ ---
    {
      id: 'T01', group: '1. Xem kết quả (Views & Báo cáo)',
      name: 'Xem tồn kho (vw_TonKho)',
      sql: 'SELECT * FROM vw_TonKho;',
      expectOk: true, expectLabel: 'COMMIT — 15 sản phẩm có tồn & giá trị tồn',
      run() {
        const rows = engine.vw_TonKho();
        const sp1 = rows.find(r => r.MaSP === 'SP001');
        return makeQueryResult(
          'SELECT * FROM vw_TonKho',
          this.sql,
          `Trả về ${rows.length} sản phẩm. SP001: Tồn ${sp1.TonKho}, Có thể bán ${sp1.CoTheBan}, Giá trị tồn ${fmt(sp1.GiaTriTon)}đ.`,
          'tonkho'
        );
      }
    },
    {
      id: 'T02', group: '1. Xem kết quả (Views & Báo cáo)',
      name: 'Xem công nợ khách hàng (vw_CongNoKhachHang)',
      sql: 'SELECT * FROM vw_CongNoKhachHang;',
      expectOk: true, expectLabel: 'COMMIT — KH09 âm -3.000.000đ (đặt cọc HD010)',
      run() {
        const rows = engine.vw_CongNoKhachHang();
        const kh09 = rows.find(r => r.MaKH === 'KH09');
        return makeQueryResult(
          'SELECT * FROM vw_CongNoKhachHang',
          this.sql,
          `Trả về ${rows.length} khách hàng. KH09 còn phải thu: ${fmt(kh09 ? kh09.ConPhaiThu : 0)}đ (khách trả trước).`,
          'congno'
        );
      }
    },
    {
      id: 'T03', group: '1. Xem kết quả (Views & Báo cáo)',
      name: 'Xem công nợ nhà cung cấp (vw_CongNoNhaCungCap)',
      sql: 'SELECT * FROM vw_CongNoNhaCungCap;',
      expectOk: true, expectLabel: 'COMMIT — PN008, PN009, PN010 còn nợ NCC',
      run() {
        const rows = engine.vw_CongNoNhaCungCap();
        const conNo = rows.filter(r => r.ConPhaiTra > 0).map(r => `${r.MaNCC}: ${fmt(r.ConPhaiTra)}đ`).join('; ');
        return makeQueryResult('SELECT * FROM vw_CongNoNhaCungCap', this.sql, `Còn nợ NCC: ${conNo}`, 'congno');
      }
    },
    {
      id: 'T04', group: '1. Xem kết quả (Views & Báo cáo)',
      name: 'Bảng cân đối số phát sinh tháng 10',
      sql: "EXEC sp_BangCanDoiPhatSinh @MaKy = '202610';",
      expectOk: true, expectLabel: 'COMMIT — Tổng PS Nợ = Tổng PS Có',
      run() {
        state.selectedKyCDPS = '202610';
        const rows = engine.sp_BangCanDoiPhatSinh('202610');
        const no = rows.reduce((s, r) => s + r.PhatSinhNo, 0);
        const co = rows.reduce((s, r) => s + r.PhatSinhCo, 0);
        return makeQueryResult(
          'sp_BangCanDoiPhatSinh (202610)',
          this.sql,
          `Kỳ 202610: ${rows.length} TK, Tổng PS Nợ = ${fmt(no)}đ, Tổng PS Có = ${fmt(co)}đ (${no === co ? 'Cân' : 'Lệch'}).`,
          'cdps'
        );
      }
    },
    {
      id: 'T05', group: '1. Xem kết quả (Views & Báo cáo)',
      name: 'Xem bút toán & giá vốn bình quân PX010 (HD011)',
      sql: "SELECT * FROM GIA_VON_XUAT WHERE MaPX = 'PX010'; -- 2 tủ lạnh SP001 bình quân",
      expectOk: true, expectLabel: 'COMMIT — Giá vốn 2 SP001 = 11.164.286đ',
      run() {
        const gvx = engine.tables.GIA_VON_XUAT.find(g => g.MaPX === 'PX010' && g.MaSP === 'SP001');
        return makeQueryResult(
          'Kiểm tra bút toán & GIA_VON_XUAT của PX010',
          this.sql,
          `PX010 (HD011, 2 tủ lạnh SP001): GiaVon = ${fmt(gvx ? gvx.GiaVon : 0)}đ (bình quân từ PN001 5,6tr và PN010 5,55tr).`,
          'socai'
        );
      }
    },

    // --- BÁN HÀNG, KHO, KHUYẾN MÃI ---
    {
      id: 'T06', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R1 hợp lệ: bán 1 SP009 (còn tồn) rồi xóa dòng test',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP009', 1, 0, 1790000, 10, NULL); -- + DELETE dọn",
      expectOk: true, expectLabel: 'COMMIT (Hợp lệ)',
      run() {
        const res = engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1790000, ThueSuat: 10, MaKM: null });
        if (res.ok) engine.deleteChiTietBan('HD010', 'SP009');
        return res;
      }
    },
    {
      id: 'T07', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R1 lỗi: bán SP013 khi chưa nhập hàng',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP013', 1, 0, 690000, 10, NULL);",
      expectOk: false, expectRule: 'R1', expectLabel: 'ROLLBACK — Lỗi R1 (không đủ hàng)',
      run() {
        return engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP013', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 690000, ThueSuat: 10, MaKM: null });
      }
    },
    {
      id: 'T08', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R1 phía nhập: nhập 2 SP013, bán 2, sửa nhập xuống 1',
      sql: "INSERT PN011 (2 SP013) -> bán 2 -> UPDATE CHI_TIET_NHAP SET SoLuongNhap = 1 -> dọn",
      expectOk: false, expectRule: 'R1', expectLabel: 'ROLLBACK — Lỗi R1 phía nhập',
      run() {
        engine.insertPhieuNhap({ MaPN: 'PN011', NgayNhap: '2026-12-10', SoHoaDonNCC: '0009999', MaNV: 'NV07', MaNCC: 'NCC08' });
        engine.insertChiTietNhap({ MaPN: 'PN011', MaSP: 'SP013', SoLuongNhap: 2, DonGiaNhap: 480000, ThueSuat: 10 });
        engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP013', SoLuongBan: 2, SoLuongTang: 0, DonGiaBan: 690000, ThueSuat: 10, MaKM: null });
        const res = engine.updateChiTietNhap('PN011', 'SP013', { SoLuongNhap: 1 });
        engine.deleteChiTietBan('HD010', 'SP013');
        engine.deletePhieuNhap('PN011');
        return res;
      }
    },
    {
      id: 'T09', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R2 lỗi: xóa dòng chi tiết duy nhất của PN010',
      sql: "DELETE FROM CHI_TIET_NHAP WHERE MaPN = 'PN010';",
      expectOk: false, expectRule: 'R2', expectLabel: 'ROLLBACK — Lỗi R2 (còn >= 1 dòng)',
      run() {
        return engine.deleteChiTietNhap('PN010', null);
      }
    },
    {
      id: 'T10', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R3 lỗi: NV02 (Bán hàng) lập Phiếu thu',
      sql: "INSERT INTO PHIEU_THU VALUES ('PT013', '2026/12/10', 1000000, N'Tiền mặt', 'HD010', 'NV02');",
      expectOk: false, expectRule: 'R3', expectLabel: 'ROLLBACK — Lỗi R3 (sai chức vụ)',
      run() {
        return engine.insertPhieuThu({ MaPT: 'PT013', NgayThu: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV02' });
      }
    },
    {
      id: 'T11', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R4 lỗi: bán dưới giá niêm yết không gắn mã KM',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP008', 1, 0, 1200000, 10, NULL);",
      expectOk: false, expectRule: 'R4', expectLabel: 'ROLLBACK — Lỗi R4 (thiếu MaKM)',
      run() {
        return engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP008', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1200000, ThueSuat: 10, MaKM: null });
      }
    },
    {
      id: 'T12', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R5 lỗi: HD010 (12/11) áp dụng KM01 (tháng 9)',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP001', 1, 0, 6291000, 10, 'KM01');",
      expectOk: false, expectRule: 'R5', expectLabel: 'ROLLBACK — Lỗi R5 (ngoài thời gian KM)',
      run() {
        return engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP001', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 6291000, ThueSuat: 10, MaKM: 'KM01' });
      }
    },
    {
      id: 'T13', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R6 hợp lệ: tặng 1 SP015 theo KM09 (Tặng kèm) rồi xóa',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP015', 0, 1, 0, 10, 'KM09'); -- + DELETE dọn",
      expectOk: true, expectLabel: 'COMMIT (Hợp lệ)',
      run() {
        const res = engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP015', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 0, ThueSuat: 10, MaKM: 'KM09' });
        if (res.ok) engine.deleteChiTietBan('HD010', 'SP015');
        return res;
      }
    },
    {
      id: 'T14', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R6 lỗi: hàng tặng không gắn mã khuyến mãi',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP014', 0, 1, 0, 10, NULL);",
      expectOk: false, expectRule: 'R6', expectLabel: 'ROLLBACK — Lỗi R6 (phải gắn KM Tặng kèm)',
      run() {
        return engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 0, ThueSuat: 10, MaKM: null });
      }
    },
    {
      id: 'T15', group: '2. Bán hàng, Kho, Khuyến mãi (R1–R7)',
      name: 'R7 lỗi: dòng hàng tặng (SL bán = 0) nhưng có đơn giá',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD010', 'SP014', 0, 1, 50000, 10, 'KM09');",
      expectOk: false, expectRule: 'R7', expectLabel: 'ROLLBACK — Lỗi R7 (CHECK DonGiaBan = 0)',
      run() {
        return engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 50000, ThueSuat: 10, MaKM: 'KM09' });
      }
    },

    // --- THU TIỀN, XUẤT KHO ---
    {
      id: 'T16', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R8 lỗi: thu tiền ngày 01/11 trước ngày bán HD010 (12/11)',
      sql: "INSERT INTO PHIEU_THU VALUES ('PT013', '2026/11/01', 1000000, N'Tiền mặt', 'HD010', 'NV05');",
      expectOk: false, expectRule: 'R8', expectLabel: 'ROLLBACK — Lỗi R8 (NgayThu < NgayBan)',
      run() {
        return engine.insertPhieuThu({ MaPT: 'PT013', NgayThu: '2026-11-01', SoTien: 1000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV05' });
      }
    },
    {
      id: 'T17', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R9 lỗi: thu 20 triệu vượt tổng tiền HD010 (12,99tr)',
      sql: "INSERT INTO PHIEU_THU VALUES ('PT013', '2026/12/10', 20000000, N'Tiền mặt', 'HD010', 'NV05');",
      expectOk: false, expectRule: 'R9', expectLabel: 'ROLLBACK — Lỗi R9 (tổng thu > tổng HĐ)',
      run() {
        return engine.insertPhieuThu({ MaPT: 'PT013', NgayThu: '2026-12-10', SoTien: 20000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV05' });
      }
    },
    {
      id: 'T18', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R10 lỗi: lập HD012 (10/12), xuất kho ngày 01/12',
      sql: "INSERT HD012 (10/12) -> CTB SP009 -> INSERT PX011 ('2026/12/01', 'HD012') -> dọn",
      expectOk: false, expectRule: 'R10', expectLabel: 'ROLLBACK — Lỗi R10 (NgayXuat < NgayBan)',
      run() {
        engine.insertHoaDon({ MaHD: 'HD012', NgayBan: '2026-12-10', MaNV: 'NV02', MaKH: 'KH02' });
        engine.insertChiTietBan({ MaHD: 'HD012', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1790000, ThueSuat: 10, MaKM: null });
        const res = engine.insertPhieuXuat({ MaPX: 'PX011', NgayXuat: '2026-12-01', MaHD: 'HD012', MaNV: 'NV07' });
        engine.deleteHoaDon('HD012');
        return res;
      }
    },
    {
      id: 'T19', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R11 lỗi: xuất kho HD010 khi mới cọc 3 triệu',
      sql: "INSERT INTO PHIEU_XUAT VALUES ('PX011', '2026/12/10', 'HD010', 'NV07');",
      expectOk: false, expectRule: 'R11', expectLabel: 'ROLLBACK — Lỗi R11 (chưa thu đủ tiền)',
      run() {
        return engine.insertPhieuXuat({ MaPX: 'PX011', NgayXuat: '2026-12-10', MaHD: 'HD010', MaNV: 'NV07' });
      }
    },
    {
      id: 'T20', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R11 hợp lệ: thu nốt 9.990.000đ -> xuất kho PX011 -> hủy dọn',
      sql: "INSERT PT013 (9.990.000) -> INSERT PX011 (HD010) -> DELETE PX011, PT013",
      expectOk: true, expectLabel: 'COMMIT — Ghi nhận doanh thu & giá vốn HD010',
      run() {
        engine.insertPhieuThu({ MaPT: 'PT013', NgayThu: '2026-12-10', SoTien: 9990000, HinhThucTT: 'Chuyển khoản', MaHD: 'HD010', MaNV: 'NV05' });
        const res = engine.insertPhieuXuat({ MaPX: 'PX011', NgayXuat: '2026-12-10', MaHD: 'HD010', MaNV: 'NV07' });
        if (res.ok) engine.deletePhieuXuat('PX011');
        engine.deletePhieuThu('PT013');
        return res;
      }
    },
    {
      id: 'T21', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R12 lỗi: xuất kho lần 2 cho HD001',
      sql: "INSERT INTO PHIEU_XUAT VALUES ('PX011', '2026/12/10', 'HD001', 'NV07');",
      expectOk: false, expectRule: 'R12', expectLabel: 'ROLLBACK — Lỗi R12 (UNIQUE MaHD)',
      run() {
        return engine.insertPhieuXuat({ MaPX: 'PX011', NgayXuat: '2026-12-10', MaHD: 'HD001', MaNV: 'NV07' });
      }
    },
    {
      id: 'T22', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R13 lỗi: thêm chi tiết bán vào HD011 đã xuất kho',
      sql: "INSERT INTO CHI_TIET_BAN VALUES ('HD011', 'SP009', 1, 0, 1790000, 10, NULL);",
      expectOk: false, expectRule: 'R13', expectLabel: 'ROLLBACK — Lỗi R13 (HĐ đã xuất kho)',
      run() {
        return engine.insertChiTietBan({ MaHD: 'HD011', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1790000, ThueSuat: 10, MaKM: null });
      }
    },
    {
      id: 'T23', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R13 lỗi: xóa phiếu thu PT012 của HD011 đã xuất kho',
      sql: "DELETE FROM PHIEU_THU WHERE MaPT = 'PT012';",
      expectOk: false, expectRule: 'R13', expectLabel: 'ROLLBACK — Lỗi R13 (PT của HĐ đã xuất)',
      run() {
        return engine.deletePhieuThu('PT012');
      }
    },
    {
      id: 'T24', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R25 lỗi: hủy phiếu xuất cũ PX009 (không phải gần nhất)',
      sql: "DELETE FROM PHIEU_XUAT WHERE MaPX = 'PX009';",
      expectOk: false, expectRule: 'R25', expectLabel: 'ROLLBACK — Lỗi R25 (chỉ hủy phiếu gần nhất)',
      run() {
        return engine.deletePhieuXuat('PX009');
      }
    },
    {
      id: 'T25', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'R1 phía xuất kho: nhập 10/12, bán 01/12, xuất 05/12',
      sql: "PN012 (10/12, 2 SP013) -> HD013 (01/12) -> PT014 -> PX012 (05/12) -> dọn",
      expectOk: false, expectRule: 'R1', expectLabel: 'ROLLBACK — Lỗi R1 (ngày 05/12 chưa có hàng)',
      run() {
        engine.insertPhieuNhap({ MaPN: 'PN012', NgayNhap: '2026-12-10', SoHoaDonNCC: '0009998', MaNV: 'NV07', MaNCC: 'NCC08' });
        engine.insertChiTietNhap({ MaPN: 'PN012', MaSP: 'SP013', SoLuongNhap: 2, DonGiaNhap: 480000, ThueSuat: 10 });
        engine.insertHoaDon({ MaHD: 'HD013', NgayBan: '2026-12-01', MaNV: 'NV02', MaKH: 'KH02' });
        engine.insertChiTietBan({ MaHD: 'HD013', MaSP: 'SP013', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 690000, ThueSuat: 10, MaKM: null });
        engine.insertPhieuThu({ MaPT: 'PT014', NgayThu: '2026-12-01', SoTien: 690000, HinhThucTT: 'Tiền mặt', MaHD: 'HD013', MaNV: 'NV05' });
        const res = engine.insertPhieuXuat({ MaPX: 'PX012', NgayXuat: '2026-12-05', MaHD: 'HD013', MaNV: 'NV07' });
        engine.deletePhieuThu('PT014');
        engine.deleteHoaDon('HD013');
        engine.deletePhieuNhap('PN012');
        return res;
      }
    },
    {
      id: 'T26', group: '3. Thu tiền, Xuất kho (R8–R13, R25, MERGE)',
      name: 'MERGE sửa phiếu thu tiền mặt PT011 -> Chuyển khoản -> trả lại',
      sql: "UPDATE PHIEU_THU SET HinhThucTT = N'Chuyển khoản' WHERE MaPT = 'PT011'; -- + trả lại",
      expectOk: true, expectLabel: 'COMMIT — Đồng bộ MERGE, không báo R26 oan',
      run() {
        const res = engine.updatePhieuThu('PT011', { HinhThucTT: 'Chuyển khoản' });
        if (res.ok) engine.updatePhieuThu('PT011', { HinhThucTT: 'Tiền mặt' });
        return res;
      }
    },

    // --- MUA HÀNG, CÔNG NỢ ---
    {
      id: 'T27', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R14 lỗi: Phiếu chi loại Chi phí nhưng gắn MaPN',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 1000000, N'Tiền mặt', N'Chi phí', 'PN010', NULL, N'Sai loại chi', 'NV11');",
      expectOk: false, expectRule: 'R14', expectLabel: 'ROLLBACK — Lỗi R14 (CHECK LoaiChi)',
      run() {
        return engine.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Sai loại chi', MaNV: 'NV11' });
      }
    },
    {
      id: 'T28', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R15 lỗi: Phiếu chi Chi phí ghi vào TK 632',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 1000000, N'Tiền mặt', N'Chi phí', NULL, '632', N'Sai tài khoản', 'NV11');",
      expectOk: false, expectRule: 'R15', expectLabel: 'ROLLBACK — Lỗi R15 (chỉ 641/642)',
      run() {
        return engine.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '632', DienGiai: 'Sai tài khoản', MaNV: 'NV11' });
      }
    },
    {
      id: 'T29', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R16 lỗi: trả tiền NCC ngày 01/11 trước ngày nhập PN010 (03/11)',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/11/01', 1000000, N'Chuyển khoản', N'Trả NCC', 'PN010', NULL, N'Trả trước ngày nhập', 'NV11');",
      expectOk: false, expectRule: 'R16', expectLabel: 'ROLLBACK — Lỗi R16 (NgayChi < NgayNhap)',
      run() {
        return engine.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-11-01', SoTien: 1000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Trả trước ngày nhập', MaNV: 'NV11' });
      }
    },
    {
      id: 'T30', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R17 lỗi: trả 40 triệu vượt giá trị PN010 (30.525.000đ)',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 40000000, N'Chuyển khoản', N'Trả NCC', 'PN010', NULL, N'Trả quá', 'NV11');",
      expectOk: false, expectRule: 'R17', expectLabel: 'ROLLBACK — Lỗi R17 (trả vượt PN)',
      run() {
        return engine.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 40000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Trả quá', MaNV: 'NV11' });
      }
    },
    {
      id: 'T31', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R17 hợp lệ: trả đủ 30.525.000đ cho PN010 rồi xóa',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 30525000, N'Chuyển khoản', N'Trả NCC', 'PN010', NULL, N'Trả đủ PN010', 'NV11'); -- + DELETE dọn",
      expectOk: true, expectLabel: 'COMMIT (Hợp lệ)',
      run() {
        const res = engine.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 30525000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Trả đủ PN010', MaNV: 'NV11' });
        if (res.ok) engine.deletePhieuChi('PC015');
        return res;
      }
    },
    {
      id: 'T32', group: '4. Mua hàng, Công nợ, Quỹ tiền mặt (R14–R17, R26)',
      name: 'R26 lỗi: chi tiền mặt 60 triệu vượt quỹ 111',
      sql: "INSERT INTO PHIEU_CHI VALUES ('PC015', '2026/12/10', 60000000, N'Tiền mặt', N'Chi phí', NULL, '642', N'Chi vượt quỹ', 'NV11');",
      expectOk: false, expectRule: 'R26', expectLabel: 'ROLLBACK — Lỗi R26 (quỹ 111 không đủ)',
      run() {
        return engine.insertPhieuChi({ MaPC: 'PC015', NgayChi: '2026-12-10', SoTien: 60000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '642', DienGiai: 'Chi vượt quỹ', MaNV: 'NV11' });
      }
    },

    // --- KẾ TOÁN ---
    {
      id: 'T33', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R18 lỗi: bút toán thủ công không cân (Nợ 1tr / Có 900k)',
      sql: "INSERT BUT_TOAN + DINH_KHOAN (642 Nợ 1.000.000, 111 Có 900.000);",
      expectOk: false, expectRule: 'R18', expectLabel: 'ROLLBACK — Lỗi R18 (tổng Nợ <> Có)',
      run() {
        return engine.insertButToanThuCong(
          { NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Thủ công', MaNV: 'NV11' },
          [
            { STT: 1, MaTK: '642', SoTienNo: 1000000, SoTienCo: 0 },
            { STT: 2, MaTK: '111', SoTienNo: 0, SoTienCo: 900000 }
          ]
        );
      }
    },
    {
      id: 'T34', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R20 lỗi: hạch toán vào tài khoản tổng hợp 511',
      sql: "INSERT BUT_TOAN + DINH_KHOAN (111 Nợ 500.000, 511 Có 500.000);",
      expectOk: false, expectRule: 'R20', expectLabel: 'ROLLBACK — Lỗi R20 (TK tổng hợp)',
      run() {
        return engine.insertButToanThuCong(
          { NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Thủ công', MaNV: 'NV11' },
          [
            { STT: 1, MaTK: '111', SoTienNo: 500000, SoTienCo: 0 },
            { STT: 2, MaTK: '511', SoTienNo: 0, SoTienCo: 500000 }
          ]
        );
      }
    },
    {
      id: 'T35', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R28 lỗi: ghi vào TK 131 nhưng không có MaKH',
      sql: "INSERT BUT_TOAN + DINH_KHOAN (111 Nợ 500.000, 131 Có 500.000, MaKH = NULL);",
      expectOk: false, expectRule: 'R28', expectLabel: 'ROLLBACK — Lỗi R28 (TK 131 thiếu MaKH)',
      run() {
        return engine.insertButToanThuCong(
          { NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Thủ công', MaNV: 'NV11' },
          [
            { STT: 1, MaTK: '111', SoTienNo: 500000, SoTienCo: 0 },
            { STT: 2, MaTK: '131', SoTienNo: 0, SoTienCo: 500000, MaKH: null }
          ]
        );
      }
    },
    {
      id: 'T36', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R27 (chu trình) lỗi: sửa MaKH dòng 131 của PT011 thành KH02',
      sql: "UPDATE DINH_KHOAN SET MaKH = 'KH02' WHERE MaTK = '131' AND MaBT = (SELECT MaBT FROM BUT_TOAN WHERE MaPT = 'PT011');",
      expectOk: false, expectRule: 'R27', expectLabel: 'ROLLBACK — Lỗi R27 (lệch KH chứng từ gốc)',
      run() {
        const bt = engine.tables.BUT_TOAN.find(b => b.MaPT === 'PT011');
        return engine.updateDinhKhoan(
          dk => dk.MaBT === (bt ? bt.MaBT : -1) && dk.MaTK === '131',
          { MaKH: 'KH02' },
          this.sql
        );
      }
    },
    {
      id: 'T37', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R19 lỗi: dòng định khoản ghi đồng thời cả Nợ và Có',
      sql: "INSERT INTO DINH_KHOAN VALUES (1, 99, '111', 100, 100, NULL, NULL);",
      expectOk: false, expectRule: 'R19', expectLabel: 'ROLLBACK — Lỗi R19 (chỉ ghi 1 phía)',
      run() {
        return engine.insertDinhKhoanRaw({ MaBT: 1, STT: 99, MaTK: '111', SoTienNo: 100, SoTienCo: 100, MaKH: null, MaNCC: null });
      }
    },
    {
      id: 'T38', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R21 lỗi: bút toán Thủ công nhưng gắn chứng từ MaPN',
      sql: "INSERT INTO BUT_TOAN (NgayHachToan, DienGiai, LoaiBT, MaNV, MaPN) VALUES ('2026/12/10', N'Test', N'Thủ công', 'NV11', 'PN010');",
      expectOk: false, expectRule: 'R21', expectLabel: 'ROLLBACK — Lỗi R21 (CHECK LoaiBT)',
      run() {
        return engine.insertButToanRaw({ NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Thủ công', MaNV: 'NV11', MaPN: 'PN010' });
      }
    },
    {
      id: 'T39', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R22 lỗi: thêm bút toán Tự động thứ 2 cho PN010',
      sql: "INSERT INTO BUT_TOAN (NgayHachToan, DienGiai, LoaiBT, MaPN) VALUES ('2026/12/10', N'Test', N'Tự động', 'PN010');",
      expectOk: false, expectRule: 'R22', expectLabel: 'ROLLBACK — Lỗi R22 (UNIQUE MaPN)',
      run() {
        return engine.insertButToanRaw({ NgayHachToan: '2026-12-10', DienGiai: 'Test', LoaiBT: 'Tự động', MaNV: null, MaPN: 'PN010' });
      }
    },
    {
      id: 'T40', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R23 lỗi: lập hóa đơn vào tháng 10 đã khóa sổ',
      sql: "INSERT INTO HOA_DON VALUES ('HD012', '2026/10/15', 'NV02', 'KH02');",
      expectOk: false, expectRule: 'R23', expectLabel: 'ROLLBACK — Lỗi R23 (kỳ 202610 đã khóa)',
      run() {
        return engine.insertHoaDon({ MaHD: 'HD012', NgayBan: '2026-10-15', MaNV: 'NV02', MaKH: 'KH02' });
      }
    },
    {
      id: 'T41', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R23 lỗi: xóa phiếu chi PC001 thuộc tháng 8 đã khóa',
      sql: "DELETE FROM PHIEU_CHI WHERE MaPC = 'PC001';",
      expectOk: false, expectRule: 'R23', expectLabel: 'ROLLBACK — Lỗi R23 (kỳ 202608 đã khóa)',
      run() {
        return engine.deletePhieuChi('PC001');
      }
    },
    {
      id: 'T42', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R3 lỗi: NV02 (Bán hàng) khóa sổ kỳ 202611',
      sql: "UPDATE KY_KE_TOAN SET DaKhoaSo = 1, NgayKhoaSo = '2026/12/10', MaNVKhoaSo = 'NV02' WHERE MaKy = '202611';",
      expectOk: false, expectRule: 'R3', expectLabel: 'ROLLBACK — Lỗi R3 (chỉ Kế toán/Quản lý)',
      run() {
        return engine.updateKyKeToan('202611', { DaKhoaSo: 1, NgayKhoaSo: '2026-12-10', MaNVKhoaSo: 'NV02' });
      }
    },
    {
      id: 'T43', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R24 lỗi: mở lại kỳ 202609 khi kỳ 202610 đã khóa',
      sql: "UPDATE KY_KE_TOAN SET DaKhoaSo = 0, NgayKhoaSo = NULL, MaNVKhoaSo = NULL WHERE MaKy = '202609';",
      expectOk: false, expectRule: 'R24', expectLabel: 'ROLLBACK — Lỗi R24 (kỳ sau đã khóa)',
      run() {
        return engine.updateKyKeToan('202609', { DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null });
      }
    },
    {
      id: 'T44', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R24 lỗi: tạo kỳ 202613 chồng lấn tháng 12',
      sql: "INSERT INTO KY_KE_TOAN VALUES ('202613', '2026/12/20', '2027/01/19', 0, NULL, NULL);",
      expectOk: false, expectRule: 'R24', expectLabel: 'ROLLBACK — Lỗi R24 (chồng lấn kỳ)',
      run() {
        return engine.insertKyKeToan({ MaKy: '202613', TuNgay: '2026-12-20', DenNgay: '2027-01-19', DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null });
      }
    },
    {
      id: 'T45', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R24 lỗi: sửa DenNgay của kỳ 202612 đã tạo',
      sql: "UPDATE KY_KE_TOAN SET DenNgay = '2026/12/20' WHERE MaKy = '202612';",
      expectOk: false, expectRule: 'R24', expectLabel: 'ROLLBACK — Lỗi R24 (không sửa thời gian kỳ)',
      run() {
        return engine.updateKyKeToan('202612', { DenNgay: '2026-12-20' });
      }
    },
    {
      id: 'T46', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R23 lỗi: xóa kỳ 202610 đã khóa sổ',
      sql: "DELETE FROM KY_KE_TOAN WHERE MaKy = '202610';",
      expectOk: false, expectRule: 'R23', expectLabel: 'ROLLBACK — Lỗi R23 (không xóa kỳ đã khóa)',
      run() {
        return engine.deleteKyKeToan('202610');
      }
    },
    {
      id: 'T47', group: '5. Kế toán & Khóa sổ (R18–R24, R27–R28)',
      name: 'R20 lỗi: chuyển TK 642 (đã có phát sinh) thành TK tổng hợp',
      sql: "UPDATE TAI_KHOAN SET LaTKChiTiet = 0 WHERE MaTK = '642';",
      expectOk: false, expectRule: 'R20', expectLabel: 'ROLLBACK — Lỗi R20 (TK đã có phát sinh)',
      run() {
        return engine.updateTaiKhoan('642', { LaTKChiTiet: 0 });
      }
    },

    // --- CURSOR ---
    {
      id: 'T48', group: '6. Thủ tục Cursor (sp_DeXuatNhapHang & sp_KhoaSoKy)',
      name: 'Cursor sp_DeXuatNhapHang (sản phẩm còn < 5)',
      sql: 'EXEC sp_DeXuatNhapHang;',
      expectOk: true, expectLabel: 'COMMIT — In danh sách sản phẩm cần nhập thêm',
      run() {
        return engine.sp_DeXuatNhapHang();
      }
    },
    {
      id: 'T49', group: '6. Thủ tục Cursor (sp_DeXuatNhapHang & sp_KhoaSoKy)',
      name: 'Cursor sp_KhoaSoKy tháng 11 rồi mở lại & dọn bút toán kết chuyển',
      sql: "EXEC sp_KhoaSoKy @MaKy = '202611', @MaNV = 'NV11'; -- + mở lại 202611",
      expectOk: true, expectLabel: 'COMMIT — Kết chuyển 911 & 4212 kỳ 202611',
      run() {
        const res = engine.sp_KhoaSoKy('202611', 'NV11');
        if (res.ok) {
          engine.updateKyKeToan('202611', { DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null });
          engine.deleteButToan(b => b.LoaiBT === 'Kết chuyển' && b.NgayHachToan === '2026-11-30');
        }
        return res;
      }
    }
  ];

  function evaluateTest(scenario, res) {
    let passed = false;
    let actualLabel = '';
    if (scenario.expectOk) {
      passed = !!res.ok;
      actualLabel = res.ok
        ? `COMMIT${res.messages && res.messages[0] ? ' — ' + res.messages[0] : ''}`
        : `ROLLBACK [${res.rule || 'LỖI'}] — ${res.error}`;
    } else {
      passed = !res.ok && (!scenario.expectRule || res.rule === scenario.expectRule);
      actualLabel = res.ok
        ? 'COMMIT (Không báo lỗi như mong đợi!)'
        : `ROLLBACK [${res.rule || 'LỖI'}] — ${res.error}`;
    }
    state.testResults[scenario.id] = { passed, actualLabel, res };
    return passed;
  }

  function runSingleTest(id, showTrace = true) {
    const sc = TEST_SCENARIOS.find(x => x.id === id);
    if (!sc) return;
    const res = sc.run();
    evaluateTest(sc, res);
    if (showTrace) {
      showTransactionResult(res, true);
    }
    renderTestsTab();
  }

  function runAllTests() {
    engine.resetData();
    state.testResults = {};
    let lastRes = null;
    for (const sc of TEST_SCENARIOS) {
      const res = sc.run();
      evaluateTest(sc, res);
      lastRes = res;
    }
    if (lastRes) showTransactionResult(lastRes, true);
    renderTestsTab();
  }

  function renderTestsTab() {
    const container = $('test-list');
    const summaryEl = $('test-summary');
    const doneIds = Object.keys(state.testResults);
    const total = TEST_SCENARIOS.length;
    const passCount = doneIds.filter(id => state.testResults[id].passed).length;
    const failCount = doneIds.length - passCount;

    if (doneIds.length === 0) {
      summaryEl.className = 'test-summary';
      summaryEl.textContent = `Tổng ${total} kịch bản từ file 04_QLBH_GiaDung_test_2.sql. Bấm từng nút hoặc "▶ Chạy tất cả".`;
    } else {
      summaryEl.className = 'test-summary ' + (failCount === 0 ? 'all-pass' : 'has-fail');
      summaryEl.textContent = `Kết quả: Đạt ${passCount} / ${doneIds.length} kịch bản đã chạy (Tổng file 04: ${total} kịch bản${failCount > 0 ? `, Lệch: ${failCount}` : ' — Khớp 100%'}).`;
    }

    const groups = [];
    for (const sc of TEST_SCENARIOS) {
      if (!groups.includes(sc.group)) groups.push(sc.group);
    }

    container.innerHTML = groups.map(grp => {
      const items = TEST_SCENARIOS.filter(s => s.group === grp);
      return `
        <div class="test-group-title">${esc(grp)}</div>
        ${items.map(sc => {
          const r = state.testResults[sc.id];
          const cls = r ? (r.passed ? 'pass' : 'fail') : '';
          const badge = r
            ? (r.passed ? '<span class="badge badge-commit">✓ KHỚP</span>' : '<span class="badge badge-rollback">✗ LỆCH</span>')
            : '';
          return `
            <div class="test-item ${cls}">
              <div class="test-item-top">
                <span class="test-item-name"><code>${sc.id}</code> · ${esc(sc.name)}</span>
                <div style="display:flex;align-items:center;gap:6px">
                  ${badge}
                  <button type="button" class="btn btn-small btn-primary btn-run-test" data-testid="${sc.id}">Chạy</button>
                </div>
              </div>
              <div class="test-item-sql"><code>${esc(sc.sql)}</code></div>
              <div class="test-compare">
                <div class="test-box">
                  <strong>Kết quả mong đợi:</strong>
                  ${esc(sc.expectLabel)}
                </div>
                <div class="test-box test-box-actual">
                  <strong>Kết quả thực tế:</strong>
                  ${r ? esc(r.actualLabel) : '<span style="color:#94a3b8">Chưa chạy</span>'}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      `;
    }).join('');

    container.querySelectorAll('.btn-run-test').forEach(btn => {
      btn.addEventListener('click', () => runSingleTest(btn.dataset.testid, true));
    });
  }

  /* -------------------------------------------------------------------
     7. TAB MỚI 2: 28 RÀNG BUỘC R1-R28 & BẢNG TẦM ẢNH HƯỞNG
     ------------------------------------------------------------------- */
  const RULE_GROUPS = [
    {
      title: '1. Ràng buộc liên thuộc tính (CHECK — 5 ràng buộc)',
      rules: [
        { code: 'R7', desc: 'Dòng chỉ có hàng tặng (SoLuongBan = 0) thì đơn giá bán = 0.', impacts: [{ bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (SoLuongBan, DonGiaBan)' }] },
        { code: 'R14', desc: 'Phiếu chi Trả NCC phải có MaPN (MaTKChiPhi NULL); Chi phí thì ngược lại.', impacts: [{ bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (LoaiChi, MaPN, MaTKChiPhi)' }] },
        { code: 'R19', desc: 'Mỗi dòng định khoản chỉ ghi một phía: Nợ > 0 & Có = 0, hoặc ngược lại.', impacts: [{ bang: 'DINH_KHOAN', them: '+', xoa: '−', sua: '+ (SoTienNo, SoTienCo)' }] },
        { code: 'R21', desc: 'Bút toán Tự động gắn đúng 1 chứng từ & không có MaNV; Thủ công/Kết chuyển ngược lại.', impacts: [{ bang: 'BUT_TOAN', them: '+', xoa: '−', sua: '+ (LoaiBT, MaPN..MaPC, MaNV)' }] },
        { code: 'R28', desc: 'TK 131 phải có MaKH, TK 331 phải có MaNCC, TK khác không gắn đối tượng công nợ.', impacts: [{ bang: 'DINH_KHOAN', them: '+', xoa: '−', sua: '+ (MaTK, MaKH, MaNCC)' }] }
      ]
    },
    {
      title: '2. Ràng buộc liên bộ (UNIQUE / Index / Trigger — 6 ràng buộc)',
      rules: [
        { code: 'R12', desc: 'Mỗi hóa đơn chỉ được xuất kho một lần (MaHD duy nhất trên PHIEU_XUAT).', impacts: [{ bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '+ (MaHD)' }] },
        { code: 'R18', desc: 'Trong mỗi bút toán, tổng số tiền Nợ bằng tổng số tiền Có.', impacts: [{ bang: 'DINH_KHOAN', them: '+', xoa: '+', sua: '+ (SoTienNo, SoTienCo, MaBT)' }] },
        { code: 'R22', desc: 'Mỗi chứng từ gốc sinh tối đa một bút toán tự động (Unique filtered index).', impacts: [{ bang: 'BUT_TOAN', them: '+', xoa: '−', sua: '+ (MaPN, MaPT, MaPX, MaPC)' }] },
        { code: 'R24', desc: 'Kỳ kế toán không chồng lấn, không sửa thời gian; khóa/mở đúng thứ tự thời gian.', impacts: [{ bang: 'KY_KE_TOAN', them: '+', xoa: '−', sua: '+ (TuNgay, DenNgay, DaKhoaSo)' }] },
        { code: 'R25', desc: 'Phiếu xuất lập & hủy theo trình tự thời gian; chỉ hủy phiếu gần nhất, không sửa ngày/HĐ.', impacts: [{ bang: 'PHIEU_XUAT', them: '+', xoa: '+', sua: '+ (NgayXuat, MaHD)' }] },
        { code: 'R26', desc: 'Số dư quỹ tiền mặt (TK 111) không được âm.', impacts: [{ bang: 'DINH_KHOAN', them: '+', xoa: '+', sua: '+ (MaTK, SoTienNo, SoTienCo)' }, { bang: 'PHIEU_CHI / PHIEU_THU / BUT_TOAN', them: '+', xoa: '+', sua: '+ (SoTien, HinhThucTT)' }] }
      ]
    },
    {
      title: '3. Ràng buộc liên thuộc tính liên quan hệ (Trigger — 10 ràng buộc)',
      rules: [
        { code: 'R3', desc: 'Người lập chứng từ & khóa sổ phải đúng chức vụ (hoặc Quản lý).', impacts: [{ bang: 'PHIEU_NHAP, HOA_DON, PHIEU_THU, PHIEU_XUAT, PHIEU_CHI, BUT_TOAN, KY_KE_TOAN', them: '+', xoa: '−', sua: '+ (MaNV / MaNVKhoaSo)' }] },
        { code: 'R4', desc: 'Tại thời điểm thêm/sửa dòng bán, DonGiaBan < GiaNiemYet phải gắn MaKM.', impacts: [{ bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (DonGiaBan, MaKM, MaSP, SoLuongBan)' }] },
        { code: 'R5', desc: 'Ngày bán phải nằm trong thời gian [NgayBatDau, NgayKetThuc] của chương trình KM.', impacts: [{ bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (MaKM)' }, { bang: 'HOA_DON', them: '−', xoa: '−', sua: '+ (NgayBan)' }, { bang: 'KHUYEN_MAI', them: '−', xoa: '−', sua: '+ (NgayBatDau, NgayKetThuc)' }] },
        { code: 'R6', desc: 'Dòng có SoLuongTang > 0 phải gắn chương trình khuyến mãi hình thức Tặng kèm.', impacts: [{ bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (SoLuongTang, MaKM)' }, { bang: 'KHUYEN_MAI', them: '−', xoa: '−', sua: '+ (HinhThuc)' }] },
        { code: 'R8', desc: 'Ngày thu tiền (NgayThu) không được trước ngày bán (NgayBan).', impacts: [{ bang: 'PHIEU_THU', them: '+', xoa: '−', sua: '+ (NgayThu, MaHD)' }, { bang: 'HOA_DON', them: '−', xoa: '−', sua: '+ (NgayBan)' }] },
        { code: 'R10', desc: 'Ngày xuất kho (NgayXuat) không được trước ngày bán (NgayBan).', impacts: [{ bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '+ (NgayXuat, MaHD)' }, { bang: 'HOA_DON', them: '−', xoa: '−', sua: '+ (NgayBan)' }] },
        { code: 'R15', desc: 'Tài khoản chi phí trên phiếu chi phải là TK chi tiết thuộc nhóm 641 hoặc 642.', impacts: [{ bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (MaTKChiPhi)' }, { bang: 'TAI_KHOAN', them: '−', xoa: '−', sua: '+ (LaTKChiTiet)' }] },
        { code: 'R16', desc: 'Ngày chi trả NCC (NgayChi) không được trước ngày nhập (NgayNhap).', impacts: [{ bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (NgayChi, MaPN)' }, { bang: 'PHIEU_NHAP', them: '−', xoa: '−', sua: '+ (NgayNhap)' }] },
        { code: 'R20', desc: 'Chỉ được hạch toán vào tài khoản chi tiết; TK đã phát sinh không chuyển thành tổng hợp.', impacts: [{ bang: 'DINH_KHOAN', them: '+', xoa: '−', sua: '+ (MaTK)' }, { bang: 'TAI_KHOAN', them: '−', xoa: '−', sua: '+ (LaTKChiTiet)' }] },
        { code: 'R23', desc: 'Chứng từ/bút toán chỉ thêm/sửa/xóa trong kỳ đang mở; không xóa kỳ đã khóa hoặc có chứng từ.', impacts: [{ bang: 'Tất cả bảng chứng từ & bút toán', them: '+', xoa: '+', sua: '+' }, { bang: 'KY_KE_TOAN', them: '−', xoa: '+', sua: '−' }] }
      ]
    },
    {
      title: '4. Ràng buộc liên bộ liên quan hệ (Trigger — 6 ràng buộc)',
      rules: [
        { code: 'R1', desc: 'Tổng bán + tặng không vượt tổng nhập (và tồn đến ngày xuất phải đủ số lượng giao).', impacts: [{ bang: 'CHI_TIET_BAN', them: '+', xoa: '−', sua: '+ (SoLuongBan, SoLuongTang, MaSP)' }, { bang: 'CHI_TIET_NHAP / PHIEU_NHAP (CASCADE)', them: '−', xoa: '+', sua: '+ (SoLuongNhap, MaSP)' }, { bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '−' }] },
        { code: 'R2', desc: 'Phiếu nhập, hóa đơn phải còn >= 1 dòng chi tiết; HĐ chưa có chi tiết chưa được xuất.', impacts: [{ bang: 'CHI_TIET_NHAP', them: '−', xoa: '+', sua: '+ (MaPN)' }, { bang: 'CHI_TIET_BAN', them: '−', xoa: '+', sua: '+ (MaHD)' }, { bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '−' }] },
        { code: 'R9', desc: 'Tổng số tiền các phiếu thu của một hóa đơn không vượt tổng tiền hóa đơn.', impacts: [{ bang: 'PHIEU_THU', them: '+', xoa: '−', sua: '+ (SoTien, MaHD)' }, { bang: 'CHI_TIET_BAN', them: '−', xoa: '+', sua: '+ (SoLuongBan, DonGiaBan)' }] },
        { code: 'R11', desc: 'Chỉ xuất kho khi tổng tiền đã thu = tổng tiền HĐ và NgayXuat >= MAX(NgayThu).', impacts: [{ bang: 'PHIEU_XUAT', them: '+', xoa: '−', sua: '+ (MaHD)' }, { bang: 'PHIEU_THU / CHI_TIET_BAN', them: '+', xoa: '+', sua: '+' }] },
        { code: 'R13', desc: 'Hóa đơn đã xuất kho thì không sửa HĐ, không thêm/sửa/xóa chi tiết bán và phiếu thu.', impacts: [{ bang: 'HOA_DON', them: '−', xoa: '+', sua: '+' }, { bang: 'CHI_TIET_BAN / PHIEU_THU', them: '+', xoa: '+', sua: '+' }] },
        { code: 'R17', desc: 'Tổng tiền trả NCC cho một phiếu nhập không vượt giá trị phiếu nhập (đã gồm thuế).', impacts: [{ bang: 'PHIEU_CHI', them: '+', xoa: '−', sua: '+ (SoTien, MaPN)' }, { bang: 'CHI_TIET_NHAP', them: '−', xoa: '+', sua: '+ (SoLuongNhap, DonGiaNhap, ThueSuat)' }] }
      ]
    },
    {
      title: '5. Ràng buộc chu trình (Trigger — 1 ràng buộc)',
      rules: [
        { code: 'R27', desc: 'Trên bút toán tự động, MaKH dòng 131 phải khớp MaKH của hóa đơn; MaNCC dòng 331 phải khớp MaNCC của phiếu nhập.', impacts: [{ bang: 'DINH_KHOAN', them: '+', xoa: '−', sua: '+ (MaTK, MaKH, MaNCC)' }, { bang: 'HOA_DON / PHIEU_NHAP', them: '−', xoa: '−', sua: '+ (MaKH / MaNCC -> tự đồng bộ)' }] }
      ]
    }
  ];

  const RULE_VIOLATION_RUNNERS = {
    R1: () => engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP013', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 690000, ThueSuat: 10, MaKM: null }),
    R2: () => engine.deleteChiTietNhap('PN010', null),
    R3: () => engine.insertPhieuThu({ MaPT: 'PT099', NgayThu: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV02' }),
    R4: () => engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP008', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1200000, ThueSuat: 10, MaKM: null }),
    R5: () => engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP001', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 6291000, ThueSuat: 10, MaKM: 'KM01' }),
    R6: () => engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 0, ThueSuat: 10, MaKM: null }),
    R7: () => engine.insertChiTietBan({ MaHD: 'HD010', MaSP: 'SP014', SoLuongBan: 0, SoLuongTang: 1, DonGiaBan: 50000, ThueSuat: 10, MaKM: 'KM09' }),
    R8: () => engine.insertPhieuThu({ MaPT: 'PT099', NgayThu: '2026-11-01', SoTien: 1000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV05' }),
    R9: () => engine.insertPhieuThu({ MaPT: 'PT099', NgayThu: '2026-12-10', SoTien: 20000000, HinhThucTT: 'Tiền mặt', MaHD: 'HD010', MaNV: 'NV05' }),
    R10: () => {
      engine.insertHoaDon({ MaHD: 'HD099', NgayBan: '2026-12-10', MaNV: 'NV02', MaKH: 'KH02' });
      engine.insertChiTietBan({ MaHD: 'HD099', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1790000, ThueSuat: 10, MaKM: null });
      const res = engine.insertPhieuXuat({ MaPX: 'PX099', NgayXuat: '2026-12-01', MaHD: 'HD099', MaNV: 'NV07' });
      engine.deleteHoaDon('HD099');
      return res;
    },
    R11: () => engine.insertPhieuXuat({ MaPX: 'PX099', NgayXuat: '2026-12-10', MaHD: 'HD010', MaNV: 'NV07' }),
    R12: () => engine.insertPhieuXuat({ MaPX: 'PX099', NgayXuat: '2026-12-10', MaHD: 'HD001', MaNV: 'NV07' }),
    R13: () => engine.insertChiTietBan({ MaHD: 'HD011', MaSP: 'SP009', SoLuongBan: 1, SoLuongTang: 0, DonGiaBan: 1790000, ThueSuat: 10, MaKM: null }),
    R14: () => engine.insertPhieuChi({ MaPC: 'PC099', NgayChi: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Vi phạm R14', MaNV: 'NV11' }),
    R15: () => engine.insertPhieuChi({ MaPC: 'PC099', NgayChi: '2026-12-10', SoTien: 1000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '632', DienGiai: 'Vi phạm R15', MaNV: 'NV11' }),
    R16: () => engine.insertPhieuChi({ MaPC: 'PC099', NgayChi: '2026-11-01', SoTien: 1000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Vi phạm R16', MaNV: 'NV11' }),
    R17: () => engine.insertPhieuChi({ MaPC: 'PC099', NgayChi: '2026-12-10', SoTien: 40000000, HinhThucTT: 'Chuyển khoản', LoaiChi: 'Trả NCC', MaPN: 'PN010', MaTKChiPhi: null, DienGiai: 'Vi phạm R17', MaNV: 'NV11' }),
    R18: () => engine.insertButToanThuCong(
      { NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R18', LoaiBT: 'Thủ công', MaNV: 'NV11' },
      [{ STT: 1, MaTK: '642', SoTienNo: 1000000, SoTienCo: 0 }, { STT: 2, MaTK: '111', SoTienNo: 0, SoTienCo: 900000 }]
    ),
    R19: () => engine.insertDinhKhoanRaw({ MaBT: 1, STT: 99, MaTK: '111', SoTienNo: 100, SoTienCo: 100, MaKH: null, MaNCC: null }),
    R20: () => engine.insertButToanThuCong(
      { NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R20', LoaiBT: 'Thủ công', MaNV: 'NV11' },
      [{ STT: 1, MaTK: '111', SoTienNo: 500000, SoTienCo: 0 }, { STT: 2, MaTK: '511', SoTienNo: 0, SoTienCo: 500000 }]
    ),
    R21: () => engine.insertButToanRaw({ NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R21', LoaiBT: 'Thủ công', MaNV: 'NV11', MaPN: 'PN010' }),
    R22: () => engine.insertButToanRaw({ NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R22', LoaiBT: 'Tự động', MaNV: null, MaPN: 'PN010' }),
    R23: () => engine.insertHoaDon({ MaHD: 'HD099', NgayBan: '2026-10-15', MaNV: 'NV02', MaKH: 'KH02' }),
    R24: () => engine.updateKyKeToan('202609', { DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null }),
    R25: () => engine.deletePhieuXuat('PX009'),
    R26: () => engine.insertPhieuChi({ MaPC: 'PC099', NgayChi: '2026-12-10', SoTien: 60000000, HinhThucTT: 'Tiền mặt', LoaiChi: 'Chi phí', MaPN: null, MaTKChiPhi: '642', DienGiai: 'Vi phạm R26', MaNV: 'NV11' }),
    R27: () => {
      const bt = engine.tables.BUT_TOAN.find(b => b.MaPT === 'PT011');
      return engine.updateDinhKhoan(
        dk => dk.MaBT === (bt ? bt.MaBT : -1) && dk.MaTK === '131',
        { MaKH: 'KH02' },
        "UPDATE DINH_KHOAN SET MaKH = 'KH02' WHERE MaTK = '131' AND MaBT = (SELECT MaBT FROM BUT_TOAN WHERE MaPT = 'PT011');"
      );
    },
    R28: () => engine.insertButToanThuCong(
      { NgayHachToan: '2026-12-10', DienGiai: 'Vi phạm R28', LoaiBT: 'Thủ công', MaNV: 'NV11' },
      [{ STT: 1, MaTK: '111', SoTienNo: 500000, SoTienCo: 0 }, { STT: 2, MaTK: '131', SoTienNo: 0, SoTienCo: 500000, MaKH: null }]
    )
  };

  function fmtImpact(val) {
    if (val === '−') return '<span class="impact-minus">−</span>';
    return `<span class="impact-plus">${esc(val)}</span>`;
  }

  function renderRulesTab() {
    const container = $('rules-container');
    container.innerHTML = RULE_GROUPS.map(grp => {
      const rowsHtml = grp.rules.map(r => {
        return r.impacts.map((imp, idx) => {
          const codeCell = idx === 0
            ? `<td rowspan="${r.impacts.length}"><button type="button" class="rule-code-btn" data-rule="${r.code}" title="Bấm để chạy thử vi phạm ${r.code}">▶ ${r.code}</button></td>`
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
        <div class="rule-group-header">
          <span>${esc(grp.title)}</span>
          <small>Bấm mã R để test vi phạm</small>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Nội dung ràng buộc</th>
                <th>Bảng chịu ảnh hưởng</th>
                <th>Thêm</th>
                <th>Xóa</th>
                <th>Sửa</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.rule-code-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.rule;
        const runner = RULE_VIOLATION_RUNNERS[code];
        if (!runner) return;
        const res = runner();
        showTransactionResult(res, true);
      });
    });
  }

  /* -------------------------------------------------------------------
     8. TAB MỚI 3: MINH HỌA TỪNG VÒNG LẶP 3 CURSOR
     ------------------------------------------------------------------- */
  function buildCursorPhieuXuatSteps() {
    const pxs = [...engine.tables.PHIEU_XUAT].sort((a, b) =>
      a.NgayXuat !== b.NgayXuat ? a.NgayXuat.localeCompare(b.NgayXuat) : a.MaPX.localeCompare(b.MaPX)
    );
    const daXuatQty = {};
    const daXuatVal = {};
    const steps = [];

    let iter = 0;
    for (const px of pxs) {
      iter++;
      const ctbs = engine.tables.CHI_TIET_BAN.filter(c => c.MaHD === px.MaHD);
      const bySP = {};
      for (const c of ctbs) bySP[c.MaSP] = (bySP[c.MaSP] || 0) + c.SoLuongBan + c.SoLuongTang;

      let tongGV = 0;
      const spNotes = [];
      for (const maSP of Object.keys(bySP).sort()) {
        const slXuat = bySP[maSP];
        let nhapQty = 0;
        let nhapVal = 0;
        for (const ct of engine.tables.CHI_TIET_NHAP) {
          if (ct.MaSP !== maSP) continue;
          const pn = engine.tables.PHIEU_NHAP.find(x => x.MaPN === ct.MaPN);
          if (pn && pn.NgayNhap <= px.NgayXuat) {
            nhapQty += ct.SoLuongNhap;
            nhapVal += ct.SoLuongNhap * ct.DonGiaNhap;
          }
        }
        const tonSL = nhapQty - (daXuatQty[maSP] || 0);
        const tonVal = nhapVal - (daXuatVal[maSP] || 0);
        const donGiaBQ = tonSL > 0 ? Math.round(tonVal / tonSL) : 0;
        const giaVon = slXuat >= tonSL ? tonVal : sqlRound((tonVal * slXuat) / tonSL);

        daXuatQty[maSP] = (daXuatQty[maSP] || 0) + slXuat;
        daXuatVal[maSP] = (daXuatVal[maSP] || 0) + giaVon;
        tongGV += giaVon;
        spNotes.push(`${maSP}: tồn ${tonSL} (${fmt(tonVal)}đ, BQ ${fmt(donGiaBQ)}đ) → xuất ${slXuat} = ${fmt(giaVon)}đ`);
      }

      const tongTien = ctbs.reduce((s, c) => s + c.SoLuongBan * c.DonGiaBan, 0);
      const doanhThu = ctbs.reduce((s, c) => s + sqlRound((c.SoLuongBan * c.DonGiaBan * 100) / (100 + c.ThueSuat)), 0);
      const thue = tongTien - doanhThu;

      steps.push({
        Vong: iter,
        FETCH: `${px.MaPX} (${px.MaHD}, ${px.NgayXuat})`,
        MaPX: px.MaPX,
        MaHD: px.MaHD,
        NgayXuat: px.NgayXuat,
        ChiTietTinhGiaVon: spNotes.join(' | '),
        GiaVon: tongGV,
        DoanhThu: doanhThu,
        ThueGTGT: thue,
        vars: [
          { k: '@MaPX', v: px.MaPX },
          { k: '@MaHD', v: px.MaHD },
          { k: '@Ngay', v: px.NgayXuat },
          { k: '@GiaVon (632/156)', v: `${fmt(tongGV)} đ` },
          { k: '@DoanhThu (5111)', v: `${fmt(doanhThu)} đ` },
          { k: '@ThueGTGT (3331)', v: `${fmt(thue)} đ` },
          { k: 'Công thức bình quân', v: spNotes.join(' ; ') }
        ]
      });
    }
    return steps;
  }

  function buildCursorKhoaSoSteps(maKy) {
    const ky = engine.tables.KY_KE_TOAN.find(k => k.MaKy === maKy);
    if (!ky) return [];
    const tkList = engine.tables.TAI_KHOAN
      .filter(t => t.LaTKChiTiet === 1 && t.TinhChat === 'Không số dư' && t.MaTK !== '911')
      .sort((a, b) => a.MaTK.localeCompare(b.MaTK));

    const steps = [];
    let doanhThu = 0;
    let chiPhi = 0;
    let iter = 0;

    for (const tk of tkList) {
      iter++;
      let sumNo = 0;
      let sumCo = 0;
      for (const dk of engine.tables.DINH_KHOAN) {
        if (dk.MaTK !== tk.MaTK) continue;
        const bt = engine.tables.BUT_TOAN.find(b => b.MaBT === dk.MaBT);
        // Lấy phát sinh nghiệp vụ trong kỳ (không tính dòng Kết chuyển để minh họa đúng trước lúc khóa)
        if (bt && bt.LoaiBT !== 'Kết chuyển' && bt.NgayHachToan >= ky.TuNgay && bt.NgayHachToan <= ky.DenNgay) {
          sumNo += dk.SoTienNo;
          sumCo += dk.SoTienCo;
        }
      }
      const chenh = sumNo - sumCo;
      let butToan = 'Không phát sinh (bỏ qua)';
      if (chenh > 0) {
        chiPhi += chenh;
        butToan = `Nợ 911 / Có ${tk.MaTK}: ${fmt(chenh)}đ`;
      } else if (chenh < 0) {
        doanhThu += -chenh;
        butToan = `Nợ ${tk.MaTK} / Có 911: ${fmt(-chenh)}đ`;
      }

      steps.push({
        Vong: iter,
        MaTK: tk.MaTK,
        TenTK: tk.TenTK,
        PSNo: sumNo,
        PSCo: sumCo,
        Chenh: chenh,
        DoanhThuLuyKe: doanhThu,
        ChiPhiLuyKe: chiPhi,
        KetChuyen: butToan,
        vars: [
          { k: '@MaKy', v: maKy },
          { k: '@MaTK (FETCH)', v: `${tk.MaTK} - ${tk.TenTK}` },
          { k: '@Chenh (Nợ - Có)', v: `${fmt(chenh)} đ` },
          { k: '@DoanhThu (lũy kế)', v: `${fmt(doanhThu)} đ` },
          { k: '@ChiPhi (lũy kế)', v: `${fmt(chiPhi)} đ` },
          { k: 'Định khoản sinh ra', v: butToan }
        ]
      });
    }

    const loiNhuan = doanhThu - chiPhi;
    const btLN = loiNhuan > 0
      ? `Nợ 911 / Có 4212: ${fmt(loiNhuan)}đ (Lãi)`
      : (loiNhuan < 0 ? `Nợ 4212 / Có 911: ${fmt(-loiNhuan)}đ (Lỗ)` : 'Hòa vốn (0đ)');
    steps.push({
      Vong: iter + 1,
      MaTK: '911 → 4212',
      TenTK: 'Kết chuyển lãi/lỗ sau vòng lặp',
      PSNo: chiPhi,
      PSCo: doanhThu,
      Chenh: loiNhuan,
      DoanhThuLuyKe: doanhThu,
      ChiPhiLuyKe: chiPhi,
      KetChuyen: btLN,
      vars: [
        { k: 'Bước cuối (sau CLOSE)', v: 'Xác định kết quả kinh doanh' },
        { k: '@DoanhThu', v: `${fmt(doanhThu)} đ` },
        { k: '@ChiPhi (632+641+642)', v: `${fmt(chiPhi)} đ` },
        { k: '@LoiNhuan', v: `${fmt(loiNhuan)} đ` },
        { k: 'Định khoản sang 4212', v: btLN }
      ]
    });
    return steps;
  }

  function buildCursorDeXuatSteps() {
    const list = engine.vw_TonKho()
      .filter(t => t.CoTheBan < 5)
      .sort((a, b) => a.CoTheBan - b.CoTheBan || a.MaSP.localeCompare(b.MaSP));
    return list.map((item, idx) => {
      const nhapThem = 10 - item.CoTheBan;
      const msg = `${item.MaSP} - ${item.TenSP}: còn ${item.CoTheBan}, đề xuất nhập thêm ${nhapThem}`;
      return {
        Vong: idx + 1,
        MaSP: item.MaSP,
        TenSP: item.TenSP,
        CoTheBan: item.CoTheBan,
        DeXuatNhap: nhapThem,
        ThongBaoPrint: msg,
        vars: [
          { k: '@MaSP (FETCH)', v: item.MaSP },
          { k: '@TenSP', v: item.TenSP },
          { k: '@CoTheBan', v: String(item.CoTheBan) },
          { k: '10 - @CoTheBan', v: `${nhapThem} (đề xuất nhập)` },
          { k: 'PRINT CONCAT(...)', v: msg }
        ]
      };
    });
  }

  function prepareCursorDemo(mode, resetIndex = true) {
    state.cursorMode = mode;
    if (mode === 'phieuxuat') {
      state.cursorSteps = buildCursorPhieuXuatSteps();
    } else if (mode === 'khoaso') {
      state.cursorSteps = buildCursorKhoaSoSteps(state.cursorKy);
    } else {
      state.cursorSteps = buildCursorDeXuatSteps();
    }
    if (resetIndex) state.cursorIndex = 0;
    renderCursorTab();
  }

  function renderCursorTab() {
    document.querySelectorAll('.cursor-pick').forEach(btn => {
      const isAct = btn.dataset.cursor === state.cursorMode;
      btn.classList.toggle('active', isAct);
      btn.classList.toggle('btn-primary', isAct);
      btn.classList.toggle('btn-secondary', !isAct);
    });

    const extra = $('cursor-extra-opts');
    const desc = $('cursor-desc');
    if (state.cursorMode === 'phieuxuat') {
      extra.innerHTML = '';
      desc.innerHTML = '<strong>cur_PhieuXuat</strong> duyệt lần lượt các phiếu xuất theo <code>ORDER BY NgayXuat, MaPX</code>. Phiếu sau dùng giá trị tồn còn lại sau khi trừ giá vốn phiếu trước (xem đặc biệt vòng 10 <code>PX010</code>: tủ lạnh <code>SP001</code> có 2 mức giá nhập 5,6tr và 5,55tr).';
    } else if (state.cursorMode === 'khoaso') {
      const kyOpts = engine.tables.KY_KE_TOAN.map(k =>
        `<option value="${esc(k.MaKy)}" ${k.MaKy === state.cursorKy ? 'selected' : ''}>Kỳ ${esc(k.MaKy)} (${esc(k.TuNgay)} → ${esc(k.DenNgay)})${k.DaKhoaSo ? ' [Đã khóa]' : ' [Đang mở]'}</option>`
      ).join('');
      extra.innerHTML = `
        <label style="display:flex;align-items:center;gap:8px;font-weight:700">Chọn kỳ minh họa <code>cur_TaiKhoan</code>:
          <select id="cursor-ky-select" style="width:auto;min-width:240px">${kyOpts}</select>
        </label>
      `;
      $('cursor-ky-select').addEventListener('change', e => {
        state.cursorKy = e.target.value;
        prepareCursorDemo('khoaso', true);
      });
      desc.innerHTML = '<strong>cur_TaiKhoan</strong> duyệt các tài khoản chi tiết <code>TinhChat = N\'Không số dư\'</code> (<code>5111, 632, 641, 642</code>), kết chuyển sang <code>911</code> rồi xác định lãi/lỗ sang <code>4212</code>.';
    } else {
      extra.innerHTML = '';
      desc.innerHTML = '<strong>cur_SapHet</strong> duyệt <code>vw_TonKho WHERE CoTheBan &lt; 5 ORDER BY CoTheBan</code> và in thông báo đề xuất nhập thêm cho đủ 10 sản phẩm.';
    }

    const total = state.cursorSteps.length;
    const shown = Math.min(state.cursorIndex, total);
    $('cursor-progress').textContent = `Vòng ${shown} / ${total} ${shown === 0 ? '(OPEN — chờ FETCH NEXT)' : (shown === total ? '(@@FETCH_STATUS <> 0 — CLOSE)' : '(@@FETCH_STATUS = 0)')}`;

    $('btn-cur-next').disabled = shown >= total;
    $('btn-cur-all').disabled = shown >= total;

    const currentBox = $('cursor-current-box');
    const historyWrap = $('cursor-history-wrap');

    if (shown === 0) {
      currentBox.classList.add('hidden');
      historyWrap.innerHTML = '<p class="hint" style="padding:12px">Đã <code>OPEN CURSOR</code>. Bấm <strong>Vòng tiếp (FETCH NEXT) →</strong> để duyệt dòng đầu tiên.</p>';
      return;
    }

    const curr = state.cursorSteps[shown - 1];
    currentBox.classList.remove('hidden');
    currentBox.innerHTML = `
      <div class="cursor-current-title">Đang FETCH vòng ${shown} / ${total}</div>
      <div class="cursor-vars-grid">
        ${curr.vars.map(item => `
          <div class="cursor-var-card">
            <div class="cursor-var-name">${esc(item.k)}</div>
            <div class="cursor-var-val">${esc(item.v)}</div>
          </div>
        `).join('')}
      </div>
    `;

    const slice = state.cursorSteps.slice(0, shown);
    if (state.cursorMode === 'phieuxuat') {
      historyWrap.innerHTML = buildSimpleTable(
        ['Vong', 'MaPX', 'MaHD', 'NgayXuat', 'DoanhThu', 'ThueGTGT', 'GiaVon', 'ChiTietTinhGiaVon'],
        slice,
        new Set(['DoanhThu', 'ThueGTGT', 'GiaVon']),
        shown - 1
      );
    } else if (state.cursorMode === 'khoaso') {
      historyWrap.innerHTML = buildSimpleTable(
        ['Vong', 'MaTK', 'TenTK', 'PSNo', 'PSCo', 'Chenh', 'KetChuyen'],
        slice,
        new Set(['PSNo', 'PSCo', 'Chenh']),
        shown - 1
      );
    } else {
      historyWrap.innerHTML = buildSimpleTable(
        ['Vong', 'MaSP', 'TenSP', 'CoTheBan', 'DeXuatNhap', 'ThongBaoPrint'],
        slice,
        new Set(['CoTheBan', 'DeXuatNhap']),
        shown - 1
      );
    }
  }

  /* -------------------------------------------------------------------
     9. Gắn sự kiện cho toàn bộ nút và form
     ------------------------------------------------------------------- */
  function bindEvents() {
    $('btn-reset').addEventListener('click', () => {
      engine.resetData();
      state.lastResult = null;
      state.visibleSteps = 0;
      state.testResults = {};
      renderSelfCheck();
      refreshFormOptions();
      initManualDKRows();
      renderTrace();
      renderDataView();
      renderTestsTab();
      prepareCursorDemo(state.cursorMode, true);
    });

    // Tab vai trò & 3 công cụ (Cột trái)
    document.querySelectorAll('.role-tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const role = btn.dataset.role;
        state.activeRole = role;
        document.querySelectorAll('.role-tabs .tab-btn').forEach(b => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        document.querySelectorAll('.role-pane').forEach(p => {
          p.classList.toggle('active', p.id === `role-${role}`);
        });
        if (role === 'cursor') prepareCursorDemo(state.cursorMode, false);
      });
    });

    // Tab dữ liệu Backend (Cột phải)
    document.querySelectorAll('.data-tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeView = btn.dataset.view;
        document.querySelectorAll('.data-tabs .tab-btn').forEach(b => {
          b.classList.toggle('active', b === btn);
        });
        renderDataView();
      });
    });

    // Điều khiển bước Trigger
    $('btn-step-prev').addEventListener('click', () => {
      if (state.visibleSteps > 1) {
        state.visibleSteps--;
        renderTrace();
      }
    });
    $('btn-step-next').addEventListener('click', () => {
      if (state.lastResult && state.visibleSteps < state.lastResult.logs.length) {
        state.visibleSteps++;
        renderTrace();
      }
    });
    $('btn-step-all').addEventListener('click', () => {
      if (state.lastResult) {
        state.visibleSteps = state.lastResult.logs.length;
        renderTrace();
      }
    });

    // Nút Tab Kịch bản test
    $('btn-run-all-tests').addEventListener('click', runAllTests);
    $('btn-clear-tests').addEventListener('click', () => {
      state.testResults = {};
      renderTestsTab();
    });

    // Nút Tab Cursor
    document.querySelectorAll('.cursor-pick').forEach(btn => {
      btn.addEventListener('click', () => prepareCursorDemo(btn.dataset.cursor, true));
    });
    $('btn-cur-reset').addEventListener('click', () => {
      state.cursorIndex = 0;
      renderCursorTab();
    });
    $('btn-cur-next').addEventListener('click', () => {
      if (state.cursorIndex < state.cursorSteps.length) {
        state.cursorIndex++;
        renderCursorTab();
      }
    });
    $('btn-cur-all').addEventListener('click', () => {
      state.cursorIndex = state.cursorSteps.length;
      renderCursorTab();
    });

    // THỦ KHO: Phiếu nhập
    $('form-pn').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      showTransactionResult(engine.insertPhieuNhap({
        MaPN: fd.get('MaPN').trim(),
        NgayNhap: fd.get('NgayNhap'),
        SoHoaDonNCC: fd.get('SoHoaDonNCC').trim() || null,
        MaNV: fd.get('MaNV'),
        MaNCC: fd.get('MaNCC')
      }));
    });

    $('form-ctn').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      showTransactionResult(engine.insertChiTietNhap({
        MaPN: fd.get('MaPN'),
        MaSP: fd.get('MaSP'),
        SoLuongNhap: Number(fd.get('SoLuongNhap')),
        DonGiaNhap: Number(fd.get('DonGiaNhap')),
        ThueSuat: Number(fd.get('ThueSuat'))
      }));
    });

    $('btn-upd-ctn').addEventListener('click', () => {
      const val = $('del-ctn-select').value;
      const qty = Number($('upd-ctn-qty').value);
      if (!val || !qty) return;
      const [maPN, maSP] = val.split('|');
      showTransactionResult(engine.updateChiTietNhap(maPN, maSP, { SoLuongNhap: qty }));
    });

    $('btn-del-ctn').addEventListener('click', () => {
      const val = $('del-ctn-select').value;
      if (!val) return;
      const [maPN, maSP] = val.split('|');
      showTransactionResult(engine.deleteChiTietNhap(maPN, maSP));
    });

    $('btn-del-pn').addEventListener('click', () => {
      const maPN = $('del-pn-select').value;
      if (!maPN) return;
      showTransactionResult(engine.deletePhieuNhap(maPN));
    });

    // THỦ KHO: Phiếu xuất & Đề xuất nhập hàng
    $('form-px').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      showTransactionResult(engine.insertPhieuXuat({
        MaPX: fd.get('MaPX').trim(),
        NgayXuat: fd.get('NgayXuat'),
        MaHD: fd.get('MaHD'),
        MaNV: fd.get('MaNV')
      }));
    });

    $('btn-del-px').addEventListener('click', () => {
      const maPX = $('del-px-select').value;
      if (!maPX) return;
      showTransactionResult(engine.deletePhieuXuat(maPX));
    });

    $('btn-dexuat').addEventListener('click', () => {
      showTransactionResult(engine.sp_DeXuatNhapHang());
    });

    // BÁN HÀNG: Hóa đơn & Chi tiết bán
    $('form-hd').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      showTransactionResult(engine.insertHoaDon({
        MaHD: fd.get('MaHD').trim(),
        NgayBan: fd.get('NgayBan'),
        MaNV: fd.get('MaNV'),
        MaKH: fd.get('MaKH')
      }));
    });

    $('btn-del-hd').addEventListener('click', () => {
      const maHD = $('del-hd-select').value;
      if (!maHD) return;
      showTransactionResult(engine.deleteHoaDon(maHD));
    });

    $('ctb-masp').addEventListener('change', updateCTBHint);

    $('form-ctb').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      showTransactionResult(engine.insertChiTietBan({
        MaHD: fd.get('MaHD'),
        MaSP: fd.get('MaSP'),
        SoLuongBan: Number(fd.get('SoLuongBan')),
        SoLuongTang: Number(fd.get('SoLuongTang')),
        DonGiaBan: Number(fd.get('DonGiaBan')),
        ThueSuat: Number(fd.get('ThueSuat')),
        MaKM: fd.get('MaKM') || null
      }));
    });

    $('btn-del-ctb').addEventListener('click', () => {
      const val = $('del-ctb-select').value;
      if (!val) return;
      const [maHD, maSP] = val.split('|');
      showTransactionResult(engine.deleteChiTietBan(maHD, maSP));
    });

    // THU NGÂN: Phiếu thu
    $('pt-mahd').addEventListener('change', updatePTHint);

    $('form-pt').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      showTransactionResult(engine.insertPhieuThu({
        MaPT: fd.get('MaPT').trim(),
        NgayThu: fd.get('NgayThu'),
        SoTien: Number(fd.get('SoTien')),
        HinhThucTT: fd.get('HinhThucTT'),
        MaHD: fd.get('MaHD'),
        MaNV: fd.get('MaNV')
      }));
    });

    $('btn-upd-pt').addEventListener('click', () => {
      const maPT = $('upd-pt-select').value;
      const httt = $('upd-pt-httt').value;
      if (!maPT) return;
      showTransactionResult(engine.updatePhieuThu(maPT, { HinhThucTT: httt }));
    });

    $('btn-del-pt').addEventListener('click', () => {
      const maPT = $('upd-pt-select').value;
      if (!maPT) return;
      showTransactionResult(engine.deletePhieuThu(maPT));
    });

    // KẾ TOÁN: Phiếu chi
    $('pc-loaichi').addEventListener('change', togglePCFields);

    $('form-pc').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const loaiChi = fd.get('LoaiChi');
      showTransactionResult(engine.insertPhieuChi({
        MaPC: fd.get('MaPC').trim(),
        NgayChi: fd.get('NgayChi'),
        SoTien: Number(fd.get('SoTien')),
        HinhThucTT: fd.get('HinhThucTT'),
        LoaiChi: loaiChi,
        MaPN: loaiChi === 'Trả NCC' ? fd.get('MaPN') : null,
        MaTKChiPhi: loaiChi === 'Chi phí' ? fd.get('MaTKChiPhi') : null,
        DienGiai: fd.get('DienGiai').trim() || null,
        MaNV: fd.get('MaNV')
      }));
    });

    $('btn-del-pc').addEventListener('click', () => {
      const maPC = $('del-pc-select').value;
      if (!maPC) return;
      showTransactionResult(engine.deletePhieuChi(maPC));
    });

    // KẾ TOÁN: Bút toán thủ công
    $('btn-add-dk').addEventListener('click', () => {
      $('bt-dk-rows').appendChild(createDKRow({ MaTK: '111', SoTienNo: 0, SoTienCo: 0 }));
    });

    $('form-bt').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const dkRows = Array.from($('bt-dk-rows').querySelectorAll('.dk-row')).map((rowEl, idx) => {
        const objVal = rowEl.querySelector('.dk-obj').value;
        let maKH = null;
        let maNCC = null;
        if (objVal.startsWith('KH:')) maKH = objVal.slice(3);
        if (objVal.startsWith('NCC:')) maNCC = objVal.slice(4);
        return {
          STT: idx + 1,
          MaTK: rowEl.querySelector('.dk-tk').value,
          SoTienNo: Number(rowEl.querySelector('.dk-no').value) || 0,
          SoTienCo: Number(rowEl.querySelector('.dk-co').value) || 0,
          MaKH: maKH,
          MaNCC: maNCC
        };
      });

      showTransactionResult(engine.insertButToanThuCong(
        {
          NgayHachToan: fd.get('NgayHachToan'),
          DienGiai: fd.get('DienGiai').trim(),
          LoaiBT: 'Thủ công',
          MaNV: fd.get('MaNV')
        },
        dkRows
      ));
    });

    // KẾ TOÁN: Khóa sổ kỳ / Mở lại kỳ
    $('form-khoaso').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      showTransactionResult(engine.sp_KhoaSoKy(fd.get('MaKy'), fd.get('MaNV')));
    });

    $('btn-molaiky').addEventListener('click', () => {
      const maKy = $('ks-maky').value;
      if (!maKy) return;
      showTransactionResult(
        engine.updateKyKeToan(maKy, { DaKhoaSo: 0, NgayKhoaSo: null, MaNVKhoaSo: null })
      );
    });
  }

  /* -------------------------------------------------------------------
     Khởi chạy ban đầu
     ------------------------------------------------------------------- */
  renderSelfCheck();
  refreshFormOptions();
  initManualDKRows();
  renderTestsTab();
  renderRulesTab();
  prepareCursorDemo('phieuxuat', true);
  bindEvents();
  renderTrace();
  renderDataView();
})();
