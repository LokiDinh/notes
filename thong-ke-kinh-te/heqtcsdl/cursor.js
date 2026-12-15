/* =====================================================================
   cursor.js - Module độc lập bổ sung Tab "Cursor" (minh họa 3 Cursor)
   Không sửa bất kỳ file cũ nào (index.html, style.css, data.js, engine.js, app.js).
   Chỉ cần thêm <script src="cursor.js"></script> sau app.js trong index.html.
   ===================================================================== */
(function () {
  'use strict';

  if (!window.QLBHEngine) {
    console.error('cursor.js: Không tìm thấy window.QLBHEngine. Hãy nạp engine.js trước.');
    return;
  }

  const cursorEngine = new window.QLBHEngine();

  let isTabActive = false;
  let activeCursor = 'phieuxuat'; // 'phieuxuat' | 'khoaso' | 'dexuat'
  let selectedKy = '202610';
  let steps = [];
  let currentStep = 0; // 0 = đã OPEN, chưa FETCH; 1..steps.length = đã FETCH tới vòng đó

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

  function sqlRound(val) {
    const n = Number(val) || 0;
    return n >= 0 ? Math.floor(n + 0.5) : Math.ceil(n - 0.5);
  }

  function injectStyles() {
    if ($('cursor-module-style')) return;
    const style = document.createElement('style');
    style.id = 'cursor-module-style';
    style.textContent = `
      .cur-bar { display:flex; flex-direction:column; gap:8px; width:100%; }
      .cur-picker { display:flex; flex-wrap:wrap; gap:6px; }
      .cur-controls { display:flex; flex-wrap:wrap; align-items:center; gap:8px; justify-content:space-between; padding:8px 10px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; }
      .cur-ctrl-btns { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
      .cur-status-pill { font-size:0.86rem; font-weight:700; color:#1e40af; }
      .cur-wrap { padding:10px; background:#ffffff; }
      .cur-desc { margin:0 0 10px; padding:8px 12px; border-radius:8px; background:#f8fafc; border:1px solid #cbd5e1; font-size:0.9rem; color:#334155; }
      .cur-fetch-box { margin-bottom:12px; padding:12px 14px; border-radius:8px; border:2px solid #1d4ed8; background:#eff6ff; }
      .cur-fetch-head { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px; }
      .cur-fetch-title { font-weight:800; color:#1e3a8a; font-size:0.98rem; }
      .cur-fetch-row { margin-bottom:10px; padding:7px 10px; background:#0f172a; color:#e2e8f0; border-radius:6px; font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:0.86rem; }
      .cur-vars-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:8px; }
      .cur-var-card { background:#ffffff; border:1px solid #bfdbfe; border-radius:6px; padding:7px 10px; }
      .cur-var-name { font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:0.8rem; color:#475569; }
      .cur-var-val { font-size:0.95rem; font-weight:800; color:#0f172a; margin-top:2px; word-break:break-word; }
      .cur-row-active { background:#dbeafe !important; font-weight:700; }
      .cur-sub-title { margin:12px 0 6px; font-size:0.92rem; font-weight:700; color:#0f172a; }
    `;
    document.head.appendChild(style);
  }

  /* -------------------------------------------------------------------
     Đồng bộ hiển thị trạng thái Cursor lên khung Backend Trace (cột phải)
     ------------------------------------------------------------------- */
  function syncBackendTrace(title, sqlCode, snippetKey) {
    const badge = $('tx-status-badge');
    const titleEl = $('trace-title');
    const sqlEl = $('trace-sql');
    const stepsEl = $('trace-steps');
    const alertEl = $('trace-alert');
    const counterEl = $('trace-counter');
    const cursorWrap = $('trace-cursor-wrap');
    const trigWrap = $('trace-trigger-sql-wrap');
    const trigBody = $('trace-trigger-sql');

    if (!badge || !titleEl || !sqlEl || !stepsEl || !alertEl) return;

    const total = steps.length;
    const shown = Math.min(currentStep, total);

    titleEl.textContent = `[Cursor] ${title}`;
    sqlEl.textContent = sqlCode;
    if (counterEl) counterEl.textContent = `Vòng ${shown} / ${total}`;

    if ($('btn-step-prev')) $('btn-step-prev').disabled = true;
    if ($('btn-step-next')) $('btn-step-next').disabled = true;
    if ($('btn-step-all')) $('btn-step-all').disabled = true;

    if (shown === 0) {
      badge.textContent = 'OPEN CURSOR';
      badge.className = 'badge badge-idle';
    } else if (shown < total) {
      badge.textContent = `FETCH ${shown}/${total}`;
      badge.className = 'badge badge-idle';
    } else {
      badge.textContent = 'CLOSE / DEALLOCATE';
      badge.className = 'badge badge-commit';
    }

    const logItems = [
      { step: 1, source: 'CURSOR', type: 'info', message: `OPEN ${title} (${total} vòng cần duyệt).` }
    ];
    for (let i = 0; i < shown; i++) {
      logItems.push({
        step: i + 2,
        source: `FETCH #${i + 1}`,
        type: 'action',
        message: steps[i].traceSummary
      });
    }
    if (shown >= total && total > 0) {
      logItems.push({
        step: shown + 2,
        source: 'CURSOR',
        type: 'commit',
        message: '@@FETCH_STATUS <> 0 → CLOSE và DEALLOCATE cursor hoàn tất.'
      });
    }

    stepsEl.innerHTML = logItems.map((log, idx) => {
      const isCurr = idx === logItems.length - 1 ? ' current' : '';
      return `
        <li class="step-item ${esc(log.type)}${isCurr}">
          <span class="step-num">${log.step}</span>
          <div>
            <span class="step-src">[${esc(log.source)}]</span>
            <span>${esc(log.message)}</span>
          </div>
        </li>
      `;
    }).join('');

    if (shown >= total && total > 0) {
      alertEl.className = 'trace-alert ok';
      alertEl.innerHTML = `✓ Hoàn tất duyệt toàn bộ ${total} vòng lặp của <code>${esc(title)}</code>.`;
    } else {
      alertEl.className = 'trace-alert hidden';
    }

    if (cursorWrap) cursorWrap.classList.add('hidden');

    if (trigWrap && trigBody && snippetKey && cursorEngine.sqlSnippets && cursorEngine.sqlSnippets[snippetKey]) {
      trigWrap.classList.remove('hidden');
      trigBody.innerHTML = `
        <div class="trigger-code-block">
          <h5>${esc(snippetKey)}</h5>
          <pre class="sql-box">${esc(cursorEngine.sqlSnippets[snippetKey])}</pre>
        </div>
      `;
    }
  }

  /* -------------------------------------------------------------------
     1. CURSOR cur_PhieuXuat (trg_PhieuXuat_KiemTra — Giá vốn bình quân)
     ------------------------------------------------------------------- */
  function buildPhieuXuatSteps() {
    const pxs = [...cursorEngine.tables.PHIEU_XUAT].sort((a, b) =>
      a.NgayXuat !== b.NgayXuat ? a.NgayXuat.localeCompare(b.NgayXuat) : a.MaPX.localeCompare(b.MaPX)
    );
    const daXuatQty = {};
    const daXuatVal = {};
    const result = [];

    let iter = 0;
    for (const px of pxs) {
      iter++;
      const ctbs = cursorEngine.tables.CHI_TIET_BAN.filter(c => c.MaHD === px.MaHD);
      const hd = cursorEngine.tables.HOA_DON.find(h => h.MaHD === px.MaHD);
      const bySP = {};
      for (const c of ctbs) {
        bySP[c.MaSP] = (bySP[c.MaSP] || 0) + c.SoLuongBan + c.SoLuongTang;
      }

      let tongGiaVon = 0;
      const chiTiet = [];
      for (const maSP of Object.keys(bySP).sort()) {
        const slXuat = bySP[maSP];
        let nhapQty = 0;
        let nhapVal = 0;
        for (const ct of cursorEngine.tables.CHI_TIET_NHAP) {
          if (ct.MaSP !== maSP) continue;
          const pn = cursorEngine.tables.PHIEU_NHAP.find(x => x.MaPN === ct.MaPN);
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
        tongGiaVon += giaVon;

        chiTiet.push({
          MaSP: maSP,
          TonTruoc: tonSL,
          GiaTriTonTruoc: tonVal,
          DonGiaBQ: donGiaBQ,
          SoLuongXuat: slXuat,
          GiaVon: giaVon
        });
      }

      const tongTien = ctbs.reduce((s, c) => s + c.SoLuongBan * c.DonGiaBan, 0);
      const doanhThu = ctbs.reduce((s, c) => s + sqlRound((c.SoLuongBan * c.DonGiaBan * 100) / (100 + c.ThueSuat)), 0);
      const thueGTGT = tongTien - doanhThu;
      const congThucText = chiTiet
        .map(c => `${c.MaSP}: tồn ${c.TonTruoc} (${fmt(c.GiaTriTonTruoc)}đ, BQ ${fmt(c.DonGiaBQ)}đ) × xuất ${c.SoLuongXuat} = ${fmt(c.GiaVon)}đ`)
        .join(' | ');

      result.push({
        Vong: iter,
        fetchRow: `FETCH NEXT FROM cur_PhieuXuat INTO @MaPX='${px.MaPX}', @MaHD='${px.MaHD}', @Ngay='${px.NgayXuat}'`,
        traceSummary: `${px.MaPX} (${px.MaHD}, ${px.NgayXuat}): Doanh thu = ${fmt(doanhThu)}đ, Thuế = ${fmt(thueGTGT)}đ, Giá vốn = ${fmt(tongGiaVon)}đ.`,
        vars: [
          { name: '@MaPX', val: px.MaPX },
          { name: '@MaHD / @MaKH', val: `${px.MaHD} / ${hd ? hd.MaKH : ''}` },
          { name: '@Ngay', val: px.NgayXuat },
          { name: '@TongTien (Nợ 131)', val: `${fmt(tongTien)} đ` },
          { name: '@DoanhThu (Có 5111)', val: `${fmt(doanhThu)} đ` },
          { name: '@ThueGTGT (Có 3331)', val: `${fmt(thueGTGT)} đ` },
          { name: '@GiaVon (Nợ 632 / Có 156)', val: `${fmt(tongGiaVon)} đ` }
        ],
        subTable: chiTiet,
        row: {
          Vong: iter,
          MaPX: px.MaPX,
          MaHD: px.MaHD,
          NgayXuat: px.NgayXuat,
          DoanhThu: doanhThu,
          ThueGTGT: thueGTGT,
          GiaVon: tongGiaVon,
          CongThucBinhQuan: congThucText
        }
      });
    }
    return result;
  }

  /* -------------------------------------------------------------------
     2. CURSOR cur_TaiKhoan (sp_KhoaSoKy — Kết chuyển 911 & 4212)
     ------------------------------------------------------------------- */
  function buildKhoaSoSteps(maKy) {
    const ky = cursorEngine.tables.KY_KE_TOAN.find(k => k.MaKy === maKy);
    if (!ky) return [];

    const tkList = cursorEngine.tables.TAI_KHOAN
      .filter(t => t.LaTKChiTiet === 1 && t.TinhChat === 'Không số dư' && t.MaTK !== '911')
      .sort((a, b) => a.MaTK.localeCompare(b.MaTK));

    const result = [];
    let doanhThu = 0;
    let chiPhi = 0;
    let iter = 0;

    for (const tk of tkList) {
      iter++;
      let sumNo = 0;
      let sumCo = 0;
      for (const dk of cursorEngine.tables.DINH_KHOAN) {
        if (dk.MaTK !== tk.MaTK) continue;
        const bt = cursorEngine.tables.BUT_TOAN.find(b => b.MaBT === dk.MaBT);
        if (bt && bt.LoaiBT !== 'Kết chuyển' && bt.NgayHachToan >= ky.TuNgay && bt.NgayHachToan <= ky.DenNgay) {
          sumNo += dk.SoTienNo;
          sumCo += dk.SoTienCo;
        }
      }
      const chenh = sumNo - sumCo;
      let butToan = 'Không phát sinh (không ghi dòng kết chuyển)';
      if (chenh > 0) {
        chiPhi += chenh;
        butToan = `Nợ 911 / Có ${tk.MaTK} : ${fmt(chenh)} đ`;
      } else if (chenh < 0) {
        doanhThu += -chenh;
        butToan = `Nợ ${tk.MaTK} / Có 911 : ${fmt(-chenh)} đ`;
      }

      result.push({
        Vong: iter,
        fetchRow: `FETCH NEXT FROM cur_TaiKhoan INTO @MaTK='${tk.MaTK}' -- (${tk.TenTK})`,
        traceSummary: `TK ${tk.MaTK} (${tk.TenTK}): @Chenh = ${fmt(chenh)}đ → ${butToan}.`,
        vars: [
          { name: '@MaKy', val: `${maKy} (${ky.TuNgay} → ${ky.DenNgay})` },
          { name: '@MaTK', val: `${tk.MaTK} — ${tk.TenTK}` },
          { name: 'SUM(No) / SUM(Co)', val: `${fmt(sumNo)} / ${fmt(sumCo)} đ` },
          { name: '@Chenh (No - Co)', val: `${fmt(chenh)} đ` },
          { name: '@DoanhThu (lũy kế)', val: `${fmt(doanhThu)} đ` },
          { name: '@ChiPhi (lũy kế)', val: `${fmt(chiPhi)} đ` },
          { name: 'Cặp định khoản kết chuyển', val: butToan }
        ],
        row: {
          Vong: iter,
          MaTK: tk.MaTK,
          TenTK: tk.TenTK,
          PhatSinhNo: sumNo,
          PhatSinhCo: sumCo,
          Chenh: chenh,
          DoanhThuLuyKe: doanhThu,
          ChiPhiLuyKe: chiPhi,
          KetChuyen: butToan
        }
      });
    }

    const loiNhuan = doanhThu - chiPhi;
    const btLN = loiNhuan > 0
      ? `Nợ 911 / Có 4212 : ${fmt(loiNhuan)} đ (Lãi)`
      : (loiNhuan < 0 ? `Nợ 4212 / Có 911 : ${fmt(-loiNhuan)} đ (Lỗ)` : 'Hòa vốn (0 đ)');

    result.push({
      Vong: iter + 1,
      fetchRow: `CLOSE cur_TaiKhoan; SET @LoiNhuan = @DoanhThu - @ChiPhi; -- Kết chuyển sang 4212`,
      traceSummary: `Sau vòng lặp: Doanh thu = ${fmt(doanhThu)}đ, Giá vốn & CP = ${fmt(chiPhi)}đ, Lợi nhuận = ${fmt(loiNhuan)}đ → ${btLN}.`,
      vars: [
        { name: 'Trạng thái', val: 'Sau CLOSE cur_TaiKhoan → xác định lãi/lỗ' },
        { name: '@DoanhThu', val: `${fmt(doanhThu)} đ` },
        { name: '@ChiPhi (632 + 641 + 642)', val: `${fmt(chiPhi)} đ` },
        { name: '@LoiNhuan', val: `${fmt(loiNhuan)} đ` },
        { name: 'Bút toán sang 4212', val: btLN }
      ],
      row: {
        Vong: iter + 1,
        MaTK: '911 → 4212',
        TenTK: 'Xác định kết quả kinh doanh',
        PhatSinhNo: chiPhi,
        PhatSinhCo: doanhThu,
        Chenh: loiNhuan,
        DoanhThuLuyKe: doanhThu,
        ChiPhiLuyKe: chiPhi,
        KetChuyen: btLN
      }
    });

    return result;
  }

  /* -------------------------------------------------------------------
     3. CURSOR cur_SapHet (sp_DeXuatNhapHang — Tồn có thể bán < 5)
     ------------------------------------------------------------------- */
  function buildDeXuatSteps() {
    const list = cursorEngine.vw_TonKho()
      .filter(t => t.CoTheBan < 5)
      .sort((a, b) => a.CoTheBan - b.CoTheBan || a.MaSP.localeCompare(b.MaSP));

    return list.map((item, idx) => {
      const nhapThem = 10 - item.CoTheBan;
      const msg = `${item.MaSP} - ${item.TenSP}: còn ${item.CoTheBan}, đề xuất nhập thêm ${nhapThem}`;
      return {
        Vong: idx + 1,
        fetchRow: `FETCH NEXT FROM cur_SapHet INTO @MaSP='${item.MaSP}', @TenSP=N'${item.TenSP}', @CoTheBan=${item.CoTheBan}`,
        traceSummary: `PRINT: ${msg}`,
        vars: [
          { name: '@MaSP', val: item.MaSP },
          { name: '@TenSP', val: item.TenSP },
          { name: '@CoTheBan', val: String(item.CoTheBan) },
          { name: '10 - @CoTheBan', val: `${nhapThem} (đề xuất nhập thêm)` },
          { name: 'PRINT CONCAT(...)', val: msg }
        ],
        row: {
          Vong: idx + 1,
          MaSP: item.MaSP,
          TenSP: item.TenSP,
          CoTheBan: item.CoTheBan,
          DeXuatNhap: nhapThem,
          ThongBaoPrint: msg
        }
      };
    });
  }

  /* -------------------------------------------------------------------
     Chuẩn bị dữ liệu cho Cursor đang chọn & Vẽ giao diện
     ------------------------------------------------------------------- */
  function getCursorMeta() {
    if (activeCursor === 'phieuxuat') {
      return {
        title: 'cur_PhieuXuat (trg_PhieuXuat_KiemTra)',
        snippetKey: 'trg_PhieuXuat_KiemTra',
        sql: `DECLARE cur_PhieuXuat CURSOR LOCAL FAST_FORWARD FOR\n  SELECT MaPX, MaHD, NgayXuat FROM inserted ORDER BY NgayXuat, MaPX;`,
        desc: '<strong>(1) Giá vốn bình quân trong <code>trg_PhieuXuat_KiemTra</code>:</strong> Duyệt lần lượt từng phiếu xuất theo trình tự thời gian (<code>PX001 → PX010</code>). Phiếu sau dùng số lượng và giá trị tồn còn lại sau khi đã trừ giá vốn phiếu trước (xem đặc biệt vòng 10 <code>PX010</code>: tủ lạnh <code>SP001</code> có 2 lô nhập khác đơn giá 5,6tr và 5,55tr).'
      };
    }
    if (activeCursor === 'khoaso') {
      return {
        title: `cur_TaiKhoan (sp_KhoaSoKy @MaKy = '${selectedKy}')`,
        snippetKey: 'sp_KhoaSoKy',
        sql: `DECLARE cur_TaiKhoan CURSOR LOCAL FAST_FORWARD FOR\n  SELECT MaTK FROM TAI_KHOAN WHERE LaTKChiTiet = 1 AND TinhChat = N'Không số dư' AND MaTK <> '911' ORDER BY MaTK;`,
        desc: '<strong>(2) Kết chuyển cuối kỳ trong <code>sp_KhoaSoKy</code>:</strong> Duyệt từng tài khoản chi tiết không có số dư cuối kỳ (<code>5111, 632, 641, 642</code>), kết chuyển ngược phía sang <code>911</code>, rồi xác định lãi/lỗ kết chuyển sang <code>4212</code>.'
      };
    }
    return {
      title: 'cur_SapHet (sp_DeXuatNhapHang)',
      snippetKey: 'sp_DeXuatNhapHang',
      sql: `DECLARE cur_SapHet CURSOR LOCAL FAST_FORWARD FOR\n  SELECT MaSP, TenSP, CoTheBan FROM vw_TonKho WHERE CoTheBan < 5 ORDER BY CoTheBan;`,
      desc: '<strong>(3) Đề xuất nhập hàng trong <code>sp_DeXuatNhapHang</code>:</strong> Duyệt các sản phẩm có <code>CoTheBan &lt; 5</code>, tính số lượng cần nhập thêm cho đủ 10 sản phẩm và in ra bằng <code>PRINT</code>.'
    };
  }

  function loadCursor(mode, resetStep = true) {
    activeCursor = mode;
    cursorEngine.resetData();
    if (mode === 'phieuxuat') {
      steps = buildPhieuXuatSteps();
    } else if (mode === 'khoaso') {
      steps = buildKhoaSoSteps(selectedKy);
    } else {
      steps = buildDeXuatSteps();
    }
    if (resetStep) currentStep = 0;
    if (isTabActive) renderCursorPanel();
  }

  function buildTable(cols, rows, numericCols, activeRowIdx) {
    if (!rows || rows.length === 0) {
      return '<p class="hint" style="padding:12px">Chưa có dòng nào được FETCH.</p>';
    }
    const thead = '<tr>' + cols.map(c => `<th class="${numericCols.has(c) ? 'num' : ''}">${esc(c)}</th>`).join('') + '</tr>';
    const tbody = rows.map((r, idx) => {
      const cls = idx === activeRowIdx ? ' class="cur-row-active"' : '';
      return `<tr${cls}>` + cols.map(c => {
        if (numericCols.has(c) && typeof r[c] === 'number') {
          return `<td class="num">${fmt(r[c])}</td>`;
        }
        return `<td>${esc(r[c])}</td>`;
      }).join('') + '</tr>';
    }).join('');
    return `<table class="data-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;
  }

  function renderCursorPanel() {
    const toolbar = $('data-toolbar');
    const content = $('data-content');
    if (!toolbar || !content) return;

    const meta = getCursorMeta();
    const total = steps.length;
    const shown = Math.min(currentStep, total);

    const kySelectorHtml = activeCursor === 'khoaso'
      ? `<label style="display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:0.9rem">Kỳ:
           <select id="cur-ky-select" style="width:auto;min-width:150px">
             ${cursorEngine.tables.KY_KE_TOAN.map(k =>
               `<option value="${esc(k.MaKy)}" ${k.MaKy === selectedKy ? 'selected' : ''}>${esc(k.MaKy)} (${k.DaKhoaSo ? 'Đã khóa' : 'Đang mở'})</option>`
             ).join('')}
           </select>
         </label>`
      : '';

    const statusLabel = shown === 0
      ? `Vòng 0/${total} — Đã OPEN CURSOR (chờ FETCH NEXT)`
      : (shown < total
        ? `Vòng ${shown}/${total} — @@FETCH_STATUS = 0`
        : `Vòng ${shown}/${total} — @@FETCH_STATUS <> 0 (CLOSE & DEALLOCATE)`);

    toolbar.innerHTML = `
      <div class="cur-bar">
        <div class="cur-picker">
          <button type="button" class="btn btn-small ${activeCursor === 'phieuxuat' ? 'btn-primary' : 'btn-secondary'} cur-mode-btn" data-mode="phieuxuat">1. cur_PhieuXuat (Giá vốn BQ)</button>
          <button type="button" class="btn btn-small ${activeCursor === 'khoaso' ? 'btn-primary' : 'btn-secondary'} cur-mode-btn" data-mode="khoaso">2. cur_TaiKhoan (sp_KhoaSoKy)</button>
          <button type="button" class="btn btn-small ${activeCursor === 'dexuat' ? 'btn-primary' : 'btn-secondary'} cur-mode-btn" data-mode="dexuat">3. cur_SapHet (sp_DeXuatNhapHang)</button>
        </div>
        <div class="cur-controls">
          <div class="cur-ctrl-btns">
            ${kySelectorHtml}
            <button type="button" id="cur-btn-reset" class="btn btn-small btn-secondary">↺ Đặt lại (OPEN)</button>
            <button type="button" id="cur-btn-next" class="btn btn-small btn-primary" ${shown >= total ? 'disabled' : ''}>Vòng tiếp →</button>
            <button type="button" id="cur-btn-all" class="btn btn-small btn-secondary" ${shown >= total ? 'disabled' : ''}>Chạy hết</button>
          </div>
          <span class="cur-status-pill">${esc(statusLabel)}</span>
        </div>
      </div>
    `;

    toolbar.querySelectorAll('.cur-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        loadCursor(btn.dataset.mode, true);
        const m = getCursorMeta();
        syncBackendTrace(m.title, m.sql, m.snippetKey);
      });
    });

    if ($('cur-ky-select')) {
      $('cur-ky-select').addEventListener('change', e => {
        selectedKy = e.target.value;
        loadCursor('khoaso', true);
        const m = getCursorMeta();
        syncBackendTrace(m.title, m.sql, m.snippetKey);
      });
    }

    $('cur-btn-reset').addEventListener('click', () => {
      currentStep = 0;
      renderCursorPanel();
      syncBackendTrace(meta.title, meta.sql, meta.snippetKey);
    });

    $('cur-btn-next').addEventListener('click', () => {
      if (currentStep < steps.length) {
        currentStep++;
        renderCursorPanel();
        syncBackendTrace(meta.title, meta.sql, meta.snippetKey);
      }
    });

    $('cur-btn-all').addEventListener('click', () => {
      currentStep = steps.length;
      renderCursorPanel();
      syncBackendTrace(meta.title, meta.sql, meta.snippetKey);
    });

    // Khung hiển thị dòng đang FETCH & các biến
    let fetchBoxHtml = '';
    if (shown === 0) {
      fetchBoxHtml = `
        <div class="cur-fetch-box">
          <div class="cur-fetch-title">Trạng thái: Đã OPEN cursor (${total} dòng trong tập kết quả)</div>
          <p class="hint" style="margin:6px 0 0">Bấm <strong>Vòng tiếp →</strong> để thực hiện lệnh <code>FETCH NEXT</code> đầu tiên, hoặc bấm <strong>Chạy hết</strong> để duyệt toàn bộ.</p>
        </div>
      `;
    } else {
      const curr = steps[shown - 1];
      const subTableHtml = curr.subTable && curr.subTable.length > 0
        ? `<div class="cur-sub-title">Chi tiết tính giá vốn bình quân theo từng sản phẩm ở vòng ${shown}:</div>
           <div class="table-wrap">${buildTable(
             ['MaSP', 'TonTruoc', 'GiaTriTonTruoc', 'DonGiaBQ', 'SoLuongXuat', 'GiaVon'],
             curr.subTable,
             new Set(['TonTruoc', 'GiaTriTonTruoc', 'DonGiaBQ', 'SoLuongXuat', 'GiaVon']),
             -1
           )}</div>`
        : '';

      fetchBoxHtml = `
        <div class="cur-fetch-box">
          <div class="cur-fetch-head">
            <span class="cur-fetch-title">Đang thực thi vòng ${shown} / ${total}</span>
            <span class="badge ${shown < total ? 'badge-idle' : 'badge-commit'}">${shown < total ? '@@FETCH_STATUS = 0' : 'Vòng cuối'}</span>
          </div>
          <div class="cur-fetch-row">${esc(curr.fetchRow)}</div>
          <div class="cur-vars-grid">
            ${curr.vars.map(v => `
              <div class="cur-var-card">
                <div class="cur-var-name">${esc(v.name)}</div>
                <div class="cur-var-val">${esc(v.val)}</div>
              </div>
            `).join('')}
          </div>
          ${subTableHtml}
        </div>
      `;
    }

    // Bảng lịch sử các vòng đã duyệt
    const historyRows = steps.slice(0, shown).map(s => s.row);
    let historyTableHtml = '';
    if (activeCursor === 'phieuxuat') {
      historyTableHtml = buildTable(
        ['Vong', 'MaPX', 'MaHD', 'NgayXuat', 'DoanhThu', 'ThueGTGT', 'GiaVon', 'CongThucBinhQuan'],
        historyRows,
        new Set(['DoanhThu', 'ThueGTGT', 'GiaVon']),
        shown - 1
      );
    } else if (activeCursor === 'khoaso') {
      historyTableHtml = buildTable(
        ['Vong', 'MaTK', 'TenTK', 'PhatSinhNo', 'PhatSinhCo', 'Chenh', 'KetChuyen'],
        historyRows,
        new Set(['PhatSinhNo', 'PhatSinhCo', 'Chenh']),
        shown - 1
      );
    } else {
      historyTableHtml = buildTable(
        ['Vong', 'MaSP', 'TenSP', 'CoTheBan', 'DeXuatNhap', 'ThongBaoPrint'],
        historyRows,
        new Set(['CoTheBan', 'DeXuatNhap']),
        shown - 1
      );
    }

    content.innerHTML = `
      <div class="cur-wrap">
        <div class="cur-desc">${meta.desc}</div>
        ${fetchBoxHtml}
        <div class="cur-sub-title">Kết quả lũy kế các vòng đã FETCH (${shown}/${total}):</div>
        <div class="table-wrap">${historyTableHtml}</div>
      </div>
    `;
  }

  /* -------------------------------------------------------------------
     Tự gắn nút Tab "Cursor" vào .panel-right .data-tabs khi trang tải xong
     ------------------------------------------------------------------- */
  function mount() {
    injectStyles();
    const nav = document.querySelector('.panel-right .data-tabs');
    if (!nav) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn';
    btn.dataset.view = 'cursor';
    btn.textContent = 'Cursor';
    nav.appendChild(btn);

    btn.addEventListener('click', () => {
      isTabActive = true;
      nav.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      loadCursor(activeCursor, false);
      const meta = getCursorMeta();
      syncBackendTrace(meta.title, meta.sql, meta.snippetKey);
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
        cursorEngine.resetData();
        currentStep = 0;
        if (isTabActive) {
          setTimeout(() => {
            loadCursor(activeCursor, true);
            const meta = getCursorMeta();
            syncBackendTrace(meta.title, meta.sql, meta.snippetKey);
          }, 0);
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