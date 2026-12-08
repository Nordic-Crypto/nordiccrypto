/* NordicCrypto — Esc closes the Withdraw window, Settings and the notification panel (they only closed with their × button). */
(function () {
  'use strict';
  if (window.__ncEsc) return; window.__ncEsc = 1;
  function shown(e) { if (!e) return false; var r = e.getBoundingClientRect(), c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 20 && r.height > 20; }
  function otherOverlay(except) {
    return [].some.call(document.querySelectorAll('.mask.on, .cs-ov, #changePassMask.on, #dv.on, #nw.on'), function (e) { return e !== except && shown(e); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    var w = document.getElementById('withdrawModal'), s = document.getElementById('settingsMask'), n = document.getElementById('notifPanel');
    var btn = null;
    if (shown(w)) btn = w.querySelector('.wd-form-close');
    else if (s && s.classList.contains('on') && shown(s) && !otherOverlay(s)) btn = document.getElementById('btnSettingsClose') || s.querySelector('.sv-x');
    else if (n && n.classList.contains('on')) btn = document.getElementById('notifClose');
    if (btn) { e.preventDefault(); btn.click(); }
  });
})();
