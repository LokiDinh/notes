/* Nút "Hỏi AI" dùng chung cho mọi trang ôn thi trong /notes.
   - "Sao chép & hỏi AI của bạn": ai cũng thấy; chép câu hỏi + tóm tắt chương, rồi hiện lựa chọn Gemini / ChatGPT / Claude để mở và dán.
   - "Hỏi notebook của tôi": chỉ hiện khi bật chế độ chủ trang (mở trang bất kỳ với #chu-trang; tắt bằng #khach).
   Link notebook theo từng trang nằm trong /notes/assets/ask-ai-config.json. */
(() => {
  const OWNER_KEY = 'askai-owner';
  const CFG_URL = '/notes/assets/ask-ai-config.json';
  try {
    if (location.hash === '#chu-trang') localStorage.setItem(OWNER_KEY, '1');
    if (location.hash === '#khach') localStorage.removeItem(OWNER_KEY);
  } catch (e) {}
  const isOwner = () => { try { return localStorage.getItem(OWNER_KEY) === '1'; } catch (e) { return false; } };

  let cfg = {};
  fetch(CFG_URL, { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).then(j => { cfg = j || {}; scan(); }).catch(() => {});
  const notebookUrl = () => {
    const p = location.pathname;
    let best = '';
    for (const k of Object.keys(cfg)) if (cfg[k] && p.startsWith(k) && k.length > best.length) best = k;
    return best ? cfg[best] : '';
  };

  const css = document.createElement('style');
  css.textContent = `
.askai{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.askai button{min-height:40px;padding:8px 12px;border-radius:10px;border:1px solid #c9d3ee;background:transparent;color:#2453c4;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.askai button:hover{background:rgba(36,83,196,.08)}
.askai button.nb{color:#0f6e56;border-color:#a7d8c6}
.askai-pick{display:flex;flex-wrap:wrap;gap:6px;width:100%}
.askai-pick a{display:inline-flex;align-items:center;min-height:36px;padding:6px 12px;border-radius:999px;background:rgba(36,83,196,.1);color:#2453c4;font-size:14px;font-weight:600;text-decoration:none}
.askai-pick a:hover{background:rgba(36,83,196,.18)}
@media (prefers-color-scheme:dark){.askai button{color:#8fb0ff;border-color:#33406a}.askai-pick a{color:#8fb0ff;background:rgba(143,176,255,.12)}.askai button.nb{color:#5fd3a6;border-color:#245446}}
.askai-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);max-width:min(92vw,520px);background:#1b2133;color:#fff;padding:12px 16px;border-radius:12px;font:14px/1.5 system-ui,sans-serif;z-index:9999;box-shadow:0 6px 20px rgba(0,0,0,.25)}`;
  document.head.appendChild(css);

  const toast = msg => {
    document.querySelector('.askai-toast')?.remove();
    const t = document.createElement('div');
    t.className = 'askai-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 6000);
  };

  const copy = text => {
    try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).catch(() => fallback(text)); return; } } catch (e) {}
    fallback(text);
  };
  const fallback = text => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  };

  const clean = s => s.replace(/Sao chép & hỏi AI của bạn ↗|✓ Đã chép — chọn AI rồi dán|Gemini ↗|ChatGPT ↗|Claude ↗|Hỏi AI ↗|Hỏi notebook của tôi ↗|Kiểm tra/g, '').replace(/\n{3,}/g, '\n\n').trim();

  function summaryText() {
    const d = document.querySelector('details.summary-box, details.sum, details.panel, details[open] ul, .summary-list');
    const el = d ? (d.closest('details') || d) : null;
    if (!el) return '';
    return el.innerText.replace(/^Tóm tắt kiến thức\s*/i, '').trim().slice(0, 1800);
  }
  function chapterTitle() {
    for (const s of ['.ch-head h2', 'main h2', '.page__title']) {
      const h = document.querySelector(s);
      if (h && h.innerText.trim()) return h.innerText.trim();
    }
    return '';
  }
  function courseTitle() {
    return (document.querySelector('h1')?.innerText || document.title).replace(/\s+/g, ' ').trim();
  }

  function buildPrompt(qText) {
    const sum = summaryText();
    let p = `Mình đang ôn môn "${courseTitle()}"${chapterTitle() ? `, phần "${chapterTitle()}"` : ''}. Đây là một câu trong bài ôn:\n---\n${qText.slice(0, 2500)}\n---\n`;
    if (sum) p += `Tóm tắt kiến thức của phần này (để bạn bám sát cách trình bày của môn học):\n${sum}\n\n`;
    p += 'Hãy giải thích vì sao đáp án đúng là đúng và các lựa chọn còn lại sai, nêu quy tắc hoặc khái niệm liên quan, rồi cho thêm 2 ví dụ tương tự. Nếu câu hỏi hoặc đáp án có vẻ chưa chính xác, hãy chỉ ra và giải thích.';
    return p;
  }

  const AIS = [
    ['Gemini', 'https://gemini.google.com/app'],
    ['ChatGPT', 'https://chatgpt.com/'],
    ['Claude', 'https://claude.ai/new']
  ];
  const LABEL = 'Sao chép & hỏi AI của bạn ↗';

  function makeBar(getText) {
    const bar = document.createElement('div');
    bar.className = 'askai';
    const g = document.createElement('button');
    g.type = 'button'; g.textContent = LABEL;
    g.title = 'Chép câu hỏi kèm tóm tắt chương, rồi chọn AI để dán vào';
    g.addEventListener('click', e => {
      e.stopPropagation();
      copy(buildPrompt(getText()));
      g.textContent = '✓ Đã chép — chọn AI rồi dán';
      setTimeout(() => { g.textContent = LABEL; }, 4000);
      toast('Đã chép câu hỏi. Chọn AI bên dưới nút, rồi bấm vào ô chat và dán (Ctrl+V / Cmd+V).');
      if (bar.querySelector('.askai-pick')) return;
      const pick = document.createElement('div');
      pick.className = 'askai-pick';
      for (const [name, url] of AIS) {
        const a = document.createElement('a');
        a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = name + ' ↗';
        a.addEventListener('click', ev => { ev.stopPropagation(); setTimeout(() => pick.remove(), 300); });
        pick.appendChild(a);
      }
      bar.appendChild(pick);
      setTimeout(() => pick.remove(), 30000);
    });
    bar.appendChild(g);
    if (isOwner()) {
      const n = document.createElement('button');
      n.type = 'button'; n.className = 'nb'; n.textContent = 'Hỏi notebook của tôi ↗';
      n.addEventListener('click', e => {
        e.stopPropagation();
        const url = notebookUrl();
        if (!url) { toast('Môn này chưa có link notebook. Nhờ Claude thêm vào ask-ai-config.json.'); return; }
        window.open(url, '_blank', 'noopener');
        copy(buildPrompt(getText()));
        toast('Đã chép câu hỏi. Trong notebook, dán vào ô hỏi (Ctrl+V / Cmd+V).');
      });
      bar.appendChild(n);
    }
    return bar;
  }

  const inExam = () => /thi-thu/.test(location.hash);
  const answered = card => !!card.querySelector('.fb, .feedback, .fbx .fb, [class*="feedback"]:not(:empty)');

  function scan() {
    // Trang ôn thi tương tác: mỗi câu là một thẻ có nút hoặc ô nhập
    document.querySelectorAll('.q, article.card, .card[id^="card-"], .q-card, article[id^="card-"]').forEach(card => {
      if (!card.querySelector('button:not(.askai button), input')) return;
      if (inExam() && !answered(card)) { card.querySelector('.askai')?.remove(); return; }
      if (card.querySelector('.askai')) return;
      card.appendChild(makeBar(() => clean(card.innerText)));
    });
    // Trang tĩnh (Jekyll), ví dụ 600 câu hạng B: mỗi câu bắt đầu bằng h3 id="cau-…"
    document.querySelectorAll('h3[id^="cau-"]').forEach(h => {
      let el = h.nextElementSibling, last = h, parts = [h.innerText];
      while (el && el.tagName !== 'H3' && el.tagName !== 'HR') {
        if (el.classList.contains('askai')) return;
        if (el.tagName === 'DETAILS') parts.push('Đáp án: ' + el.innerText.replace(/^Xem đáp án\s*/, ''));
        else parts.push(el.innerText);
        last = el; el = el.nextElementSibling;
      }
      last.insertAdjacentElement('afterend', makeBar(() => clean(parts.join('\n'))));
    });
  }

  let t = null;
  const run = () => { clearTimeout(t); t = setTimeout(scan, 150); };
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', run);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();
