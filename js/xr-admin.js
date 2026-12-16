/* NordicCrypto xr-admin.js v1 — "Exchange reviews" for the owner (Withdrawals tab) + the reject-with-reason window that the agent desk uses too.
   While the switch is ON, a client's sell / convert is held. The owner or the assigned agent confirms the final amount (recalculated at the current rate),
   or rejects it and writes the reason: the client then sees it as a full-screen notice with a button to contact support. Worker actions: xrCfgGet / xrCfgSet / xrList / xrDecide. */
(function () {
  'use strict';
  if (window.__ncXr) return; window.__ncXr = 1;
  var BASE = window.WORKER_LOGIN_URL || window.WORKER_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function token() { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : localStorage.getItem('session_token'); }
  function post(a, b) {
    /* background reads use a URL object so a missing permission never opens the "Access required" dialog */
    return fetch((a === 'xrCfgGet' || a === 'xrList') ? new URL(BASE + '?action=' + a) : BASE + '?action=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: token() }, b || {})) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Connection error' }; });
  }
  function toast(m, bad) { try { if (typeof window.toast === 'function') return window.toast(m, bad); } catch (e) { } }
  function num(v, sym) { v = Number(v) || 0; return sym === 'USD' ? '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (+v.toFixed(8)).toString() + ' ' + sym; }
  function ago(ts) { var d = (Date.now() - ts) / 1000; if (d < 60) return 'just now'; if (d < 3600) return Math.floor(d / 60) + ' min ago'; if (d < 86400) return Math.floor(d / 3600) + ' h ago'; return Math.floor(d / 86400) + ' d ago'; }

  var css = document.createElement('style');
  css.textContent = [
    '.xr-p{margin:0 0 16px;padding:16px;border-radius:16px;border:1px solid rgba(148,163,184,.3)}',
    '.xr-top{display:flex;align-items:center;justify-content:space-between;gap:12px}.xr-top h3{margin:0;font-size:16px}.xr-top p{margin:3px 0 0;font-size:12px;opacity:.7}',
    '.xr-sw{flex:none;width:48px;height:28px;border-radius:99px;border:0;background:#64748b;position:relative;cursor:pointer;transition:background .2s}.xr-sw:after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}.xr-sw.on{background:#10b981}.xr-sw.on:after{transform:translateX(20px)}.xr-sw:disabled{opacity:.5;cursor:default}',
    '.xr-st{display:inline-block;margin-top:10px;padding:4px 11px;border-radius:99px;font-weight:700;font-size:12px;font-family:inherit}.xr-st.on{background:rgba(16,185,129,.16);color:#10b981}.xr-st.off{background:rgba(148,163,184,.18);color:#94a3b8}',
    '.xr-card{margin-top:12px;padding:14px;border-radius:14px;border:1px solid rgba(251,191,36,.45);background:rgba(251,191,36,.07)}',
    '.xr-h{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}.xr-h b{font-size:14.5px}.xr-h small{opacity:.65}',
    '.xr-r{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid rgba(148,163,184,.2);font-size:13.5px}.xr-r:first-of-type{border-top:0}.xr-r span{opacity:.7}.xr-up{color:#10b981}.xr-dn{color:#f59e0b}',
    '.xr-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}.xr-a input{flex:1;min-width:130px;min-height:40px;padding:0 12px;border-radius:10px;border:1px solid rgba(148,163,184,.45);background:transparent;color:inherit;font-weight:600;font-size:14px;font-family:inherit}',
    '.xr-b{min-height:40px;padding:0 16px;border-radius:11px;border:0;cursor:pointer;font-weight:700;font-size:13.5px;font-family:inherit}.xr-b.ok{background:linear-gradient(135deg,#10b981,#34d399);color:#04231a}.xr-b.no{background:rgba(248,113,113,.14);color:#f87171;border:1px solid rgba(248,113,113,.45)}.xr-b:disabled{opacity:.55;cursor:default}',
    '.xr-hint{font-size:11.5px;opacity:.65;margin-top:6px}.xr-empty{margin-top:12px;font-size:13px;opacity:.7}.xr-log{margin-top:12px;font-size:12px}.xr-log summary{cursor:pointer;opacity:.75}.xr-log div{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid rgba(148,163,184,.18)}',
    /* reject window */
    '#xrMask{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,6,12,.72);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}',
    '#xrMask .md{width:100%;max-width:880px;max-height:calc(100dvh - 32px);display:flex;flex-direction:column;border-radius:18px;background:#10141d;color:#e8edf5;border:1px solid #2a3446;box-shadow:0 30px 90px rgba(0,0,0,.6);overflow:hidden}',
    '#xrMask .mh{display:flex;justify-content:space-between;gap:12px;padding:15px 20px;border-bottom:1px solid #1f2633}#xrMask .mh h3{margin:0;font-size:16px}#xrMask .mh p{margin:3px 0 0;font-size:12.5px;color:#8793a8}',
    '#xrMask .mx{width:36px;height:36px;border-radius:10px;border:1px solid #2a3446;background:transparent;color:inherit;font-size:20px;cursor:pointer}',
    '#xrMask .mb{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;padding:18px 20px;overflow:auto}',
    '#xrMask label{display:block;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8793a8;margin:0 0 6px}',
    '#xrMask textarea{width:100%;box-sizing:border-box;min-height:150px;padding:12px;border-radius:12px;border:1px solid #2a3446;background:#0a0d14;color:#e8edf5;font-size:14px;line-height:1.5;font-family:inherit;resize:vertical}#xrMask textarea:focus{outline:0;border-color:#ff4d5e}',
    '#xrMask .qk{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}#xrMask .qk button{padding:7px 11px;border-radius:99px;border:1px solid #2a3446;background:#151a25;color:#e8edf5;font-weight:600;font-size:12px;line-height:1.25;font-family:inherit;cursor:pointer;text-align:left}#xrMask .qk button:hover{border-color:#ff4d5e}',
    '#xrMask .er{color:#ff6b7a;font-size:13px;min-height:18px;margin-top:6px}',
    '#xrMask .mf{display:flex;justify-content:flex-end;gap:10px;padding:14px 20px;border-top:1px solid #1f2633}#xrMask .mf button{min-height:44px;padding:0 20px;border-radius:12px;border:1px solid #2a3446;background:#151a25;color:#e8edf5;font-weight:700;font-size:14px;font-family:inherit;cursor:pointer}#xrMask .mf .go{border:0;color:#fff;background:linear-gradient(135deg,#b3122a,#ff4d5e)}#xrMask .mf button:disabled{opacity:.6}',
    '#xrMask .pv{border-radius:18px;overflow:hidden;border:1px solid rgba(255,77,94,.5);background:#1a0f14;box-shadow:0 0 40px rgba(255,77,94,.18)}#xrMask .pv .t{padding:14px 16px;background:repeating-linear-gradient(135deg,#b3122a 0 14px,#c5162f 14px 28px);color:#fff;font-weight:800;font-size:12px;font-family:inherit;letter-spacing:.14em}',
    '#xrMask .pv *{text-transform:none;letter-spacing:normal}#xrMask .pv .t{text-transform:uppercase;letter-spacing:.14em}#xrMask .pv .b{padding:16px}#xrMask .pv h4{margin:0 0 8px;font-size:19px}#xrMask .pv p{margin:0 0 10px;font-size:13.5px;line-height:1.5;color:#d8dee9;white-space:pre-wrap;word-break:break-word}',
    '#xrMask .pv .w{margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(255,176,32,.1);border:1px solid rgba(255,176,32,.35);font-size:13.5px}',
    '#xrMask .pv .k{display:flex;gap:8px;margin-top:12px}#xrMask .pv .k i{flex:1;height:42px;border-radius:11px;display:grid;place-items:center;font-weight:700;font-size:13px;font-family:inherit;font-style:normal}#xrMask .pv .k i:first-child{background:linear-gradient(135deg,#b3122a,#ff4d5e);color:#fff}#xrMask .pv .k i:last-child{border:1px solid #3a4558;color:#e8edf5}',
    'html[data-theme="light"] #xrMask .md{background:#fff;color:#0f172a;border-color:#cfd7e4}html[data-theme="light"] #xrMask .mh,html[data-theme="light"] #xrMask .mf{border-color:#e2e7ef}html[data-theme="light"] #xrMask textarea{background:#f6f8fb;color:#0f172a;border-color:#cfd7e4}html[data-theme="light"] #xrMask .qk button,html[data-theme="light"] #xrMask .mf button,html[data-theme="light"] #xrMask .mx{background:#f6f8fb;color:#0f172a;border-color:#cfd7e4}html[data-theme="light"] #xrMask .mf .go{color:#fff;background:linear-gradient(135deg,#b3122a,#ff4d5e)}',
    'html[data-theme="light"] #xrMask .pv{background:#fff4f5}html[data-theme="light"] #xrMask .pv h4,html[data-theme="light"] #xrMask .pv .w{color:#0f172a}html[data-theme="light"] #xrMask .pv p{color:#334155}html[data-theme="light"] #xrMask .pv .k i:last-child{color:#0f172a;border-color:#cfd7e4}',
    '@media(max-width:760px){#xrMask{padding:0;align-items:flex-end}#xrMask .md{max-height:94dvh;border-radius:18px 18px 0 0}#xrMask .mb{grid-template-columns:1fr}}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- reject window (also used by the agent desk) ---------- */
  var REASONS = [
    'The exchange rate was calculated incorrectly. We are fixing it.',
    'We need to confirm the amount with you before we can complete this exchange.',
    'The amount is below the minimum for this exchange.',
    'There is an issue on your account that must be solved first.'
  ];
  function reject(o) {
    var old = document.getElementById('xrMask'); if (old) old.remove();
    var m = document.createElement('div'); m.id = 'xrMask'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    var first = String(o.name || '').split(' ')[0] || 'there';
    m.innerHTML = '<div class="md"><div class="mh"><div><h3>Reject this exchange</h3><p>' + esc(o.name || '') + ' · ' + esc(o.desc || '') + ' · the crypto goes back to the client</p></div><button type="button" class="mx" data-x aria-label="Close">×</button></div>' +
      '<div class="mb"><div><label for="xrR">Reason the client will see</label><div class="qk">' + REASONS.map(function (t, i) { return '<button type="button" data-q="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<textarea id="xrR" maxlength="1200" placeholder="Explain in a few clear words what is wrong and what the client should do."></textarea><div class="er" id="xrE" role="alert"></div></div>' +
      '<div><label>What the client will see (full screen)</label><div class="pv"><div class="t">IMPORTANT NOTICE</div><div class="b"><h4>Your exchange was not completed</h4><p>Hi ' + esc(first) + ',\nyour request to exchange ' + esc(o.desc || '') + ' could not be completed.</p><div class="w">⚠️ Reason: <span id="xrP">…</span></div><p>Your crypto is back on your balance. If you have any questions, please contact support and we will help you solve it.</p><div class="k"><i>I have read this</i><i>Reply in chat</i></div></div></div></div></div>' +
      '<div class="mf"><button type="button" data-x>Cancel</button><button type="button" class="go" id="xrGo">Reject and send</button></div></div>';
    document.body.appendChild(m);
    var ta = m.querySelector('#xrR'), pv = m.querySelector('#xrP'), er = m.querySelector('#xrE'), go = m.querySelector('#xrGo');
    function paint() { pv.textContent = ta.value.trim() || '…'; er.textContent = ''; }
    function close() { document.removeEventListener('keydown', key, true); m.remove(); }
    function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    document.addEventListener('keydown', key, true);
    ta.addEventListener('input', paint); paint();
    m.addEventListener('mousedown', function (e) { if (e.target === m) close(); });
    m.addEventListener('click', function (e) {
      var q = e.target.closest('[data-q]'); if (q) { ta.value = REASONS[+q.getAttribute('data-q')]; paint(); ta.focus(); return; }
      if (e.target.closest('[data-x]')) close();
    });
    go.onclick = function () {
      var why = ta.value.trim(); if (why.length < 5) { er.textContent = 'Please write the reason first.'; ta.focus(); return; }
      go.disabled = true; er.textContent = '';
      Promise.resolve(o.onSend(why)).then(function (r) {
        if (r && r.ok) { close(); return; }
        go.disabled = false; er.textContent = (r && r.error) || 'Could not reject. Please try again.';
      });
    };
    setTimeout(function () { ta.focus(); }, 60);
  }
  window.ncXrReject = reject;

  /* ---------- owner panel in the Withdrawals tab ---------- */
  var on = false, owner = false, pend = [], recent = [], busy = false, loaded = false, timer = 0;
  function panelEl() { return document.getElementById('xrPanel'); }
  function row(x) {
    var diff = x.now ? x.now - x.est : 0, pct = x.est ? diff / x.est * 100 : 0;
    return '<div class="xr-card" data-id="' + esc(x.id) + '" data-e="' + esc(x.email) + '"><div class="xr-h"><b>' + esc(x.name) + '</b><small>' + esc(x.email) + ' · ' + esc(ago(x.ts)) + '</small></div>' +
      '<div class="xr-r"><span>Request</span><b>' + esc(num(x.amount, x.src)) + ' → ' + esc(x.tgt) + '</b></div>' +
      '<div class="xr-r"><span>Client saw (estimate)</span><b>' + esc(num(x.est, x.tgt)) + '</b></div>' +
      '<div class="xr-r"><span>Recalculated now</span><b class="xr-up">' + (x.now ? esc(num(x.now, x.tgt)) : 'prices updating') + '</b></div>' +
      (x.now ? '<div class="xr-r"><span>Difference</span><b class="' + (diff < 0 ? 'xr-dn' : 'xr-up') + '">' + (diff < 0 ? '−' : '+') + esc(num(Math.abs(diff), x.tgt)) + ' (' + pct.toFixed(2) + '%)</b></div>' : '') +
      '<div class="xr-a">' + (owner ? '<input type="text" inputmode="decimal" data-amt placeholder="Final amount (optional, ' + esc(x.tgt) + ')" aria-label="Final amount">' : '') +
      '<button type="button" class="xr-b ok" data-ap>Approve' + (x.now ? ' at ' + esc(num(x.now, x.tgt)) : '') + '</button><button type="button" class="xr-b no" data-rj>Reject…</button></div>' +
      '<div class="xr-hint">Tip: talk to the client in the chat first, then approve with the correct amount or reject with a reason.</div></div>';
  }
  function draw() {
    var d = panelEl(); if (!d) return;
    var h = '<div class="xr-top"><div><h3>🔁 Exchange reviews</h3><p>Hold clients’ sell and convert requests until you or an agent confirm the final amount.</p></div>' +
      '<button type="button" class="xr-sw' + (on ? ' on' : '') + '" id="xrSw" role="switch" aria-checked="' + on + '" aria-label="Hold sell and convert for review"' + (owner ? '' : ' disabled') + '></button></div>' +
      '<span class="xr-st ' + (on ? 'on' : 'off') + '">' + (on ? 'ON · new sell and convert requests wait for review' : 'OFF · exchanges complete instantly') + '</span>';
    if (!loaded) h += '<div class="xr-empty">Loading…</div>';
    else {
      h += pend.length ? pend.map(row).join('') : '<div class="xr-empty">No exchange is waiting for review.</div>';
      if (recent.length) h += '<details class="xr-log"><summary>Recent decisions (' + recent.length + ')</summary>' + recent.map(function (x) { return '<div><span>' + esc(x.email) + ' · ' + esc(num(x.amount, x.src)) + ' → ' + esc(x.tgt) + '</span><b>' + (x.status === 'approved' ? '✓ ' + esc(num(x.final, x.tgt)) : '✗ rejected') + '</b></div>'; }).join('') + '</details>';
    }
    d.innerHTML = h;
  }
  function load() {
    if (busy || !panelEl()) return; busy = true;
    Promise.all([post('xrCfgGet'), post('xrList')]).then(function (a) {
      busy = false;
      var pe = panelEl(); if (pe) pe.style.display = ((!a[0] || !a[0].ok) && (!a[1] || !a[1].ok)) ? 'none' : '';   // no permission: the panel simply stays hidden
      if (a[0] && a[0].ok) { on = !!a[0].on; owner = !!a[0].owner; }
      if (a[1] && a[1].ok) { pend = a[1].pending || []; recent = a[1].recent || []; loaded = true; }
      else if (a[0] && a[0].ok) loaded = true;
      var ae = document.activeElement; if (ae && panelEl() && panelEl().contains(ae) && ae.tagName === 'INPUT') return;   // do not wipe what is being typed
      draw();
    });
  }
  function onClick(e) {
    var sw = e.target.closest('#xrSw'); if (sw) {
      if (!owner) return; sw.disabled = true;
      post('xrCfgSet', { on: !on }).then(function (r) { if (r && r.ok) { on = r.on; toast(on ? 'Exchange review is ON' : 'Exchange review is OFF'); } else toast((r && r.error) || 'Failed', true); draw(); });
      return;
    }
    var c = e.target.closest('.xr-card'); if (!c) return;
    var id = c.getAttribute('data-id'), em = c.getAttribute('data-e'), x = pend.filter(function (p) { return p.id === id; })[0]; if (!x) return;
    if (e.target.closest('[data-ap]')) {
      var b = e.target.closest('[data-ap]'), a = c.querySelector('[data-amt]'), v = a ? a.value.trim().replace(',', '.') : '';
      b.disabled = true; var body = { email: em, id: id, approve: true }; if (v) body.receive = v;
      post('xrDecide', body).then(function (r) {
        if (r && r.ok) { toast('Exchange approved'); load(); } else { b.disabled = false; toast((r && r.error) || 'Failed', true); }
      });
      return;
    }
    if (e.target.closest('[data-rj]')) {
      reject({ name: x.name, desc: num(x.amount, x.src) + ' → ' + x.tgt, onSend: function (why) { return post('xrDecide', { email: em, id: id, approve: false, reason: why }).then(function (r) { if (r && r.ok) { toast('Rejected. The client sees your reason.'); load(); } return r; }); } });
    }
  }
  function mount() {
    if (document.getElementById('agd')) return;   // the agent desk has its own exchange block
    var l = document.getElementById('adminWithdrawalsList'); if (!l || panelEl()) return;
    var d = document.createElement('div'); d.id = 'xrPanel'; d.className = 'xr-p admin-client-card';
    var sec = l.closest('.admin-section'); if (sec) sec.insertBefore(d, sec.firstChild); else l.parentNode.insertBefore(d, l);
    d.addEventListener('click', onClick); draw(); load();
    clearInterval(timer); timer = setInterval(function () { if (!panelEl()) { clearInterval(timer); return; } if (!document.hidden && d.offsetParent !== null) load(); }, 15000);
  }
  function boot() { mount(); setTimeout(mount, 1500); new MutationObserver(function () { var d = panelEl(); if (!d) mount(); else { var sec = d.parentNode; if (sec && sec.firstChild !== d && sec.classList && sec.classList.contains('admin-section')) sec.insertBefore(d, sec.firstChild); } }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
