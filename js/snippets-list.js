/* LangzzxCode — halaman Snippet: cari + filter kategori/bahasa + daftar semua snippet */
(function () {
  var gridEl = document.getElementById('allSnipGrid');
  var pillsEl = document.getElementById('allCatPills');
  var searchEl = document.getElementById('allSearchInput');
  var langEl = document.getElementById('langFilter');
  var countEl = document.getElementById('allResultCount');
  var activeCat = 'Semua';

  function renderLangOptions(list) {
    var seen = {};
    var opts = ['<option value="">Semua bahasa</option>'];
    list.forEach(function (s) {
      if (!seen[s.lang]) { seen[s.lang] = 1; opts.push('<option value="' + LZ.esc(s.lang) + '">' + LZ.esc(s.langLabel) + '</option>'); }
    });
    var cur = langEl.value;
    langEl.innerHTML = opts.join('');
    langEl.value = seen[cur] ? cur : '';
  }

  function renderPills(list) {
    var cats = ['Semua'];
    list.forEach(function (s) { if (cats.indexOf(s.category) === -1) cats.push(s.category); });
    pillsEl.innerHTML = cats.map(function (c) {
      return '<button class="pill' + (c === activeCat ? ' active' : '') + '" data-cat="' + LZ.esc(c) + '">' + LZ.esc(c) + '</button>';
    }).join('');
  }

  function render() {
    var all = LZ.getAll();
    renderLangOptions(all);
    renderPills(all);
    var q = searchEl.value.trim().toLowerCase();
    var lang = langEl.value;
    var filtered = all.filter(function (s) {
      if (activeCat !== 'Semua' && s.category !== activeCat) return false;
      if (lang && s.lang !== lang) return false;
      if (!q) return true;
      var hay = [s.title, s.desc, s.category, s.langLabel, (s.tags || []).join(' '), s.code].join(' ').toLowerCase();
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
    });
    countEl.textContent = filtered.length + ' dari ' + all.length + ' snippet';
    if (!filtered.length) {
      gridEl.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p class="big">Tidak ada yang cocok</p>' +
        '<p class="muted">Coba kata kunci, kategori, atau bahasa lain.</p>' +
        '<button class="btn btn-primary btn-sm mt" id="resetAll">Reset pencarian &amp; filter</button></div>';
      document.getElementById('resetAll').addEventListener('click', function () {
        activeCat = 'Semua'; searchEl.value = ''; langEl.value = ''; render();
      });
      return;
    }
    gridEl.innerHTML = filtered.map(LZ.snippetCard).join('');
  }

  document.addEventListener('click', function (e) {
    var pill = e.target.closest('[data-cat]');
    if (pill) { activeCat = pill.getAttribute('data-cat'); render(); return; }
    var cp = e.target.closest('[data-copy]');
    if (cp) {
      e.preventDefault(); e.stopPropagation();
      var s = LZ.getById(cp.getAttribute('data-copy'));
      if (s) LZ.copyText(s.code, 'Kode ' + s.filename + ' tersalin!');
      return;
    }
    var card = e.target.closest('.snip-card');
    if (card && !e.target.closest('a,button')) location.href = 'snippet.html?id=' + encodeURIComponent(card.getAttribute('data-id'));
  });

  searchEl.addEventListener('input', render);
  langEl.addEventListener('change', render);
  document.getElementById('allSearchForm').addEventListener('submit', function (e) { e.preventDefault(); render(); });
  render();
})();
