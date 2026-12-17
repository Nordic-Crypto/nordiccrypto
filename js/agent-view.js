/* agent-view.js v3 — "Client view" for agents: the client's REAL screens (dashboard, wallet, transactions, cards, settings…) in READ-ONLY mode.
   The agent sees exactly what the client sees, so they know what is where and what to tell the client to press. Nothing can be changed:
   • the client state is loaded by a read-only server action (agentViewState — writes nothing, only for clients assigned to this agent);
   • every other request to the server is blocked in the browser (allow-list), so buttons like Withdraw / Buy / Save simply do nothing and say "View only";
   • the agent's own login is untouched and restored on exit (also if the tab is closed).
   Plain script (not staff-only): it must be active again after a page reload while a view is open. It does nothing for ordinary clients. */
(function () {
  'use strict';
  if (window.NCAgView) return;
  var KEY = 'nc_agv', BAK = 'nc_agv_bak', VIEW = 'nc_admin_view';
  function ss(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function cur() { var v = ss(KEY); return v && v.email ? v : null; }
  function restoreLocal() {
    try { var b = JSON.parse(localStorage.getItem(BAK) || 'null'); if (b) { if (b.email) localStorage.setItem('user_email', b.email); localStorage.setItem('user_role', b.role || 'admin'); if (b.name) localStorage.setItem('user_name', b.name); localStorage.removeItem(BAK); } } catch (e) { }
  }
  /* the tab was closed during a view: sessionStorage is gone, but the login marks must go back to the agent's own */
  if (!cur()) { try { if (localStorage.getItem(BAK)) { sessionStorage.removeItem(VIEW); restoreLocal(); } } catch (e) { } }

  var RO = !!cur();
  if (RO) document.documentElement.classList.add('agv-ro');

  /* ---------- the guard: while a view is open only reading is possible ---------- */
  var ALLOW = /^(agentViewState|prices|getPrices|multiPrices|rates|getRates|exchangeRates|holidayConfig|newsFeed|ping)$/;
  var lastToast = 0, lastInput = 0;
  ['pointerdown','keydown','touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { lastInput = Date.now(); }, true); });
  function say() {
    var n = Date.now(); if (n - lastToast < 2500 || n - lastInput > 4000) return; lastToast = n;
    try { if (typeof window.toast === 'function') { window.toast('👁 View only — nothing was changed', false); return; } } catch (e) { }
    var t = document.createElement('div'); t.textContent = '👁 View only — nothing was changed';
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483000;background:#b45309;color:#fff;padding:11px 18px;border-radius:12px;font:700 13px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.4)';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  }
  var _f = window.fetch;
  window.fetch = function (u, o) {
    try {
      var c = cur();
      if (c) {
        var url = typeof u === 'string' ? u : (u && u.url) || '', m = /^https?:\/\/[^/]*workers\.dev[^?]*\?(?:[^#]*&)?action=([A-Za-z0-9_]+)/.exec(url);
        if (m) {
          var a = m[1];
          if (a === 'getUserState') {
            var tk = ''; try { tk = (JSON.parse((o && o.body) || '{}').token) || localStorage.getItem('session_token') || ''; } catch (e) { tk = localStorage.getItem('session_token') || ''; }
            return _f.call(this, url.replace(/action=getUserState/, 'action=agentViewState'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tk, email: c.email }), signal: o && o.signal });
          }
          if (!ALLOW.test(a)) {
            if (!/^(get|list|poll|check|status)/i.test(a)) say();
            return Promise.resolve(new Response(JSON.stringify({ ok: false, error: 'View only', viewOnly: true }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
          }
        }
      }
    } catch (e) { }
    return _f.apply(this, arguments);
  };
  try { var _sb = navigator.sendBeacon; if (_sb) navigator.sendBeacon = function () { if (cur()) return true; return _sb.apply(navigator, arguments); }; } catch (e) { }

  /* ---------- the bar ---------- */
  function css() {
    if (document.getElementById('agvCss')) return; var s = document.createElement('style'); s.id = 'agvCss';
    s.textContent = 'html.agv-ro body #adminBackBar,html.agv-ro body #adminBackBar.nc-vab{display:none!important;visibility:hidden!important;pointer-events:none!important}html.agv-ro body{padding-top:36px!important}' +
      '#agvBar{position:fixed;top:0;left:0;right:0;height:36px;z-index:100090;display:flex;align-items:center;gap:10px;padding:0 12px;background:linear-gradient(90deg,#92400e,#d97706);color:#fff;font:600 12.5px/1 -apple-system,"Segoe UI",system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35)}' +
      '#agvBar b.ro{flex:none;background:#fff;color:#92400e;border-radius:6px;padding:3px 7px;font-size:10.5px;letter-spacing:.8px}#agvBar .t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#agvBar .t em{font-style:normal;opacity:.8;font-weight:500;margin-left:6px}' +
      '#agvBar button{flex:none;border:0;border-radius:8px;padding:6px 12px;background:#fff;color:#92400e;font:800 12px system-ui;cursor:pointer;white-space:nowrap}' +
      '@media(max-width:640px){#agvBar .t em,#agvBar .h{display:none}}';
    document.head.appendChild(s);
  }
  function hideOld() { var o = document.getElementById('adminBackBar'); if (o) o.style.setProperty('display', 'none', 'important'); }
  function bar() {
    hideOld(); var c = cur(); if (!c || document.getElementById('agvBar') || !document.body) return;
    css(); var b = document.createElement('div'); b.id = 'agvBar';
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
    b.innerHTML = '<b class="ro">VIEW ONLY</b><span class="t">👁 ' + esc(c.name || c.email) + '<em>' + esc(c.email) + '</em></span><span class="h" style="opacity:.85;flex:none">Nothing here is saved or sent</span><button type="button" id="agvX">← Exit view</button>';
    b.querySelector('#agvX').onclick = close; document.body.appendChild(b);
  }
  if (RO) { if (document.body) bar(); else document.addEventListener('DOMContentLoaded', bar); setInterval(function () { hideOld(); if (cur() && !document.getElementById('agvBar')) bar(); }, 600); }

  function open(email, name) {
    try {
      email = String(email || '').toLowerCase(); if (!email) return;
      var orig = { email: localStorage.getItem('user_email') || '', role: localStorage.getItem('user_role') || 'admin', name: localStorage.getItem('user_name') || '' };
      localStorage.setItem(BAK, JSON.stringify(orig));
      sessionStorage.setItem(KEY, JSON.stringify({ email: email, name: name || '' }));
      sessionStorage.setItem(VIEW, JSON.stringify({ viewing: email, origEmail: orig.email, origRole: orig.role, t: Date.now() }));
      localStorage.setItem('user_email', email); localStorage.setItem('user_role', 'user'); if (name) localStorage.setItem('user_name', name);
      location.reload();
    } catch (e) { try { sessionStorage.removeItem(KEY); restoreLocal(); } catch (e2) { } console.warn('[agent-view]', e); }
  }
  function close() {
    try { sessionStorage.removeItem(KEY); sessionStorage.removeItem(VIEW); restoreLocal(); } catch (e) { }
    location.reload();
  }
  window.NCAgView = { open: open, close: close, readOnly: function () { return !!cur(); } };
})();
