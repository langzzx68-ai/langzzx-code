/* LangzzxCode — penyimpanan, pencarian, rendering kode */
(function () {
  var KEY_CUSTOM = 'lz_custom_snippets_v1';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* --- Pewarna sintaks sederhana (aman: semua teks di-escape dulu per token) --- */
  var KEYWORDS = ('import|from|export|const|let|var|function|return|await|async|if|else|for|while|do|new|class|extends|try|catch|finally|throw|switch|case|break|continue|default|of|in|typeof|instanceof|this|null|undefined|true|false|yield|void|delete|print|def|elif|lambda|with|as|pass|raise|global|None|True|False').split('|');
  var TOKEN_RE = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;

  function highlightLine(line) {
    var out = '', m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(line)) !== null) {
      if (m[1]) out += '<span class="tok-c">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tok-s">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="tok-n">' + esc(m[3]) + '</span>';
      else if (m[4]) {
        if (KEYWORDS.indexOf(m[4]) !== -1) out += '<span class="tok-k">' + esc(m[4]) + '</span>';
        else {
          var rest = line.slice(TOKEN_RE.lastIndex);
          out += (/^\s*\(/.test(rest) ? '<span class="tok-f">' + esc(m[4]) + '</span>' : esc(m[4]));
        }
      } else out += esc(m[0]);
      if (m.index === TOKEN_RE.lastIndex - 1 && m[0] === '') TOKEN_RE.lastIndex++;
    }
    return out || '&nbsp;';
  }

  /* Render kode sebagai baris bernomor di atas kertas bergaris */
  function renderCode(code, limit) {
    var lines = String(code || '').replace(/\n$/, '').split('\n');
    if (limit && lines.length > limit) lines = lines.slice(0, limit);
    var html = '<div class="code-paper' + (limit ? ' preview' : '') + '"><div class="code-scroll"><div class="code-lines">';
    for (var i = 0; i < lines.length; i++) {
      html += '<div class="cl"><span class="ln">' + (i + 1) + '</span><code>' + highlightLine(lines[i]) + '</code></div>';
    }
    return html + '</div></div></div>';
  }

  /* --- Data: bawaan (data.js) + tambahan owner (localStorage perangkat owner) --- */
  function getCustom() {
    try { return JSON.parse(localStorage.getItem(KEY_CUSTOM) || '[]'); } catch (e) { return []; }
  }
  function setCustom(list) { localStorage.setItem(KEY_CUSTOM, JSON.stringify(list)); }

  function getAll() {
    var seed = (window.SEED_SNIPPETS || []).map(function (s) { return Object.assign({}, s, { custom: false }); });
    var custom = getCustom().map(function (s) { return Object.assign({}, s, { custom: true }); });
    return custom.concat(seed);
  }
  function getById(id) {
    var all = getAll();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function saveSnippet(snippet) {
    var list = getCustom();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === snippet.id) { list[i] = snippet; setCustom(list); return snippet; }
    }
    list.unshift(snippet); setCustom(list); return snippet;
  }
  function deleteCustom(id) {
    setCustom(getCustom().filter(function (s) { return s.id !== id; }));
  }
  function slugify(text) {
    return String(text || 'snippet').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'snippet';
  }
  function makeId(title) {
    return slugify(title.replace(/\.[^.]+$/, '')) + '-' + Date.now().toString(36);
  }
  /* Potongan kode JS untuk ditempel ke js/data.js agar permanen & publik */
  function entryForDataJs(s) {
    var obj = {
      id: s.id, title: s.title, filename: s.filename, desc: s.desc,
      lang: s.lang, langLabel: s.langLabel, category: s.category,
      tags: s.tags || [], date: s.date, code: s.code
    };
    return '  {\n' + Object.keys(obj).map(function (k) {
      var v = obj[k];
      return '    ' + k + ': ' + (typeof v === 'string' ? '`' + v.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`' : JSON.stringify(v));
    }).join(',\n') + '\n  },';
  }

  function formatDate(iso) {
    try {
      return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return iso || ''; }
  }
  /* Ikon bahasa/stack: berkas SVG provider di assets/icons/, cadangan ke text.svg */
  var LANG_ICONS = { js: 1, ts: 1, py: 1, html: 1, css: 1, bash: 1, json: 1, php: 1, go: 1, sql: 1, text: 1 };
  function langIcon(lang, label) {
    var key = LANG_ICONS[lang] ? lang : 'text';
    return '<img class="lang-ic" src="assets/icons/' + key + '.svg" alt="" width="22" height="22" loading="lazy">' + esc(label || lang);
  }

  /* Pengunggah: selalu owner (LangzzxCode) dengan centang biru terverifikasi */
  var VERIFIED_SVG = '<svg class="verified-ic" viewBox="0 0 24 24" aria-label="Owner terverifikasi" role="img"><path fill="#1d9bf0" d="M23 12l-2.44-2.78.34-3.68-3.61-.82-1.89-3.18L12 3 8.6 1.54 6.71 4.72l-3.61.81.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21l3.4 1.46 1.89-3.18 3.61-.81-.34-3.68L23 12zm-12.91 4.47l-4.3-4.29 1.43-1.42 2.86 2.85 5.28-5.29 1.42 1.42-7.69 7.73z"/></svg>';
  function ownerBadge() {
    return '<span class="owner-by"><img class="owner-ava" src="assets/logo.svg" alt="" width="20" height="20">LangzzxCode' + VERIFIED_SVG + '</span>';
  }

  /* Deteksi bahasa otomatis dari ekstensi file / isi kode (hasil awal; tetap bisa diubah manual) */
  var LANG_LABELS = { js: 'JavaScript', ts: 'TypeScript', py: 'Python', html: 'HTML', css: 'CSS', bash: 'Bash', json: 'JSON', php: 'PHP', go: 'Go', sql: 'SQL', text: 'Lainnya' };
  function detectLang(filename, code) {
    var name = String(filename || '').toLowerCase();
    var ext = name.indexOf('.') !== -1 ? name.split('.').pop() : '';
    var byExt = { js: 'js', mjs: 'js', cjs: 'js', ts: 'ts', tsx: 'ts', jsx: 'js', py: 'py', html: 'html', htm: 'html', css: 'css', scss: 'css', sh: 'bash', bash: 'bash', zsh: 'bash', json: 'json', php: 'php', go: 'go', sql: 'sql' };
    if (byExt[ext]) return { lang: byExt[ext], label: LANG_LABELS[byExt[ext]], reason: 'ekstensi .' + ext };

    var c = String(code || '');
    var t = c.trim();
    function hit(lang, reason) { return { lang: lang, label: LANG_LABELS[lang], reason: reason }; }
    var shebang = (t.match(/^#!.*$/) || [''])[0];
    if (/python/.test(shebang)) return hit('py', 'isi kode (shebang Python)');
    if (/(bash|sh|zsh)/.test(shebang)) return hit('bash', 'isi kode (shebang shell)');
    if (/^<\?php/.test(t)) return hit('php', 'isi kode (tag PHP)');
    if (/^\s*(<!doctype\s+html|<html[\s>])/i.test(c) || (/<\/?(div|span|section|article|header|footer|main|body|head|p|a|script|style)\b/i.test(c) && /class=|id=|<\/\w+>/.test(c) && !/\b(const|function|console\.log)\b/.test(c))) return hit('html', 'isi kode (tag HTML)');
    if (/^\s*package\s+\w+/m.test(c) || /^\s*func\s+(main|\()/.test(c)) return hit('go', 'isi kode (sintaks Go)');
    if (/^\s*(SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE)\b/i.test(c)) return hit('sql', 'isi kode (pernyataan SQL)');
    if (/^\s*(from\s+[\w.]+\s+import|import\s+(os|sys|json|re|math|time|random|urllib|requests)|def\s+\w+\s*\(|elif\s|__name__\s*==)/m.test(c)) return hit('py', 'isi kode (sintaks Python)');
    if ((t.charAt(0) === '{' || t.charAt(0) === '[')) {
      try { JSON.parse(t); return hit('json', 'isi kode (JSON valid)'); } catch (e) { /* bukan JSON murni */ }
    }
    if (/^\s*(\.|#|@media|@import|:root|\*|[a-z][\w-]*)\s*[^{]*\{[^}]*\}/im.test(c) && /[{;]\s*[\w-]+\s*:\s*[^;\n]+;/.test(c) && !/\b(const|let|var|function|console\.log|import|export)\b/.test(c)) return hit('css', 'isi kode (sintaks CSS)');
    if (/^\s*(echo|cd|mkdir|ls|cp|mv|chmod|export\s+[A-Z_]+=|source\s+)/m.test(c) && /\$\{?\w+\}?/.test(c)) return hit('bash', 'isi kode (perintah shell)');
    if (/\b(interface|type\s+\w+\s*=)\b/.test(c) && /:\s*(string|number|boolean|any)\b/.test(c)) return hit('ts', 'isi kode (anotasi TypeScript)');
    if (/\b(import|export|const|let|var|function|console\.|await\s|=>)\b/.test(c)) return hit('js', 'isi kode (sintaks JavaScript)');
    return hit('text', 'tidak terdeteksi, pilih manual');
  }

  /* Kartu snippet bersama (beranda, halaman Snippet, terkait) */
  var CLIP_SVG = '<svg class="paperclip" viewBox="0 0 24 64" fill="none" stroke="#e05252" stroke-width="2.4" stroke-linecap="round"><path d="M8 58V14a6 6 0 0 1 12 0v36a4.5 4.5 0 0 1-9 0V20"/></svg>';
  var COPY_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  var ARROW_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  function snippetCard(s) {
    return '<article class="paper snip-card" data-id="' + esc(s.id) + '">' + CLIP_SVG +
      '<div class="snip-head"><h3 class="snip-title"><span class="mark">' + esc(s.filename || s.title) + '</span></h3>' +
      '<button class="copy-btn" data-copy="' + esc(s.id) + '" title="Salin kode">' + COPY_SVG + 'Salin</button></div>' +
      '<p class="snip-desc">' + esc(s.desc) + '</p>' +
      renderCode(s.code, 9) +
      '<div class="snip-foot">' +
      '<span class="lang-badge">' + langIcon(s.lang, s.langLabel) + '</span>' +
      '<span class="cat-chip">' + esc(s.category) + '</span>' +
      '<span class="meta-mini">' + formatDate(s.date) + '</span>' +
      ownerBadge() +
      '<a class="link-arrow" href="snippet.html?id=' + encodeURIComponent(s.id) + '">Buka kode ' + ARROW_SVG + '</a>' +
      (s.custom ? '<span class="src-badge src-custom">Baru · owner</span>' : '') +
      '</div></article>';
  }

  /* --- Aksi salin / unduh --- */
  function copyText(text, msg) {
    function done() { if (window.LZToast) LZToast(msg || 'Kode tersalin!'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
  function downloadFile(filename, content, type) {
    var blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  window.LZ = {
    esc: esc, highlightLine: highlightLine, renderCode: renderCode,
    getAll: getAll, getCustom: getCustom, getById: getById,
    saveSnippet: saveSnippet, deleteCustom: deleteCustom,
    slugify: slugify, makeId: makeId, entryForDataJs: entryForDataJs,
    formatDate: formatDate, langIcon: langIcon, ownerBadge: ownerBadge,
    detectLang: detectLang, LANG_LABELS: LANG_LABELS, snippetCard: snippetCard,
    copyText: copyText, downloadFile: downloadFile
  };
})();
