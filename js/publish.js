/* LangzzxCode — publish / edit snippet (khusus owner) */
(function () {
  if (!LZAuth.requireOwner()) return;

  var form = document.getElementById('publishForm');
  var fields = {
    title: document.getElementById('fTitle'),
    lang: document.getElementById('fLang'),
    category: document.getElementById('fCategory'),
    desc: document.getElementById('fDesc'),
    tags: document.getElementById('fTags'),
    code: document.getElementById('fCode')
  };
  var preview = document.getElementById('livePreview');
  var err = document.getElementById('publishError');
  var success = document.getElementById('publishSuccess');
  var heading = document.getElementById('publishHeading');
  var submitBtn = document.getElementById('publishSubmit');
  var editing = null;
  var lastSaved = null;

  var LANGS = {
    js: 'JavaScript', ts: 'TypeScript', py: 'Python', html: 'HTML', css: 'CSS',
    bash: 'Bash', json: 'JSON', php: 'PHP', go: 'Go', sql: 'SQL', text: 'Lainnya'
  };
  var langHint = document.getElementById('langDetectHint');
  var langManuallySet = false;

  /* Bahasa dipilih otomatis dari nama file / isi kode, sampai owner memilih manual */
  function applyAutoLang(force) {
    var d = LZ.detectLang(fields.title.value, fields.code.value);
    if (!langManuallySet || force) fields.lang.value = d.lang;
    if (langHint) {
      langHint.innerHTML = langManuallySet && !force
        ? 'Bahasa kamu pilih sendiri (<b>' + LZ.esc(LANGS[fields.lang.value] || fields.lang.value) + '</b>). Klik tombol di samping bila ingin deteksi otomatis lagi.'
        : 'Terdeteksi otomatis: <b>' + LZ.esc(d.label) + '</b> (' + LZ.esc(d.reason) + '). Bebas diubah manual di daftar bahasa.';
    }
    return d;
  }

  var editId = new URLSearchParams(location.search).get('edit');
  if (editId) {
    editing = LZ.getById(editId);
    if (editing && editing.custom) {
      fields.title.value = editing.filename || editing.title;
      fields.lang.value = editing.lang;
      fields.category.value = editing.category;
      fields.desc.value = editing.desc;
      fields.tags.value = (editing.tags || []).join(', ');
      fields.code.value = editing.code;
      heading.innerHTML = 'Edit <span class="highlight">kode</span>';
      submitBtn.textContent = 'Simpan Perubahan';
      document.title = 'Edit ' + editing.filename + ' — LangzzxCode';
      langManuallySet = true; /* hormati bahasa tersimpan; owner bisa klik Deteksi Otomatis */
    } else editing = null;
  }

  function currentFilename() {
    var t = fields.title.value.trim();
    return t || 'snippet.js';
  }
  function renderPreview() {
    var name = currentFilename();
    preview.innerHTML =
      '<div class="snip-head"><h3 class="snip-title"><span class="mark">' + LZ.esc(name) + '</span></h3></div>' +
      '<p class="snip-desc">' + LZ.esc(fields.desc.value || 'Deskripsimu akan tampil di sini…') + '</p>' +
      LZ.renderCode(fields.code.value || '// Kode kamu akan muncul di sini', 9) +
      '<div class="snip-foot"><span class="lang-badge">' + LZ.langIcon(fields.lang.value, LANGS[fields.lang.value] || fields.lang.value) + '</span>' +
      '<span class="cat-chip">' + LZ.esc(fields.category.value) + '</span>' + LZ.ownerBadge() + '</div>';
  }
  Object.keys(fields).forEach(function (k) {
    function onField() {
      if (k === 'lang') langManuallySet = true; /* pilihan manual menang atas deteksi */
      else applyAutoLang(false);
      renderPreview();
    }
    fields[k].addEventListener('input', onField);
    fields[k].addEventListener('change', onField);
  });
  var autoBtn = document.getElementById('autoLangBtn');
  if (autoBtn) autoBtn.addEventListener('click', function () {
    langManuallySet = false;
    var d = applyAutoLang(true);
    renderPreview();
    LZToast('Bahasa terdeteksi: ' + d.label);
  });
  applyAutoLang(false);
  renderPreview();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.classList.remove('show');
    var title = fields.title.value.trim();
    var code = fields.code.value.replace(/\n+$/, '');
    if (!title) { err.textContent = 'Nama file wajib diisi, misalnya: menu.js'; err.classList.add('show'); fields.title.focus(); return; }
    if (title.length > 80) { err.textContent = 'Nama file terlalu panjang (maks. 80 karakter).'; err.classList.add('show'); return; }
    if (!fields.desc.value.trim()) { err.textContent = 'Deskripsi wajib diisi agar pengunjung paham kode ini untuk apa.'; err.classList.add('show'); fields.desc.focus(); return; }
    if (code.trim().length < 10) { err.textContent = 'Kode terlalu pendek — tempelkan kode lengkapnya dulu ya.'; err.classList.add('show'); fields.code.focus(); return; }

    var filename = title;
    var snippet = {
      id: editing ? editing.id : LZ.makeId(filename),
      title: filename,
      filename: filename,
      desc: fields.desc.value.trim(),
      lang: fields.lang.value,
      langLabel: LANGS[fields.lang.value] || fields.lang.value,
      category: fields.category.value,
      tags: fields.tags.value.split(',').map(function (t) { return t.trim().toLowerCase().replace(/\s+/g, '-'); }).filter(Boolean).slice(0, 8),
      code: code,
      date: new Date().toISOString().slice(0, 10)
    };
    LZ.saveSnippet(snippet);
    lastSaved = snippet;
    editing = snippet;
    submitBtn.textContent = 'Simpan Perubahan';
    heading.innerHTML = 'Edit <span class="highlight">kode</span>';
    success.classList.add('show');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    LZToast(editId ? 'Perubahan disimpan!' : 'Snippet diterbitkan!');
  });

  document.getElementById('viewBtn').addEventListener('click', function () {
    if (lastSaved) location.href = 'snippet.html?id=' + encodeURIComponent(lastSaved.id);
  });
  document.getElementById('copyEntryBtn').addEventListener('click', function () {
    if (lastSaved) LZ.copyText(LZ.entryForDataJs(lastSaved), 'Entri data.js tersalin — tempel lalu deploy ulang!');
  });
  document.getElementById('resetBtn').addEventListener('click', function () {
    if (!confirm('Kosongkan semua isian form?')) return;
    form.reset(); editing = null; lastSaved = null; langManuallySet = false;
    applyAutoLang(true);
    success.classList.remove('show');
    heading.innerHTML = 'Tulis <span class="highlight">kode</span> baru';
    submitBtn.textContent = 'Publish Kode';
    renderPreview();
  });
})();
