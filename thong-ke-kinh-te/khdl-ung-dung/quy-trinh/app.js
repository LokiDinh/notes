(function () {
  "use strict";

  const data = window.PROJECT_DATA;
  if (!data) {
    document.body.innerHTML =
      '<p style="padding:24px;font-family:sans-serif;color:#b91c1c;">Không tìm thấy window.PROJECT_DATA. Hãy kiểm tra file data.js được nạp trước app.js.</p>';
    return;
  }

  const STATUS_META = {
    xong: { label: "Xong", cardClass: "status-xong", pillClass: "pill-xong" },
    "dang-lam": { label: "Đang làm", cardClass: "status-dang-lam", pillClass: "pill-dang-lam" },
    chua: { label: "Chưa", cardClass: "status-chua", pillClass: "pill-chua" }
  };

  // Trạng thái giao diện
  const state = {
    view: "flow", // "flow" | "sitemap"
    activeCH: null,
    selectedStepId: null,
    expandedPhases: new Set(data.phases.map((p) => p.id)),
    expandedSteps: new Set()
  };

  // Tạo map tra cứu nhanh
  const phaseMap = new Map(data.phases.map((p) => [p.id, p]));
  const stepMap = new Map(data.steps.map((s) => [s.id, s]));
  const nextStepsMap = new Map(data.steps.map((s) => [s.id, []]));

  data.steps.forEach((step) => {
    (step.truoc || []).forEach((prevId) => {
      if (nextStepsMap.has(prevId)) {
        nextStepsMap.get(prevId).push(step.id);
      }
    });
  });

  // DOM refs
  const elTitle = document.getElementById("project-title");
  const elSubtitle = document.getElementById("project-subtitle");
  const elProgressText = document.getElementById("progress-text");
  const elProgressFill = document.getElementById("progress-bar-fill");
  const elQuestionsGrid = document.getElementById("questions-grid");
  const elClearChBtn = document.getElementById("clear-ch-btn");

  const elBtnViewFlow = document.getElementById("btn-view-flow");
  const elBtnViewSitemap = document.getElementById("btn-view-sitemap");
  const elSitemapControls = document.getElementById("sitemap-controls");
  const elBtnExpandAll = document.getElementById("btn-expand-all");
  const elBtnCollapseAll = document.getElementById("btn-collapse-all");

  const elViewFlow = document.getElementById("view-flow");
  const elViewSitemap = document.getElementById("view-sitemap");
  const elFlowCanvas = document.getElementById("flow-canvas");
  const elFlowColumns = document.getElementById("flow-columns");
  const elFlowArrows = document.getElementById("flow-arrows");
  const elSitemapTree = document.getElementById("sitemap-tree");

  const elOverlay = document.getElementById("detail-overlay");
  const elDrawer = document.getElementById("detail-drawer");
  const elDrawerMeta = document.getElementById("drawer-meta");
  const elDrawerTitle = document.getElementById("drawer-title");
  const elDrawerBody = document.getElementById("drawer-body");
  const elDrawerClose = document.getElementById("drawer-close");

  // Hàm hỗ trợ escape HTML và tô vàng chữ "(cần nhóm xác nhận)"
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatWithConfirmHighlight(str) {
    const safe = escapeHtml(str);
    return safe.replace(
      /\(cần nhóm xác nhận\)/gi,
      '<span class="confirm-highlight">(cần nhóm xác nhận)</span>'
    );
  }

  function getStatusMeta(status) {
    return STATUS_META[status] || STATUS_META.chua;
  }

  function stepMatchesActiveCH(step) {
    if (!state.activeCH) return true;
    return Array.isArray(step.cauHoi) && step.cauHoi.includes(state.activeCH);
  }

  // 1. Render đầu trang & tiến độ
  function renderHeader() {
    elTitle.textContent = data.title || "";
    elSubtitle.textContent = data.subtitle || "";

    const total = data.steps.length;
    const done = data.steps.filter((s) => s.trangThai === "xong").length;
    elProgressText.textContent = `${done}/${total} bước đã xong`;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    elProgressFill.style.width = `${pct}%`;

    elQuestionsGrid.innerHTML = "";
    (data.questions || []).forEach((q) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ch-card" + (state.activeCH === q.id ? " active" : "");
      btn.setAttribute("aria-pressed", state.activeCH === q.id ? "true" : "false");
      btn.innerHTML = `
        <div class="ch-card-top">
          <span class="ch-badge">${escapeHtml(q.id)}</span>
          <span class="ch-purpose">${escapeHtml(q.mucDich || "")}</span>
        </div>
        <p class="ch-text">${escapeHtml(q.noiDung || "")}</p>
      `;
      btn.addEventListener("click", () => {
        state.activeCH = state.activeCH === q.id ? null : q.id;
        renderHeader();
        applyCHHighlight();
      });
      elQuestionsGrid.appendChild(btn);
    });

    elClearChBtn.classList.toggle("hidden", !state.activeCH);
  }

  // 2. Render chế độ Sơ đồ luồng
  function renderFlow() {
    elFlowColumns.innerHTML = "";

    data.phases.forEach((phase) => {
      const col = document.createElement("div");
      col.className = "phase-col";
      col.dataset.phaseId = phase.id;

      const header = document.createElement("div");
      header.className = "phase-col-header";
      header.innerHTML = `
        <span class="phase-col-code">${escapeHtml(phase.id)}</span>
        <h3 class="phase-col-title">${escapeHtml(phase.ten)}</h3>
      `;
      col.appendChild(header);

      const stack = document.createElement("div");
      stack.className = "phase-steps-stack";

      const stepsInPhase = data.steps.filter((s) => s.phase === phase.id);
      stepsInPhase.forEach((step) => {
        const meta = getStatusMeta(step.trangThai);
        const isParallel = Array.isArray(step.songSongVoi) && step.songSongVoi.length > 0;

        const card = document.createElement("button");
        card.type = "button";
        card.className = `step-card ${meta.cardClass}`;
        card.dataset.stepId = step.id;

        const chChips = (step.cauHoi || [])
          .map((ch) => `<span class="ch-chip">${escapeHtml(ch)}</span>`)
          .join("");

        card.innerHTML = `
          <div class="step-card-top">
            <span class="step-id">${escapeHtml(step.id)}</span>
            <span class="badge-group">
              ${isParallel ? '<span class="parallel-badge">song song</span>' : ""}
              <span class="status-pill ${meta.pillClass}">${meta.label}</span>
            </span>
          </div>
          <p class="step-name">${escapeHtml(step.ten)}</p>
          <div class="step-ch-list">${chChips}</div>
        `;

        card.addEventListener("click", () => openStepDetail(step.id));
        stack.appendChild(card);
      });

      col.appendChild(stack);
      elFlowColumns.appendChild(col);
    });

    applyCHHighlight();
    requestAnimationFrame(drawArrows);
  }

  // Vẽ mũi tên SVG nối các bước theo truoc
  function drawArrows() {
    if (state.view !== "flow" || window.innerWidth < 760) {
      elFlowArrows.innerHTML = "";
      return;
    }

    const canvasRect = elFlowCanvas.getBoundingClientRect();
    const width = elFlowCanvas.scrollWidth;
    const height = elFlowCanvas.scrollHeight;

    elFlowArrows.setAttribute("width", width);
    elFlowArrows.setAttribute("height", height);
    elFlowArrows.setAttribute("viewBox", `0 0 ${width} ${height}`);

    const defs = `
      <defs>
        <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#64748b"></polygon>
        </marker>
        <marker id="arrowhead-active" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#1e4d7b"></polygon>
        </marker>
      </defs>
    `;

    const paths = [];

    data.steps.forEach((step) => {
      const toEl = elFlowColumns.querySelector(`.step-card[data-step-id="${step.id}"]`);
      if (!toEl) return;
      const toRect = toEl.getBoundingClientRect();

      (step.truoc || []).forEach((prevId) => {
        const fromEl = elFlowColumns.querySelector(`.step-card[data-step-id="${prevId}"]`);
        if (!fromEl) return;
        const fromRect = fromEl.getBoundingClientRect();

        const x1 = fromRect.right - canvasRect.left;
        const y1 = fromRect.top + fromRect.height / 2 - canvasRect.top;
        const x2 = toRect.left - canvasRect.left;
        const y2 = toRect.top + toRect.height / 2 - canvasRect.top;

        const isActive =
          state.activeCH &&
          stepMatchesActiveCH(step) &&
          stepMatchesActiveCH(stepMap.get(prevId) || {});
        const isDimmed = state.activeCH && !isActive;

        const dx = Math.max(24, Math.abs(x2 - x1) * 0.45);
        const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2 - 2} ${y2}`;

        const stroke = isActive ? "#1e4d7b" : "#64748b";
        const opacity = isDimmed ? 0.16 : isActive ? 0.95 : 0.55;
        const strokeWidth = isActive ? 2.2 : 1.4;
        const marker = isActive ? "url(#arrowhead-active)" : "url(#arrowhead)";

        paths.push(
          `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-opacity="${opacity}" marker-end="${marker}" />`
        );
      });
    });

    elFlowArrows.innerHTML = defs + paths.join("");
  }

  // 3. Render chế độ Sitemap
  function renderSitemap() {
    elSitemapTree.innerHTML = "";

    data.phases.forEach((phase) => {
      const phaseEl = document.createElement("div");
      phaseEl.className = "tree-phase" + (state.expandedPhases.has(phase.id) ? " open" : "");
      phaseEl.dataset.phaseId = phase.id;

      const headerBtn = document.createElement("button");
      headerBtn.type = "button";
      headerBtn.className = "tree-phase-header";
      headerBtn.innerHTML = `
        <span class="tree-toggle" aria-hidden="true">▸</span>
        <span class="tree-phase-title">${escapeHtml(phase.id)}. ${escapeHtml(phase.ten)}</span>
        <span class="tree-phase-desc">${escapeHtml(phase.moTa || "")}</span>
      `;
      headerBtn.addEventListener("click", () => {
        if (state.expandedPhases.has(phase.id)) {
          state.expandedPhases.delete(phase.id);
          phaseEl.classList.remove("open");
        } else {
          state.expandedPhases.add(phase.id);
          phaseEl.classList.add("open");
        }
      });
      phaseEl.appendChild(headerBtn);

      const body = document.createElement("div");
      body.className = "tree-phase-body";

      const stepsInPhase = data.steps.filter((s) => s.phase === phase.id);
      stepsInPhase.forEach((step) => {
        const meta = getStatusMeta(step.trangThai);
        const isParallel = Array.isArray(step.songSongVoi) && step.songSongVoi.length > 0;

        const stepEl = document.createElement("div");
        stepEl.className = "tree-step" + (state.expandedSteps.has(step.id) ? " open" : "");
        stepEl.dataset.stepId = step.id;

        const row = document.createElement("div");
        row.className = "tree-step-row";

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "tree-step-toggle-btn";
        toggleBtn.setAttribute("aria-label", `Mở/đóng tác vụ bước ${step.id}`);
        toggleBtn.innerHTML = '<span class="tree-toggle" aria-hidden="true">▸</span>';
        toggleBtn.addEventListener("click", () => {
          if (state.expandedSteps.has(step.id)) {
            state.expandedSteps.delete(step.id);
            stepEl.classList.remove("open");
          } else {
            state.expandedSteps.add(step.id);
            stepEl.classList.add("open");
          }
        });

        const nameBtn = document.createElement("button");
        nameBtn.type = "button";
        nameBtn.className = "tree-step-name-btn";
        nameBtn.textContent = `${step.id} — ${step.ten}`;
        nameBtn.addEventListener("click", () => openStepDetail(step.id));

        const statusPill = document.createElement("span");
        statusPill.className = `status-pill ${meta.pillClass}`;
        statusPill.textContent = meta.label;

        row.appendChild(toggleBtn);
        row.appendChild(nameBtn);
        row.appendChild(statusPill);

        if (isParallel) {
          const parBadge = document.createElement("span");
          parBadge.className = "parallel-badge";
          parBadge.textContent = "song song";
          row.appendChild(parBadge);
        }

        const ul = document.createElement("ul");
        ul.className = "tree-tasks";
        (step.tacVu || []).forEach((task) => {
          const li = document.createElement("li");
          li.innerHTML = formatWithConfirmHighlight(task);
          ul.appendChild(li);
        });

        stepEl.appendChild(row);
        stepEl.appendChild(ul);
        body.appendChild(stepEl);
      });

      phaseEl.appendChild(body);
      elSitemapTree.appendChild(phaseEl);
    });

    applyCHHighlight();
  }

  // Làm nổi bật các bước liên quan đến CH đang chọn & bước đang mở chi tiết
  function applyCHHighlight() {
    elFlowColumns.querySelectorAll(".step-card").forEach((card) => {
      const step = stepMap.get(card.dataset.stepId);
      const match = stepMatchesActiveCH(step);
      card.classList.toggle("dimmed", Boolean(state.activeCH && !match));
      card.classList.toggle("highlighted", Boolean(state.activeCH && match));
      card.classList.toggle("selected", state.selectedStepId === card.dataset.stepId);
    });

    elSitemapTree.querySelectorAll(".tree-step").forEach((el) => {
      const step = stepMap.get(el.dataset.stepId);
      const match = stepMatchesActiveCH(step);
      el.classList.toggle("dimmed", Boolean(state.activeCH && !match));
      el.classList.toggle("highlighted", Boolean(state.activeCH && match));
    });

    requestAnimationFrame(drawArrows);
  }

  // 4. Mở / đóng khung chi tiết bước
  function renderStepLinks(ids) {
    if (!ids || ids.length === 0) {
      return '<span class="empty-note">Không có</span>';
    }
    return (
      '<div class="nav-chips">' +
      ids
        .map((id) => {
          const target = stepMap.get(id);
          const label = target ? `${id}: ${target.ten}` : id;
          return `<button type="button" class="step-link-chip" data-jump-id="${escapeHtml(id)}">${escapeHtml(label)}</button>`;
        })
        .join("") +
      "</div>"
    );
  }

  function openStepDetail(stepId) {
    const step = stepMap.get(stepId);
    if (!step) return;

    state.selectedStepId = stepId;
    const phase = phaseMap.get(step.phase);
    const meta = getStatusMeta(step.trangThai);
    const nextIds = nextStepsMap.get(stepId) || [];

    elDrawerMeta.innerHTML = `
      <span>${escapeHtml(step.id)}</span>
      <span>•</span>
      <span>${phase ? escapeHtml(`${phase.id}: ${phase.ten}`) : escapeHtml(step.phase)}</span>
      <span class="status-pill ${meta.pillClass}">${meta.label}</span>
    `;
    elDrawerTitle.textContent = step.ten;

    const tasksHtml = (step.tacVu || [])
      .map((t) => `<li>${formatWithConfirmHighlight(t)}</li>`)
      .join("");

    const chHtml = (step.cauHoi || []).length
      ? step.cauHoi.map((ch) => `<span class="ch-chip">${escapeHtml(ch)}</span>`).join(" ")
      : '<span class="empty-note">Không có</span>';

    elDrawerBody.innerHTML = `
      <div class="detail-block">
        <h3 class="detail-label">Tóm tắt</h3>
        <p class="detail-text">${formatWithConfirmHighlight(step.tomTat)}</p>
      </div>
      <div class="detail-block">
        <h3 class="detail-label">Tác vụ chính</h3>
        <ul class="detail-tasks">${tasksHtml}</ul>
      </div>
      <div class="detail-block">
        <h3 class="detail-label">Đầu vào</h3>
        <p class="detail-text">${formatWithConfirmHighlight(step.dauVao)}</p>
      </div>
      <div class="detail-block">
        <h3 class="detail-label">Đầu ra</h3>
        <p class="detail-text">${formatWithConfirmHighlight(step.dauRa)}</p>
      </div>
      <div class="detail-block">
        <h3 class="detail-label">Công cụ</h3>
        <p class="detail-text">${formatWithConfirmHighlight(step.congCu)}</p>
      </div>
      <div class="detail-block">
        <h3 class="detail-label">Câu hỏi nghiên cứu liên quan</h3>
        <div class="nav-chips">${chHtml}</div>
      </div>
      <div class="detail-block">
        <h3 class="detail-label">Các bước trước</h3>
        ${renderStepLinks(step.truoc)}
      </div>
      <div class="detail-block">
        <h3 class="detail-label">Các bước sau</h3>
        ${renderStepLinks(nextIds)}
      </div>
      <div class="detail-block">
        <h3 class="detail-label">Các bước chạy song song</h3>
        ${renderStepLinks(step.songSongVoi)}
      </div>
    `;

    elDrawerBody.querySelectorAll("[data-jump-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openStepDetail(btn.dataset.jumpId);
      });
    });

    elOverlay.classList.remove("hidden");
    elDrawer.classList.remove("hidden");
    elOverlay.setAttribute("aria-hidden", "false");
    elDrawer.setAttribute("aria-hidden", "false");

    applyCHHighlight();
  }

  function closeStepDetail() {
    state.selectedStepId = null;
    elOverlay.classList.add("hidden");
    elDrawer.classList.add("hidden");
    elOverlay.setAttribute("aria-hidden", "true");
    elDrawer.setAttribute("aria-hidden", "true");
    applyCHHighlight();
  }

  // 5. Chuyển đổi chế độ xem
  function setView(viewName) {
    state.view = viewName;
    const isFlow = viewName === "flow";

    elBtnViewFlow.classList.toggle("active", isFlow);
    elBtnViewFlow.setAttribute("aria-selected", isFlow ? "true" : "false");

    elBtnViewSitemap.classList.toggle("active", !isFlow);
    elBtnViewSitemap.setAttribute("aria-selected", !isFlow ? "true" : "false");

    elViewFlow.classList.toggle("active", isFlow);
    elViewSitemap.classList.toggle("active", !isFlow);
    elSitemapControls.classList.toggle("hidden", isFlow);

    if (isFlow) {
      requestAnimationFrame(drawArrows);
    }
  }

  // Gắn sự kiện
  elClearChBtn.addEventListener("click", () => {
    state.activeCH = null;
    renderHeader();
    applyCHHighlight();
  });

  elBtnViewFlow.addEventListener("click", () => setView("flow"));
  elBtnViewSitemap.addEventListener("click", () => setView("sitemap"));

  elBtnExpandAll.addEventListener("click", () => {
    data.phases.forEach((p) => state.expandedPhases.add(p.id));
    data.steps.forEach((s) => state.expandedSteps.add(s.id));
    renderSitemap();
  });

  elBtnCollapseAll.addEventListener("click", () => {
    state.expandedPhases.clear();
    state.expandedSteps.clear();
    renderSitemap();
  });

  elDrawerClose.addEventListener("click", closeStepDetail);
  elOverlay.addEventListener("click", closeStepDetail);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.selectedStepId) {
      closeStepDetail();
    }
  });

  // Vẽ lại mũi tên SVG khi thay đổi kích thước cửa sổ
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      requestAnimationFrame(drawArrows);
    }, 80);
  });

  // Khởi chạy
  renderHeader();
  renderFlow();
  renderSitemap();
})();
