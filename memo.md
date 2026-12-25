---
title: "Memo: ghi nhớ mang đi áp dụng"
permalink: /memo/
layout: single
mathjax: true
excerpt: "Toàn bộ hộp Memo trên sổ tay, lọc theo môn và theo loại, mỗi thẻ có link về bài gốc."
---

Mỗi Memo gỡ đúng một nút thắt của một bài, đọc khoảng 1 phút. Dùng để ôn nhanh trước kỳ thi hoặc khi viết đề án. Bấm "Xem toàn văn" để mở, "Đọc trong bài" để về đúng chỗ Memo trong bài gốc.

{% assign memo_ds = site.memos | sort: "thu_tu" | sort: "trang" %}
{% assign mon_ds = memo_ds | map: "mon" | uniq %}

<div class="memo-loc" id="memo-loc-mon">
<span>Môn:</span>
<button type="button" class="is-active" data-mon="">Tất cả</button>
{% for k in mon_ds %}<button type="button" data-mon="{{ k }}">{{ site.data.memo.mon[k].ten | default: k }}</button>
{% endfor %}
</div>

<div class="memo-loc" id="memo-loc-loai">
<span>Loại:</span>
<button type="button" class="is-active" data-loai="">Tất cả</button>
{% for l in site.data.memo.loai %}<button type="button" data-loai="{{ l[0] }}"><i class="{{ l[1].icon }}" aria-hidden="true"></i> {{ l[1].ten }}</button>
{% endfor %}
</div>

<p id="memo-dem" class="memo-loc"><span>{{ memo_ds.size }} Memo</span></p>

<div class="memo-luoi">
{% for m in memo_ds %}{% assign l = site.data.memo.loai[m.loai] %}{% assign mon = site.data.memo.mon[m.mon] %}
<div class="memo memo--{{ m.loai }}" data-mon="{{ m.mon }}" data-loai="{{ m.loai }}">
<div class="memo__head">
<span class="memo__loai"><i class="{{ l.icon }}" aria-hidden="true"></i> {{ l.ten }}</span> <span class="memo-the__mon">· {{ mon.ten | default: m.mon }}</span>
<p class="memo__title">{{ m.tieu_de }}</p>
</div>
<details>
<summary>Xem toàn văn</summary>
<div class="memo__body">
{{ m.content | markdownify }}
</div>
</details>
<div class="memo__foot">Thẻ: {{ m.the | join: ", " }} · <a href="{{ m.trang | relative_url }}#memo-{{ m.slug }}">Đọc trong bài ›</a></div>
</div>
{% endfor %}
</div>

{% if memo_ds.size == 0 %}_Chưa có Memo nào._{% endif %}

<script>
(function () {
  var mon = '', loai = '';
  var the = document.querySelectorAll('.memo-luoi .memo');
  var dem = document.querySelector('#memo-dem span');
  function loc() {
    var n = 0;
    the.forEach(function (t) {
      var hien = (!mon || t.dataset.mon === mon) && (!loai || t.dataset.loai === loai);
      t.style.display = hien ? '' : 'none';
      if (hien) n++;
    });
    if (dem) dem.textContent = n + ' Memo';
  }
  function gan(id, khoa) {
    var nhom = document.getElementById(id);
    if (!nhom) return;
    nhom.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      nhom.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-active', x === b); });
      if (khoa === 'mon') mon = b.dataset.mon; else loai = b.dataset.loai;
      loc();
    });
  }
  gan('memo-loc-mon', 'mon');
  gan('memo-loc-loai', 'loai');
})();
</script>
