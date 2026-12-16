// Điền tên môn và ngày học vào các prompt ở trang /prompt-ghi-bai/, kèm nút Sao chép.
(function () {
  var data = document.getElementById('cm-data');
  if (!data) return;
  var ds = JSON.parse(data.textContent);
  var mon = document.getElementById('cm-mon');
  var ngay = document.getElementById('cm-ngay');
  var ten = document.getElementById('cm-ten');
  var codes = Array.prototype.slice.call(document.querySelectorAll('.page__content pre code'));
  var goc = codes.map(function (c) { return c.textContent; });

  ds.slice().reverse().forEach(function (m) { mon.add(new Option(m.ten, m.slug)); });
  var nay = new Date();
  function hai(n) { return String(n).padStart(2, '0'); }
  ngay.value = nay.getFullYear() + '-' + hai(nay.getMonth() + 1) + '-' + hai(nay.getDate());
  try { var cu = localStorage.getItem('prompt-ghi-bai-mon'); if (ds.some(function (m) { return m.slug === cu; })) mon.value = cu; } catch (e) {}

  function dien() {
    var m = ds.find(function (x) { return x.slug === mon.value; });
    var d = ngay.value || '{NĂM-THÁNG-NGÀY}';
    var ngan = ngay.value ? ngay.value.slice(2).replace(/-/g, '') : '{NNTTNN}';
    var thay = {
      '{TÊN MÔN}': m.ten, '{ĐẶC THÙ MÔN}': m.dac_thu, '{SLUG MÔN}': m.slug, '{MÃ MÔN}': m.ma,
      '{CHUYÊN MỤC}': m.chuyen_muc || m.ten, '{NĂM-THÁNG-NGÀY}': d, '{NNTTNN}': ngan
    };
    codes.forEach(function (c, i) {
      c.textContent = Object.keys(thay).reduce(function (s, k) { return s.split(k).join(thay[k]); }, goc[i]);
    });
    ten.textContent = 'Tên file ghi âm nên đặt: ' + m.ma + ' ' + ngan + '.m4a';
    try { localStorage.setItem('prompt-ghi-bai-mon', m.slug); } catch (e) {}
  }
  mon.addEventListener('change', dien);
  ngay.addEventListener('change', dien);

  codes.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--primary btn--small';
    b.textContent = 'Sao chép';
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(c.textContent).then(function () { b.textContent = 'Đã chép'; },
        function () { b.textContent = 'Không chép được, hãy bôi đen'; });
      setTimeout(function () { b.textContent = 'Sao chép'; }, 2000);
    });
    var pre = c.closest('pre');
    var khung = pre.closest('.highlighter-rouge') || pre;
    khung.parentNode.insertBefore(b, khung);
  });
  dien();
})();
