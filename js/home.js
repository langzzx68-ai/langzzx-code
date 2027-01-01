/* LangzzxCode — beranda: featured, pencarian, filter kategori, daftar snippet */
(function () {
  var gridEl = document.getElementById('snipGrid');
  var featuredEl = document.getElementById('featuredWrap');
  var pillsEl = document.getElementById('catPills');
  var searchEl = document.getElementById('searchInput');
  var countEl = document.getElementById('resultCount');
  var activeCat = 'Semua';

  var clipSvg = '<svg class="paperclip" viewBox="0 0 24 64" fill="none" stroke="#e05252" stroke-width="2.4" stroke-linecap="round"><path d="M8 58V14a6 6 0 0 1 12 0v36a4.5 4.5 0 0 1-9 0V20"/></svg>';
  var copySvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  var arrowSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  function matches(s, q) {
    if (activeCat !== 'Semua' && s.category !== activeCat) return false;
    if (!q) return true;
    var hay = [s.title, s.desc, s.category, s.langLabel, (s.tags || []).join(' '), s.code].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function cardHtml(s) {
    return '<article class="paper snip-card" data-id="' + LZ.esc(s.id) + '">' + clipSvg +
      '<div class="snip-head"><h3 class="snip-title"><span class="mark">' + LZ.esc(s.filename || s.title) + '</span></h3>' +
      '<button class="copy-btn" data-copy="' + LZ.esc(s.id) + '" title="Salin kode">' + copySvg + 'Salin</button></div>' +
      '<p class="snip-desc">' + LZ.esc(s.desc) + '</p>' +
      LZ.renderCode(s.code, 9) +
      '<div class="snip-foot">' +
      '<span class="lang-badge">' + LZ.langIcon(s.lang, s.langLabel) + '</span>' +
      '<span class="cat-chip">' + LZ.esc(s.category) + '</span>' +
      '<span class="meta-mini">' + LZ.formatDate(s.date) + '</span>' +
      LZ.ownerBadge() +
      '<a class="link-arrow" href="snippet.html?id=' + encodeURIComponent(s.id) + '">Buka kode ' + arrowSvg + '</a>' +
      (s.custom ? '<span class="src-badge src-custom">Baru · owner</span>' : '') +
      '</div></article>';
  }

  function renderFeatured(list) {
    if (!featuredEl) return;
    var s = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === 'langzzxcode-js') s = list[i];
    if (!s) s = list[0];
    if (!s) { featuredEl.innerHTML = ''; return; }
    featuredEl.innerHTML =
      '<article class="paper featured" data-id="' + LZ.esc(s.id) + '">' + clipSvg +
      '<div class="snip-head"><h3 class="snip-title" style="font-size:clamp(34px,5vw,44px)"><span class="mark">' + LZ.esc(s.filename || s.title) + '</span></h3>' +
      '<button class="copy-btn" data-copy="' + LZ.esc(s.id) + '">' + copySvg + 'Salin</button></div>' +
      '<p class="snip-desc" style="-webkit-line-clamp:3;font-size:15px">' + LZ.esc(s.desc) + '</p>' +
      LZ.renderCode(s.code, 10) +
      '<div class="snip-foot"><span class="lang-badge">' + LZ.langIcon(s.lang, s.langLabel) + '</span>' +
      '<span class="cat-chip">' + LZ.esc(s.category) + '</span>' +
      LZ.ownerBadge() +
      '<a class="link-arrow" href="snippet.html?id=' + encodeURIComponent(s.id) + '">Buka kode ' + arrowSvg + '</a></div></article>';
  }

  function renderPills(list) {
    var cats = ['Semua'];
    list.forEach(function (s) { if (cats.indexOf(s.category) === -1) cats.push(s.category); });
    pillsEl.innerHTML = cats.map(function (c) {
      return '<button class="pill' + (c === activeCat ? ' active' : '') + '" data-cat="' + LZ.esc(c) + '">' + LZ.esc(c) + '</button>';
    }).join('');
  }

  function renderStats(list) {
    var langs = {}, cats = {};
    list.forEach(function (s) { langs[s.langLabel] = 1; cats[s.category] = 1; });
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set('statTotal', list.length);
    set('statCat', Object.keys(cats).length);
    set('statLang', Object.keys(langs).length);
    set('statLines', list.reduce(function (a, s) { return a + String(s.code || '').split('\n').length; }, 0).toLocaleString('id-ID'));
  }

  function render() {
    var all = LZ.getAll();
    var q = searchEl ? searchEl.value.trim() : '';
    var filtered = all.filter(function (s) { return matches(s, q); });
    renderFeatured(all);
    renderPills(all); renderStats(all);
    if (countEl) countEl.textContent = filtered.length + ' snippet' + (activeCat !== 'Semua' ? ' di kategori ' + activeCat : '');
    if (!filtered.length) {
      gridEl.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p class="big">Yah, tidak ketemu…</p>' +
        '<p class="muted">Coba kata kunci lain atau reset filternya.</p>' +
        '<button class="btn btn-primary btn-sm mt" id="resetFilter">Reset pencarian</button></div>';
      var r = document.getElementById('resetFilter');
      if (r) r.addEventListener('click', function () {
        activeCat = 'Semua'; if (searchEl) searchEl.value = ''; render();
      });
      return;
    }
    gridEl.innerHTML = filtered.map(cardHtml).join('');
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
    var card = e.target.closest('.snip-card, .paper.featured');
    if (card && card.getAttribute('data-id') && !e.target.closest('a,button')) {
      location.href = 'snippet.html?id=' + encodeURIComponent(card.getAttribute('data-id'));
    }
  });

  if (searchEl) {
    searchEl.addEventListener('input', render);
    var form = document.getElementById('searchForm');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      document.getElementById('koleksi').scrollIntoView({ behavior: 'smooth' });
    });
  }
  render();
})();
