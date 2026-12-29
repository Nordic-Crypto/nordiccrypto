/* NordicCrypto: e-mail code confirmation for client password change (takes over the Change button safely) */
(function () {
  'use strict';
  var busy = false;
  function $(id) { return document.getElementById(id); }
  function url() { try { return WORKER_LOGIN_URL; } catch (e) { return 'https://nordic-deposit-checker.otis-790.workers.dev'; } }
  function tok() { try { return getSessionToken(); } catch (e) { return localStorage.getItem('session_token'); } }
  function ensureRow() {
    var row = $('cpCodeRow');
    if (row) return row;
    var anchor = $('cpConfirm'); if (!anchor) return null;
    anchor = (anchor.closest && anchor.closest('.fg')) || anchor;
    row = document.createElement('div'); row.className = 'fg'; row.id = 'cpCodeRow';
    row.innerHTML = '<label>Code from your e-mail</label><input type="text" class="fc" id="cpCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code" style="letter-spacing:.35em;font-weight:800;text-align:center">' +
      '<div style="margin-top:6px;font-size:12px;opacity:.75">We sent a 6-digit code to your e-mail. It is valid for 10 minutes. <a href="#" id="cpResend" style="text-decoration:underline">Send a new code</a></div>';
    anchor.parentNode.insertBefore(row, anchor.nextSibling);
    var rs = $('cpResend'); if (rs) rs.onclick = function (e) { e.preventDefault(); var c = $('cpCode'); if (c) c.value = ''; submit(true); };
    var c = $('cpCode'); if (c) c.addEventListener('input', function () { c.value = c.value.replace(/\D/g, '').slice(0, 6); });
    return row;
  }
  function dropRow() { var r = $('cpCodeRow'); if (r && r.parentNode) r.parentNode.removeChild(r); var b = $('cpSave'); if (b) b.textContent = 'Change'; }
  function show(el, msg) { if (!el) return; el.textContent = msg; el.style.display = 'block'; }
  async function submit(resend) {
    if (busy) return; busy = true;
    var btn = $('cpSave'), errEl = $('cpError'), okEl = $('cpSuccess');
    var oldP = $('cpOld').value, newP = $('cpNew').value, confP = $('cpConfirm').value;
    var codeEl = $('cpCode'), code = (!resend && codeEl) ? codeEl.value.replace(/\D/g, '') : '';
    errEl.style.display = 'none'; okEl.style.display = 'none';
    try {
      if (!oldP || !newP) { show(errEl, 'Please fill all fields'); return; }
      if (newP.length < 6) { show(errEl, 'Password must be at least 6 characters'); return; }
      if (newP !== confP) { show(errEl, 'Passwords do not match'); return; }
      if (codeEl && !resend && code.length !== 6) { show(errEl, 'Enter the 6-digit code from your e-mail'); return; }
      btn.disabled = true; btn.textContent = '...';
      var res = await fetch(url() + '?action=changePassword', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tok(), oldPassword: oldP, newPassword: newP, code: code || undefined }) });
      var d = await res.json();
      if (d.ok) {
        dropRow(); show(okEl, '✓ Password changed successfully');
        try { playChime(); } catch (e) {}
        setTimeout(function () { var m = $('changePassMask'); if (m) m.classList.remove('on'); try { clearSessionToken(); } catch (e) {} location.href = '/'; }, 1800);
      } else if (d.needCode) {
        ensureRow(); if (code) show(errEl, d.error || 'Wrong code, try again'); else show(okEl, d.error || 'We emailed you a 6-digit code.');
        var c = $('cpCode'); if (c) { c.value = ''; c.focus(); }
      } else {
        show(errEl, d.error || 'Failed to change password');
      }
    } catch (e) { show(errEl, 'Connection error'); }
    finally { busy = false; if (btn) { btn.disabled = false; btn.textContent = $('cpCodeRow') ? 'Confirm' : 'Change'; } }
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#cpSave') : null;
    if (!t) return;
    e.stopImmediatePropagation(); e.preventDefault(); submit(false);
  }, true);
  document.addEventListener('input', function (e) {
    if (e.target && (e.target.id === 'cpNew' || e.target.id === 'cpOld' || e.target.id === 'cpConfirm') && $('cpCodeRow')) dropRow();
  });
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'cpCancel') dropRow(); });
})();
