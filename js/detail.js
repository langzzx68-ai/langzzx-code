/* LangzzxCode — halaman detail satu snippet */
(function () {
  var wrap = document.getElementById('detailWrap');
  var params = new URLSearchParams(location.search);
  var s = LZ.getById(params.get('id') || '');

  if (!s) {
    document.title = 'Kode tidak ditemukan — LangzzxCode';
    wrap.innerHTML = '<div class="empty-state"><p class="big">Kode ini tidak ditemukan</p>' +
      '<p class="muted">Mungkin tautannya sudah berubah atau snippet-nya sudah dihapus owner.</p>' +
      '<a class="btn btn-primary mt" href="snippets.html">Lihat semua kode</a></div>';
    return;
  }

  document.title = s.filename + ' — LangzzxCode';
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', s.desc);

  var owner = window.LZAuth && LZAuth.isOwner();
  var lineCount = String(s.code).split('\n').length;
  var pencil = '<svg class="pencil-deco" viewBox="0 0 40 220" fill="none"><rect x="14" y="34" width="12" height="150" rx="3" fill="#f4b942" stroke="#8a6d00"/><rect x="14" y="18" width="12" height="16" rx="2" fill="#e78a9b" stroke="#8a6d00"/><rect x="14" y="32" width="12" height="7" fill="#c9ccd4" stroke="#8a6d00"/><path d="M14 184h12l-6 26z" fill="#f2d5b8" stroke="#8a6d00"/><path d="M18.6 201h2.8L20 210z" fill="#333"/></svg>';

  var ownerActions = '';
  if (owner && s.custom) {
    ownerActions = '<a class="btn btn-ghost" href="publish.html?edit=' + encodeURIComponent(s.id) + '">Edit kode ini</a>' +
      '<button class="btn btn-danger" id="deleteBtn">Hapus snippet</button>';
  } else if (owner) {
    ownerActions = '<span class="chip">Snippet bawaan — ubah lewat <b>js/data.js</b> lalu deploy ulang</span>';
  }

  wrap.innerHTML =
    '<nav class="breadcrumb"><a href="index.html">Beranda</a><span class="sep">/</span>' +
    '<a href="snippets.html">' + LZ.esc(s.category) + '</a><span class="sep">/</span><span>' + LZ.esc(s.filename) + '</span></nav>' +
    '<span class="hero-kicker">' + LZ.esc(s.category) + (s.custom ? ' · baru dari owner' : '') + '</span>' +
    '<h1 class="detail-title"><span class="highlight">' + LZ.esc(s.filename || s.title) + '</span></h1>' +
    '<p class="detail-desc">' + LZ.esc(s.desc) + '</p>' +
    '<div class="chips">' +
      '<span class="chip">' + LZ.langIcon(s.lang, s.langLabel) + '</span>' +
      '<span class="chip">' + LZ.ownerBadge() + '</span>' +
      '<span class="chip">' + lineCount + ' baris</span>' +
      '<span class="chip">Diperbarui ' + LZ.formatDate(s.date) + '</span>' +
      (s.tags || []).map(function (t) { return '<span class="chip tag-chip">#' + LZ.esc(t) + '</span>'; }).join('') +
    '</div>' +
    '<div class="detail-actions">' +
      '<button class="btn btn-primary" id="copyBtn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Salin Kode</button>' +
      '<button class="btn btn-ghost" id="downloadBtn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>Unduh File</button>' +
      '<button class="btn btn-ghost" id="shareBtn">Salin Link</button>' +
      ownerActions +
    '</div>' +
    '<div style="position:relative">' + pencil +
      '<div class="paper" style="transform:rotate(-.3deg)">' +
        '<svg class="paperclip" viewBox="0 0 24 64" fill="none" stroke="#e05252" stroke-width="2.4" stroke-linecap="round"><path d="M8 58V14a6 6 0 0 1 12 0v36a4.5 4.5 0 0 1-9 0V20"/></svg>' +
        '<div class="snip-head" style="margin-bottom:14px"><h2 class="snip-title"><span class="mark">' + LZ.esc(s.filename || s.title) + '</span></h2>' +
        '<span class="meta-mini" style="margin-left:auto">' + LZ.esc(s.langLabel) + ' · ' + lineCount + ' baris</span></div>' +
        LZ.renderCode(s.code, 0) +
      '</div></div>';

  document.getElementById('copyBtn').addEventListener('click', function () { LZ.copyText(s.code, 'Kode ' + s.filename + ' tersalin!'); });
  document.getElementById('downloadBtn').addEventListener('click', function () { LZ.downloadFile(s.filename || 'snippet.txt', s.code); LZToast('File ' + s.filename + ' diunduh'); });
  document.getElementById('shareBtn').addEventListener('click', function () { LZ.copyText(location.href, 'Link snippet tersalin!'); });
  var del = document.getElementById('deleteBtn');
  if (del) del.addEventListener('click', function () {
    if (confirm('Hapus snippet "' + s.filename + '" dari perangkat ini?')) {
      LZ.deleteCustom(s.id); LZToast('Snippet dihapus');
      setTimeout(function () { location.href = 'kelola.html'; }, 600);
    }
  });

  /* Snippet terkait */
  var related = LZ.getAll().filter(function (x) { return x.id !== s.id && x.category === s.category; }).slice(0, 2);
  var relWrap = document.getElementById('relatedWrap');
  if (relWrap && related.length) {
    relWrap.innerHTML = '<h2 class="related-title">Kode lain di kategori <span class="highlight">' + LZ.esc(s.category) + '</span></h2>' +
      '<div class="snip-grid">' + related.map(function (x) {
        return '<article class="paper snip-card"><div class="snip-head"><h3 class="snip-title"><span class="mark">' + LZ.esc(x.filename) + '</span></h3></div>' +
          '<p class="snip-desc">' + LZ.esc(x.desc) + '</p>' + LZ.renderCode(x.code, 6) +
          '<div class="snip-foot"><span class="lang-badge">' + LZ.langIcon(x.lang, x.langLabel) + '</span>' +
          '<a class="link-arrow" href="snippet.html?id=' + encodeURIComponent(x.id) + '">Buka kode →</a></div></article>';
      }).join('') + '</div>';
  }
})();
