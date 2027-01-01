/* LangzzxCode — tema, navbar, sesi owner, toast */
(function () {
  var OWNER_USER = 'langzzx-code';
  var OWNER_PASS_SHA256 = 'b5a944ae8b7f12d6cfce048bf906d3b20dbe7e27bff7f4c11dfa6e91d1afa5b6';
  var KEY_SESSION = 'lz_owner_session';

  function isOwner() {
    try { return JSON.parse(sessionStorage.getItem(KEY_SESSION) || 'null')?.user === OWNER_USER; }
    catch (e) { return false; }
  }
  async function sha256(text) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  async function checkLogin(username, password) {
    if (String(username).trim().toLowerCase() !== OWNER_USER) return false;
    try {
      if (window.crypto && crypto.subtle) return (await sha256(password)) === OWNER_PASS_SHA256;
    } catch (e) { /* konteks tidak aman / crypto tidak tersedia: gagal dengan aman */ }
    return false;
  }
  function setSession(user) { sessionStorage.setItem(KEY_SESSION, JSON.stringify({ user: user, at: Date.now() })); }
  function clearSession() { sessionStorage.removeItem(KEY_SESSION); }
  function requireOwner() {
    if (!isOwner()) { location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search); return false; }
    return true;
  }

  /* --- Toast --- */
  var toastEl;
  window.LZToast = function (msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  };

  /* --- Tema terang/gelap --- */
  var savedTheme = null;
  try { savedTheme = localStorage.getItem('lz_theme'); } catch (e) {}
  if (savedTheme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-theme-toggle]');
    if (t) {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (dark) { document.documentElement.removeAttribute('data-theme'); localStorage.setItem('lz_theme', 'light'); }
      else { document.documentElement.setAttribute('data-theme', 'dark'); localStorage.setItem('lz_theme', 'dark'); }
    }
    var logout = e.target.closest('[data-logout]');
    if (logout) {
      clearSession(); renderAuthAreas();
      LZToast('Sampai jumpa, Owner!');
      if (/publish|kelola/.test(location.pathname)) location.href = 'index.html';
    }
  });

  /* --- Area auth di navbar (desktop + panel mobile) --- */
  var icoPlus = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  var icoOut = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>';
  function authHtml() {
    if (!isOwner()) {
      return '<a class="btn btn-primary btn-sm" href="login.html">' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' +
        'Masuk Owner</a>';
    }
    return '<a class="btn btn-primary btn-sm" href="publish.html">' + icoPlus + 'Publish</a>' +
      '<a class="btn btn-ghost btn-sm" href="kelola.html">Kelola</a>' +
      '<span class="owner-chip"><span class="avatar">LZ</span><span class="oc-name">Owner</span></span>' +
      '<button class="icon-btn" data-logout title="Keluar" aria-label="Keluar">' + icoOut + '</button>';
  }
  function renderAuthAreas() {
    document.querySelectorAll('.auth-area').forEach(function (el) { el.innerHTML = authHtml(); });
  }

  /* --- Menu mobile (panel di kanan atas) --- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-menu-btn]');
    var panel = document.getElementById('mobilePanel');
    if (btn && panel) { panel.classList.toggle('open'); return; }
    if (panel && panel.classList.contains('open') && !e.target.closest('.mobile-panel')) panel.classList.remove('open');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var p = document.getElementById('mobilePanel'); if (p) p.classList.remove('open'); }
  });

  /* --- Penanda halaman aktif di navbar --- */
  function markActive() {
    var page = location.pathname.split('/').pop() || 'index.html';
    var key = 'beranda';
    if (page === 'tentang.html') key = 'tentang';
    else if (page === 'snippet.html' || page === 'snippets.html') key = 'snippets';
    else if (page === 'publish.html') key = 'publish';
    else if (page === 'kelola.html') key = 'kelola';
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === key);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderAuthAreas(); markActive();
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  });

  window.LZAuth = {
    isOwner: isOwner, checkLogin: checkLogin,
    setSession: setSession, clearSession: clearSession,
    requireOwner: requireOwner, renderAuthAreas: renderAuthAreas,
    OWNER_USER: OWNER_USER
  };
})();
