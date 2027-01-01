/* LangzzxCode — login owner */
(function () {
  if (LZAuth.isOwner()) { location.href = 'kelola.html'; return; }
  var form = document.getElementById('loginForm');
  var err = document.getElementById('loginError');
  var userEl = document.getElementById('username');
  var passEl = document.getElementById('password');
  var btn = document.getElementById('loginBtn');

  var eye = document.getElementById('togglePass');
  if (eye) eye.addEventListener('click', function () {
    var show = passEl.type === 'password';
    passEl.type = show ? 'text' : 'password';
    eye.setAttribute('aria-label', show ? 'Sembunyikan sandi' : 'Tampilkan sandi');
    eye.focus();
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    err.classList.remove('show');
    btn.setAttribute('disabled', '');
    btn.textContent = 'Memeriksa…';
    var ok = await LZAuth.checkLogin(userEl.value, passEl.value);
    btn.removeAttribute('disabled');
    btn.innerHTML = 'Masuk sebagai Owner';
    if (!ok) {
      err.textContent = 'Username atau sandi salah. Coba lagi ya.';
      err.classList.add('show');
      passEl.value = ''; passEl.focus();
      return;
    }
    LZAuth.setSession('langzzx-code');
    LZAuth.renderAuthAreas();
    LZToast('Selamat datang, Owner!');
    var next = new URLSearchParams(location.search).get('next') || 'publish.html';
    if (!/^[a-z0-9-]+\.html(\?.*)?$/i.test(next)) next = 'publish.html';
    setTimeout(function () { location.href = next; }, 500);
  });
})();
