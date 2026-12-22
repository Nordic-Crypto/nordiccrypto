/* NordicCrypto — viewas-check.js v1
   "Viewing client" mode for the admin: a thin purple bar + a live "What the client sees" check.
   Everything here is additive. If anything fails, the bar simply stays as it was (thin) and the check is hidden.
   Needs: worker actions getUserState, getChat, noticeList (all existing). Never changes client data. */
(function () {
  'use strict';
  if (window.__vaCheck) return; window.__vaCheck = 1;
  var $ = function (id) { return document.getElementById(id); };
  var BASE = window.WORKER_LOGIN_URL || window.WORKER_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  function token() { try { return localStorage.getItem('session_token') || ''; } catch (e) { return ''; } }
  function post(a, b) { return fetch(BASE + '?action=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: token() }, b || {})) }).then(function (r) { return r.json(); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ago(t) { if (!t) return 'never'; var s = Math.max(0, (Date.now() - t) / 1000); if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return Math.floor(s / 86400) + ' d ago'; }
  function clock(t) { return t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''; }
  function money(n) { return '$' + (Number(n) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  var D = null, open = false, em = '', timer = 0, busy = false, failed = 0;

  function css() {
    if ($('vaCss')) return; var s = document.createElement('style'); s.id = 'vaCss';
    s.textContent =
      'body.nc-va{padding-top:34px}' +
      '#adminBackBar.nc-vab:not([style*="display: none"]):not([style*="display:none"]){display:flex!important}#adminBackBar.nc-vab{height:34px!important;padding:0 12px!important;gap:10px;align-items:center!important;justify-content:flex-start!important;font-size:12.5px!important;box-shadow:0 4px 18px rgba(124,58,237,.35)}' +
      '#adminBackBar.nc-vab>span:first-child{flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34vw;font-weight:700}' +
      '#adminBackBar.nc-vab>span:first-child .vm{opacity:.78;font-weight:500;margin-left:6px}' +
      '#adminBackBar.nc-vab>button{padding:4px 12px!important;border-radius:8px!important;font-size:12px!important;white-space:nowrap}' +
      '#vaChips{flex:1;min-width:0;display:flex;gap:7px;align-items:center;overflow:hidden}' +
      '#vaChips i{font-style:normal;display:inline-flex;align-items:center;gap:5px;padding:2px 10px;border-radius:99px;background:rgba(255,255,255,.16);font-size:11.5px;font-weight:700;white-space:nowrap}' +
      '#vaChips i.g{background:rgba(16,185,129,.30)}#vaChips i.w{background:rgba(245,158,11,.38)}#vaChips i.r{background:rgba(239,68,68,.4)}' +
      '#vaBtn{flex:none;padding:4px 11px;border-radius:8px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.16);color:#fff;font:800 12px system-ui;cursor:pointer;white-space:nowrap}#vaBtn:hover{background:rgba(255,255,255,.26)}' +
      '#vaPn{position:fixed;top:40px;right:12px;width:min(400px,calc(100vw - 24px));max-height:calc(100vh - 56px);overflow:auto;z-index:1000000;border-radius:16px;background:#0f1522;color:#f8fafc;border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 60px rgba(0,0,0,.6);padding:16px;font:13px -apple-system,Segoe UI,Roboto,sans-serif;display:none}#vaPn.on{display:block}' +
      '#vaPn h3{font-size:15px;margin:0 0 2px;font-weight:700}#vaPn .s{color:#94a3b8;font-size:12px;margin-bottom:10px;display:flex;justify-content:space-between;gap:8px;align-items:center}' +
      '#vaPn .it{display:flex;gap:11px;align-items:flex-start;padding:10px 0;border-top:1px solid rgba(255,255,255,.07)}#vaPn .ic{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-size:13px;flex:none;background:rgba(255,255,255,.07)}' +
      '#vaPn .it>div:nth-child(2){min-width:0;flex:1}#vaPn .it b{display:block;font-size:13px;margin-bottom:1px}#vaPn .it small{color:#94a3b8;font-size:11.5px;line-height:1.35;word-break:break-word}' +
      '#vaPn .tg{flex:none;font-size:10px;font-weight:800;padding:3px 9px;border-radius:99px;white-space:nowrap;letter-spacing:.3px}#vaPn .ok{background:rgba(16,185,129,.16);color:#34d399}#vaPn .wa{background:rgba(245,158,11,.16);color:#fbbf24}#vaPn .in{background:rgba(0,229,255,.14);color:#22d3ee}#vaPn .no{background:rgba(239,68,68,.16);color:#f87171}' +
      '#vaPn button.pv,#vaPn button.rf{text-transform:none;letter-spacing:0;margin-top:6px;padding:5px 11px;border-radius:8px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#e2e8f0;font:700 11.5px system-ui;cursor:pointer}#vaPn button.rf{margin:0;padding:3px 9px}#vaPn button:hover{border-color:#a855f7}' +
      '#vaPn .em{color:#94a3b8;text-align:center;padding:14px 0}' +
      '@media(max-width:760px){#adminBackBar.nc-vab{gap:6px;padding:0 8px!important}#adminBackBar.nc-vab>span:first-child{max-width:34vw}#adminBackBar.nc-vab>span:first-child .vm{display:none}#vaChips{display:flex;flex:1}#vaChips i:nth-child(n+2){display:none}#vaBtn{font-size:11px;padding:4px 8px}#adminBackBar.nc-vab>button:last-child{padding:4px 8px!important;font-size:11px!important}}';
    document.head.appendChild(s);
  }

  function decorate() {
    var bar = $('adminBackBar'), viewing = window.adminViewingEmail;
    if (!bar || !viewing || bar.style.display === 'none') { cleanup(); return false; }
    css(); document.body.classList.add('nc-va'); bar.classList.add('nc-vab');
    var sp = bar.querySelector('span'); var name = '';
    try { name = localStorage.getItem('user_name') || ''; } catch (e) { }
    if (sp && !sp.querySelector('.vn')) sp.innerHTML = '👁 <b class="vn">' + esc(name || viewing) + '</b><span class="vm">' + esc(viewing) + '</span>';
    else if (sp && name && sp.querySelector('.vn') && sp.querySelector('.vn').textContent !== name) sp.querySelector('.vn').textContent = name;
    if (!$('vaChips')) { var c = document.createElement('div'); c.id = 'vaChips'; var back = bar.querySelector('button'); bar.insertBefore(c, back); var b = document.createElement('button'); b.id = 'vaBtn'; b.type = 'button'; b.textContent = 'What the client sees ▾'; b.onclick = function (e) { e.stopPropagation(); toggle(); }; bar.insertBefore(b, back); }
    if (!$('vaPn')) { var p = document.createElement('div'); p.id = 'vaPn'; p.addEventListener('click', pclick); document.body.appendChild(p); document.addEventListener('click', function (e) { if (open && !e.target.closest('#vaPn,#vaBtn')) toggle(false); }); }
    return true;
  }
  function cleanup() { document.body.classList.remove('nc-va'); var ab = $('adminBackBar'); if (ab) ab.classList.remove('nc-vab'); var p = $('vaPn'); if (p) p.classList.remove('on'); open = false; D = null; em = ''; }

  function load() {
    var viewing = window.adminViewingEmail; if (!viewing || busy) return; busy = true;
    var e0 = viewing;
    Promise.all([
      post('getUserState', { email: e0 }).catch(function () { return null; }),
      post('noticeList', { userEmail: e0 }).catch(function () { return null; }),
      post('getChat', { email: e0 }).catch(function () { return null; })
    ]).then(function (r) {
      busy = false; if (e0 !== window.adminViewingEmail) return;
      var S = r[0] && typeof r[0] === 'object' && !r[0].error ? r[0] : null;
      if (!S) { failed++; if (failed > 2) D = { err: 1 }; paint(); return; }
      failed = 0;
      D = { S: S, notices: (r[1] && r[1].ok && r[1].notices) || [], now: (r[1] && r[1].now) || Date.now(), chat: (r[2] && r[2].ok && r[2].chat) || [], at: Date.now() };
      paint();
    }).catch(function () { busy = false; });
  }

  function model() {
    var S = D.S, now = D.now || Date.now(), seen = Number((S.user && S.user.lastSeenAt) || 0);
    var online = seen && now - seen < 180000;
    var ns = (D.notices || []).filter(function (n) { return n && !n.cancelledAt && !n.ackAt; }).sort(function (a, b) { return (b.showAt || 0) - (a.showAt || 0); });
    var due = ns.filter(function (n) { return (n.showAt || 0) <= now; }), sched = ns.filter(function (n) { return (n.showAt || 0) > now; });
    var agentMsgs = (D.chat || []).filter(function (m) { return m && m.from === 'admin' && !m.auto; });
    var lastA = agentMsgs[agentMsgs.length - 1];
    var unread = agentMsgs.filter(function (m) { return !m.read; }).length;
    var reqs = [];
    (S.withdrawals || []).forEach(function (w) { if (w && (w.status === 'pending' || w.status === 'hold')) reqs.push({ k: 'Withdrawal', v: (w.asset ? (w.assetAmount || '') + ' ' + w.asset : money(w.amount)), hold: w.status === 'hold' }); });
    (S.pendingDeposits || []).forEach(function (d) { if (d && d.status === 'pending') reqs.push({ k: 'Deposit', v: (d.cryptoAmt || '') + ' ' + (d.symbol || '') }); });
    (S.depositRequests || []).forEach(function (d) { if (d && d.status !== 'approved' && d.status !== 'rejected') reqs.push({ k: 'Deposit', v: money(d.amount) }); });
    (S.xrReq || []).forEach(function (x) { if (x && x.status === 'pending') reqs.push({ k: 'Exchange', v: x.amount + ' ' + x.src + ' → ' + x.tgt }); });
    var unreadN = (S.notifications || []).filter(function (n) { return n && n.read === false; }).length;
    var ls = window.st || null, mism = [];
    if (ls) ['usd', 'btc', 'eth'].forEach(function (f) { if (ls[f] != null && Math.abs((Number(ls[f]) || 0) - (Number(S[f]) || 0)) > 1e-8) mism.push(f.toUpperCase()); });
    return { seen: seen, online: online, due: due, sched: sched, lastA: lastA, unread: unread, reqs: reqs, unreadN: unreadN, mism: mism, hasLocal: !!ls };
  }

  function paint() {
    var ch = $('vaChips'); if (!ch || !D) return;
    if (D.err) { ch.innerHTML = '<i class="w">Check unavailable</i>'; return; }
    var m = model(), h = '';
    h += m.online ? '<i class="g">● Online</i>' : '<i>' + (m.seen ? 'Seen ' + ago(m.seen) : 'Never seen') + '</i>';
    if (m.due.length) h += '<i class="w">🔔 ' + m.due.length + ' notice' + (m.due.length > 1 ? 's' : '') + '</i>';
    if (m.unread) h += '<i class="w">💬 ' + m.unread + ' unread</i>';
    if (m.reqs.length) h += '<i>⏳ ' + m.reqs.length + ' request' + (m.reqs.length > 1 ? 's' : '') + '</i>';
    if (m.mism.length) h += '<i class="r">⚠ balance differs</i>';
    ch.innerHTML = h;
    var p = $('vaPn'); if (p && open) panel(m);
  }

  function noticeState(n, now) {
    if ((n.showAt || 0) > now) return ['SCHEDULED ' + clock(n.showAt), 'in', 'Will appear at ' + clock(n.showAt)];
    if (!n.seenAt) return ['NOT OPENED YET', 'wa', 'Delivered. It pops up when the client is in the app'];
    return ['OPENED · NOT CONFIRMED', 'wa', 'Opened ' + ago(n.seenAt) + ', not yet marked as read'];
  }
  function panel(m) {
    var p = $('vaPn'), S = D.S, name = (S.user && S.user.name) || em, now = D.now || Date.now(), h = '';
    h += '<h3>What ' + esc(String(name).split(' ')[0]) + ' sees right now</h3><div class="s"><span>Live check · updated ' + clock(D.at) + '</span><button type="button" class="rf" data-a="rf">⟳ Refresh</button></div>';
    var all = m.due.concat(m.sched);
    if (!all.length) h += '<div class="it"><div class="ic">🔔</div><div><b>No red notice on screen</b><small>Nothing waiting for the client to read</small></div><span class="tg ok">CLEAR</span></div>';
    all.slice(0, 3).forEach(function (n) { var st = noticeState(n, now); h += '<div class="it"><div class="ic">🔴</div><div><b>Notice: ' + esc(String(n.title || '').slice(0, 60)) + '</b><small>' + esc(st[2]) + ' · sent ' + clock(n.createdAt) + '</small><br><button type="button" class="pv" data-a="pv" data-id="' + esc(n.id) + '">👁 Preview exactly as the client</button></div><span class="tg ' + st[1] + '">' + esc(st[0]) + '</span></div>'; });
    if (m.lastA) h += '<div class="it"><div class="ic">💬</div><div><b>Chat · last agent message</b><small>“' + esc(String(m.lastA.text || '').slice(0, 70)) + '” · ' + clock(m.lastA.ts) + '</small></div><span class="tg ' + (m.lastA.read ? 'ok' : 'wa') + '">' + (m.lastA.read ? 'READ' : 'DELIVERED') + '</span></div>';
    else h += '<div class="it"><div class="ic">💬</div><div><b>Chat</b><small>No messages from support yet</small></div><span class="tg in">EMPTY</span></div>';
    if (m.reqs.length) m.reqs.slice(0, 4).forEach(function (r) { h += '<div class="it"><div class="ic">' + (r.k === 'Withdrawal' ? '💸' : r.k === 'Exchange' ? '🔁' : '⬇️') + '</div><div><b>' + r.k + ' ' + esc(r.v) + '</b><small>The client sees “' + (r.hold ? 'On hold' : r.k === 'Exchange' ? 'Under review' : 'Under review') + '”</small></div><span class="tg in">VISIBLE</span></div>'; });
    else h += '<div class="it"><div class="ic">⏳</div><div><b>Requests</b><small>Nothing waiting</small></div><span class="tg ok">CLEAR</span></div>';
    h += '<div class="it"><div class="ic">💰</div><div><b>Balance</b><small>' + money(S.usd) + ' cash · ' + (Number(S.btc) || 0) + ' BTC · ' + (Number(S.eth) || 0) + ' ETH</small></div>' + (m.hasLocal ? (m.mism.length ? '<span class="tg no">DIFFERS: ' + m.mism.join(',') + '</span>' : '<span class="tg ok">MATCHES</span>') : '<span class="tg in">SERVER</span>') + '</div>';
    var v = S.verification && S.verification.status;
    h += '<div class="it"><div class="ic">🪪</div><div><b>Account</b><small>' + esc(v === 'approved' ? 'Verified' : v ? 'Verification ' + v : 'Not verified') + ' · ' + esc(S.currency || 'USD') + (m.unreadN ? ' · ' + m.unreadN + ' unread alerts' : '') + (m.online ? ' · online now' : m.seen ? ' · last seen ' + ago(m.seen) : '') + '</small></div><span class="tg ' + (v === 'approved' ? 'ok' : 'wa') + '">' + (v === 'approved' ? 'OK' : 'CHECK') + '</span></div>';
    p.innerHTML = h;
  }
  function toggle(f) {
    var p = $('vaPn'); if (!p) return; open = f === undefined ? !open : !!f; p.classList.toggle('on', open);
    if (open) { if (D && !D.err) panel(model()); else p.innerHTML = '<div class="em">Loading…</div>'; load(); }
  }
  function pclick(e) {
    var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'rf') { load(); return; }
    if (a === 'pv') {
      var n = (D && D.notices || []).filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
      if (n && typeof window.ncNoticePreview === 'function') { var fn = String((D.S.user && D.S.user.name) || '').trim().split(/\s+/)[0] || ''; var c = Object.assign({}, n, { title: String(n.title || '').replace(/\{name\}/gi, fn), body: String(n.body || '').replace(/\{name\}/gi, fn) }); toggle(false); window.ncNoticePreview(c); } else if (window.toast) window.toast('Preview is not available on this page');
    }
  }

  function tick() {
    try {
      var on = decorate();
      if (on) { var cur = String(window.adminViewingEmail || '').toLowerCase(); if (cur !== em) { em = cur; D = null; failed = 0; var ch = $('vaChips'); if (ch) ch.innerHTML = ''; load(); } }
    } catch (e) { }
  }
  /* "Back to Admin": drop our bar styling at once (the old bar is hidden by the app, our !important display must not keep it on screen) */
  (function () { var ob = window.backToAdmin; if (typeof ob === 'function' && !ob.__vac) { var nb = function () {
        try { cleanup(); } catch (e) { }
        /* A clean return: put the admin login back and reload the page. The client screens (their timers, background sync and state) are then gone for good,
           and the admin panel loads all its data fresh — no frozen page, no zeros, no manual refresh. */
        try {
          var v = (typeof ncReadAdminView === 'function') ? ncReadAdminView() : null;
          var oe = window.adminOriginalEmail || (v && v.origEmail), or = window.adminOriginalRole || (v && v.origRole) || 'admin';
          if (oe) { localStorage.setItem('user_email', oe); localStorage.setItem('user_role', or); }
          if (typeof ncClearAdminView === 'function') ncClearAdminView(); else sessionStorage.removeItem('nc_admin_view');
          var sb = document.getElementById('sideBar'), mn = document.getElementById('mainApp'), bb = document.getElementById('adminBackBar');
          if (sb) sb.style.display = 'none'; if (mn) mn.style.display = 'none'; if (bb) bb.style.display = 'none';
          location.reload(); return;
        } catch (e) { }
        return ob.apply(this, arguments);
      }; nb.__vac = 1; window.backToAdmin = nb; } })();
  document.addEventListener('click', function (e) { try { var b = e.target.closest && e.target.closest('#adminBackBar button'); if (b && b.id !== 'vaBtn') { var p = $('vaPn'); if (p) p.classList.remove('on'); } } catch (x) { } }, true);
  setInterval(tick, 700);
  setInterval(function () { try { if (window.adminViewingEmail && !document.hidden) load(); } catch (e) { } }, 20000);
})();
