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
  function langIcon(lang, label) {
    var short = { js: 'JS', py: 'PY', html: 'HTML', css: 'CSS', bash: 'SH', json: '{}' }[lang] || 'CODE';
    return '<span class="lb-ic ' + esc(lang) + '">' + short + '</span>' + esc(label || lang);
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
    formatDate: formatDate, langIcon: langIcon,
    copyText: copyText, downloadFile: downloadFile
  };
})();
