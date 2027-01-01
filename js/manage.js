/* LangzzxCode — kelola snippet (khusus owner) */
(function () {
  if (!LZAuth.requireOwner()) return;
  var listEl = document.getElementById('manageList');
  var totalEl = document.getElementById('mgTotal');
  var customEl = document.getElementById('mgCustom');
  var seedEl = document.getElementById('mgSeed');

  function render() {
    var all = LZ.getAll();
    var custom = all.filter(function (s) { return s.custom; });
    totalEl.textContent = all.length;
    customEl.textContent = custom.length;
    seedEl.textContent = all.length - custom.length;

    if (!all.length) {
      listEl.innerHTML = '<div class="empty-state"><p class="big">Belum ada kode</p><p class="muted">Publish kode pertamamu sekarang.</p><a class="btn btn-primary mt" href="publish.html">+ Publish Kode</a></div>';
      return;
    }
    listEl.innerHTML = all.map(function (s) {
      var badge = s.custom
        ? '<span class="src-badge src-custom">Baru · di perangkat ini</span>'
        : '<span class="src-badge src-seed">Bawaan · data.js</span>';
      var acts = '<a class="btn btn-ghost btn-sm" href="snippet.html?id=' + encodeURIComponent(s.id) + '">Lihat</a>';
      if (s.custom) {
        acts += '<a class="btn btn-ghost btn-sm" href="publish.html?edit=' + encodeURIComponent(s.id) + '">Edit</a>' +
          '<button class="btn btn-ghost btn-sm" data-entry="' + LZ.esc(s.id) + '" title="Salin kode untuk ditempel ke js/data.js">Kode utk data.js</button>' +
          '<button class="btn btn-danger btn-sm" data-del="' + LZ.esc(s.id) + '">Hapus</button>';
      }
      return '<div class="manage-row">' +
        '<span class="lang-badge">' + LZ.langIcon(s.lang, s.langLabel) + '</span>' +
        '<div style="min-width:0"><div class="t">' + LZ.esc(s.filename || s.title) + '</div>' +
        '<div class="d">' + LZ.esc(s.category) + ' · ' + LZ.formatDate(s.date) + ' · ' + String(s.code).split('\n').length + ' baris</div></div>' +
        badge + '<div class="acts">' + acts + '</div></div>';
    }).join('');
  }

  listEl.addEventListener('click', function (e) {
    var del = e.target.closest('[data-del]');
    if (del) {
      var s = LZ.getById(del.getAttribute('data-del'));
      if (s && confirm('Hapus "' + s.filename + '" dari perangkat ini? Snippet bawaan di data.js tidak ikut terhapus.')) {
        LZ.deleteCustom(s.id); LZToast('Snippet dihapus'); render();
      }
      return;
    }
    var ent = e.target.closest('[data-entry]');
    if (ent) {
      var sn = LZ.getById(ent.getAttribute('data-entry'));
      if (sn) LZ.copyText(LZ.entryForDataJs(sn), 'Entri data.js tersalin — tempel ke js/data.js lalu deploy ulang!');
    }
  });

  document.getElementById('exportBtn').addEventListener('click', function () {
    var custom = LZ.getCustom();
    if (!custom.length) { LZToast('Belum ada snippet baru untuk diekspor'); return; }
    LZ.downloadFile('langzzx-snippets-baru.json', JSON.stringify(custom, null, 2), 'application/json');
    LZToast('JSON snippet baru diunduh');
  });

  render();
})();
