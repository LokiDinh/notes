/* Cột phải: thẻ từ khóa và bài liên quan (chỉ trên màn hình rộng). */
(() => {
  if (window.innerWidth < 1024) return;
  const content = document.querySelector('.page__content');
  if (!content) return;
  const here = location.pathname.replace(/\/+$/, '');
  const tags = [...document.querySelectorAll('.page__taxonomy a[rel="tag"], .page__taxonomy .page__taxonomy-item')]
    .filter(a => a.tagName === 'A' && /\/tags\//.test(a.getAttribute('href') || ''));
  const rel = [...document.querySelectorAll('.page__related .archive__item-title a')]
    .filter(a => a.pathname.replace(/\/+$/, '') !== here).slice(0, 5);
  if (!tags.length && !rel.length) return;

  let aside = content.querySelector('.sidebar__right');
  if (!aside) { aside = document.createElement('aside'); aside.className = 'sidebar__right'; content.prepend(aside); }
  const box = document.createElement('nav');
  box.className = 'side-extra';
  box.setAttribute('aria-label', 'Thẻ và bài liên quan');

  if (tags.length) {
    const h = document.createElement('h4'); h.textContent = 'Thẻ từ khóa'; box.append(h);
    const wrap = document.createElement('div'); wrap.className = 'side-extra__tags';
    const LIMIT = 14;
    tags.slice(0, LIMIT).forEach(a => {
      const t = document.createElement('a'); t.href = a.href; t.textContent = a.textContent.trim(); wrap.append(t);
    });
    if (tags.length > LIMIT) {
      const more = document.createElement('a'); more.className = 'more'; more.href = '#';
      more.textContent = '+' + (tags.length - LIMIT) + ' thẻ khác';
      more.addEventListener('click', e => { e.preventDefault(); document.querySelector('.page__taxonomy')?.scrollIntoView({ behavior: 'smooth' }); });
      wrap.append(more);
    }
    box.append(wrap);
  }
  if (rel.length) {
    const h = document.createElement('h4'); h.textContent = 'Bài liên quan'; box.append(h);
    const ul = document.createElement('ul');
    rel.forEach(a => { const li = document.createElement('li'); const l = document.createElement('a'); l.href = a.href; l.textContent = a.textContent.trim(); li.append(l); ul.append(li); });
    box.append(ul);
  }
  aside.append(box);
})();
