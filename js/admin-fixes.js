/* admin-fixes.js v1 — small fixes for the admin panel:
   · a fresh sign-in always opens the Dashboard (the last tab is remembered only while the same browser tab stays open, e.g. after F5)
   · "Log out" asks with a styled box, forgets the last tab and goes straight back to the home page
   · the "Snow on" chip no longer covers the bottom of the menu */
(function () {
  'use strict';
  if (window.__ncAdminFix) return; window.__ncAdminFix = 1;
  try { if (!sessionStorage.getItem('nc_adm_sess')) { localStorage.removeItem('adminTab'); sessionStorage.setItem('nc_adm_sess', '1'); } } catch (e) { }

  var st = document.createElement('style');
  st.textContent =
    'html:has(#adminPanel.on) #holChip{left:auto!important;right:16px!important;bottom:16px!important}' +
    '#adminPanel .admin-sidebar{padding-bottom:70px}' +
    '.ncf-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,9,10,.65);backdrop-filter:blur(6px);font-family:Inter,system-ui,sans-serif;animation:ncfF .2s ease both}' +
    '.ncf-b{width:100%;max-width:380px;padding:24px;border-radius:22px;background:#10181b;border:1px solid rgba(255,255,255,.12);color:#e8f0f4;box-shadow:0 30px 80px -30px #000;animation:ncfP .28s cubic-bezier(.2,1.1,.3,1) both;text-align:center}' +
    '.ncf-b .i{width:52px;height:52px;margin:0 auto 12px;border-radius:16px;display:grid;place-items:center;background:rgba(98,232,194,.12);color:#8ff0d6}.ncf-b .i svg{width:26px;height:26px}' +
    '.ncf-b h3{margin:0 0 6px;font-size:18px}.ncf-b p{margin:0 0 18px;font-size:13.5px;color:#93a4ad;line-height:1.45}.ncf-r{display:flex;gap:9px}.ncf-r button{flex:1;appearance:none;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:14px;padding:13px;border-radius:14px}.ncf-r .c{background:rgba(255,255,255,.08);color:#d6e3e8}.ncf-r .o{background:linear-gradient(135deg,#a6fbe2,#45cfa8);color:#03251b}' +
    'html[data-theme="light"] .ncf-b{background:#fff;color:#14202c;border-color:rgba(15,40,60,.14)}html[data-theme="light"] .ncf-b p{color:#5d6f82}html[data-theme="light"] .ncf-r .c{background:#eef3f6;color:#2d4152}' +
    '@keyframes ncfF{from{opacity:0}to{opacity:1}}@keyframes ncfP{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}';
  document.head.appendChild(st);

  var open = false;
  function ask(ok) {
    if (open) return; open = true;
    var ov = document.createElement('div'); ov.className = 'ncf-ov'; ov.setAttribute('role', 'dialog');
    ov.innerHTML = '<div class="ncf-b"><div class="i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></div><h3>Log out?</h3><p>You will be signed out of the admin panel and taken back to the home page.</p><div class="ncf-r"><button type="button" class="c">Stay</button><button type="button" class="o">Log out</button></div></div>';
    document.body.appendChild(ov);
    function close() { open = false; ov.remove(); document.removeEventListener('keydown', kd, true); }
    function kd(e) { if (e.key === 'Escape') close(); if (e.key === 'Enter') { close(); ok(); } }
    document.addEventListener('keydown', kd, true);
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.c')) return close(); if (e.target.closest('.o')) { close(); ok(); } });
    setTimeout(function () { var o = ov.querySelector('.o'); if (o) o.focus(); }, 30);
  }
  function out() {
    try { localStorage.removeItem('adminTab'); localStorage.removeItem('nc_agent'); } catch (e) { }
    try { sessionStorage.removeItem('nc_adm_sess'); } catch (e) { }
    var p; try { p = typeof window.doLogout === 'function' ? window.doLogout() : null; } catch (e) { }
    setTimeout(function () { location.replace('/'); }, 900);
    return p;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#adminLogoutBtn'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); ask(out);
  }, true);
})();
