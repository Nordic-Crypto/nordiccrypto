/* NordicCrypto agent-pro.js v1 — agent desk design "Pro" (messenger look).
   Additive layer on top of the working desk (agent-desk.js + agent-ui-k.js): it only restyles and adds
   status chips in the inbox, a pinned request bar in the chat, a grouped "Actions" panel, an auto-resume
   (tab asleep / offline / long idle) and an "Update" bar. Every action still runs through the existing desk code.
   Any error here removes the layer and the desk keeps working exactly as before. */
(function () {
  'use strict';
  if (window.__agdp) return; window.__agdp = 1;
  try { if (sessionStorage.getItem('agp_off') === '1') return; } catch (e) { }
  var on = false, dead = false, byEmail = {}, qSig = '', qBusy = false, qAt = 0, hiddenAt = 0, offline = false, lost = 0, updShown = false, updDismiss = 0, obs = [], raf = {}, T = [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var N = function () { return window.NCAgd || null; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var coin = function (n) { return (Number(n) || 0).toFixed(6).replace(/0+$/, '').replace(/\.$/, '') || '0'; };
  var usd = function (v) { return '$' + Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var IC = {
    dn: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', up: '<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>', ex: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>', doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>', note: '<path d="M7 3h10a2 2 0 0 1 2 2v14l-4-3H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', snow: '<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/>', limit: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7-2.6"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', ok: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', spin: '<path d="M21 12a9 9 0 1 1-3-6.7"/>'
  };
  var ic = function (n, s) { return '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; };
  function toast(m) { try { var t = document.createElement('div'); t.className = 'agp-toast'; t.textContent = m; ($('#agd') || document.body).appendChild(t); setTimeout(function () { t.remove(); }, 3200); } catch (e) { } }

  /* ---------- skin ---------- */
  var CSS =
    '#agd.agdk.agdp{--bg:#0A0E17;--p1:#111827;--p2:#1A2234;--ln:rgba(255,255,255,.08);--tx:#EAF0FA;--mu:#8793AB;--ac:#00D4FF;--acx:#04121a;--ok:#22C55E;--wr:#F5A524;--bad:#F43F5E;--vi:#A78BFA;--me:#1d3a8a;--them:#1A2234;--grd:linear-gradient(135deg,#00D4FF,#A855F7);font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}' +
    'html[data-theme="light"] #agd.agdk.agdp{--bg:#EDF2F8;--p1:#fff;--p2:#EAF0F7;--ln:rgba(15,30,70,.09);--tx:#0E1628;--mu:#617089;--ac:#0891B2;--acx:#fff;--ok:#15803D;--wr:#C77700;--bad:#D92D4A;--vi:#6D3FE0;--them:#fff;--grd:linear-gradient(135deg,#0891B2,#7C3AED)}' +
    '@media(min-width:1181px){#agd.agdp .agd-main{grid-template-columns:300px minmax(0,1fr) 350px}}#agd.agdp .agdk-rail{background:var(--p1)}#agd.agdp .agdk-rail .lg{background:var(--grd);color:var(--acx)}' +
    '#agd.agdp .agd-top{background:var(--p1)}#agd.agdp .agd-chip{border-radius:12px}' +
    '#agd.agdp .agd-col,#agd.agdp .agd-ch,#agd.agdp .agd-top{background:var(--p1)}#agd.agdp .agd-mid{background:var(--bg)}' +
    '#agd.agdp .agd-tab{border-radius:99px}#agd.agdp .agd-tab.on{background:var(--grd);color:var(--acx);border-color:transparent}' +
    '#agd.agdp .agd-it{border-radius:16px;padding:11px 12px;border:1px solid transparent}#agd.agdp .agd-it.on{background:var(--bg);border-color:var(--ln);box-shadow:inset 3px 0 var(--ac),0 10px 30px -20px var(--ac)}' +
    '#agd.agdp .agd-bd{background:var(--grd);color:var(--acx)}' +
    '#agd.agdp .agd-m{border-radius:18px 18px 18px 6px;background:var(--them);box-shadow:0 1px 0 var(--ln)}#agd.agdp .agd-m.me{border-radius:18px 18px 6px 18px;background:var(--grd);color:var(--acx)}#agd.agdp .agd-m.me small{color:inherit;opacity:.8}' +
    '#agd.agdp .agd-day{background:var(--p2)}#agd.agdp .agd-qr button{border-radius:99px;background:var(--p2)}' +
    '#agd.agdp .agd-cmp{margin:6px 20px 16px;padding:8px;border-radius:22px;background:var(--p1);border:1px solid var(--ln)}#agd.agdp .agd-cmp textarea{background:transparent;border:0;outline:0}' +
    '#agd.agdp .agd-go{background:var(--grd)!important;color:var(--acx)!important;border-radius:14px}#agd.agdp .agd-ph{border-radius:14px}' +
    '#agd.agdp .agdk-card .kb{border-radius:20px;background:var(--p2)}#agd.agdp .agdk-card .tb button.on{background:var(--grd);color:var(--acx)}' +
    '#agd.agdp .agdk-sw{border-color:var(--ac);color:var(--ac);border-radius:12px}#agd.agdp .agdk-card .ac{display:none}#agd.agdp .agdk-card .bt.g,#agd.agdp .agd-act.ok{background:var(--grd);color:var(--acx);border-color:transparent}' +
    '#agd.agdp .agd-toast,.agp-toast{border-color:var(--ac)}' +
    '.agp-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:100095;padding:10px 16px;border-radius:14px;background:var(--p1);color:var(--tx);border:1px solid var(--ac);box-shadow:0 10px 30px rgba(0,0,0,.4);font:600 13px system-ui}' +
    /* inbox chips */
    '.agp-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.agp-c{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent);white-space:nowrap}.agp-c::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--c)}' +
    /* pinned request */
    '.agp-pin{flex:none;display:flex;align-items:center;gap:12px;padding:9px 18px;background:color-mix(in srgb,var(--c) 10%,var(--p1));border-bottom:1px solid color-mix(in srgb,var(--c) 32%,var(--ln));font-size:13.5px}.agp-pin .pi{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--c) 18%,transparent);color:var(--c)}' +
    '.agp-pin .t{min-width:0;flex:1}.agp-pin .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.agp-pin .t span{color:var(--mu);font-size:12px}.agp-pin button{flex:none;height:32px;padding:0 14px;border-radius:11px;border:1px solid var(--ln);background:var(--p2);color:var(--tx);font-family:inherit;font-weight:700;font-size:12.5px;cursor:pointer}.agp-pin button.g{background:var(--grd);color:var(--acx);border-color:transparent}.agp-pin button:disabled{opacity:.5}' +
    '.agp-pin .more{color:var(--mu);font-size:12px;font-weight:700;flex:none}' +
    /* actions */
    '.agp-act{border-radius:20px;background:var(--p2);padding:14px;border:1px solid var(--ln)}.agp-act h4{margin:0;font-size:15px}.agp-lg{display:flex;gap:6px;margin:8px 0 2px;flex-wrap:wrap}.agp-act h6{margin:12px 2px 6px;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mu)}' +
    '.agp-a{display:flex;gap:10px;align-items:center;width:100%;padding:9px 10px;margin:0 0 6px;border-radius:14px;background:var(--p1);border:1px solid transparent;color:var(--tx);text-align:left;cursor:pointer;font:inherit}.agp-a:hover{border-color:var(--c)}.agp-a i{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 16%,transparent);color:var(--c)}.agp-a b{display:block;font-size:13px}.agp-a small{display:block;font-size:11px;color:var(--mu);line-height:1.3;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.agp-a .tx{min-width:0;flex:1}' +
    '.agp-a.off{opacity:.55;cursor:not-allowed}.agp-a.off:hover{border-color:transparent}.agp-a.dg{border-color:color-mix(in srgb,var(--bad) 35%,transparent)}.agp-tg{flex:none;display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:800;padding:3px 7px;border-radius:99px;white-space:nowrap;align-self:flex-start}.agp-tg.n{color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent)}.agp-tg.i{color:var(--mu);background:var(--bg)}' +
    /* banners */
    '#agpBn{position:absolute;left:50%;top:58px;transform:translateX(-50%);z-index:100080;display:flex;align-items:center;gap:10px;max-width:calc(100% - 24px);padding:10px 14px;border-radius:99px;background:var(--p1);color:var(--c);border:1px solid color-mix(in srgb,var(--c) 55%,transparent);font:800 13px Inter,system-ui,sans-serif;box-shadow:0 18px 50px -14px rgba(0,0,0,.55)}#agpBn button{border:0;border-radius:99px;padding:6px 12px;background:var(--grd);color:var(--acx);font-family:inherit;font-weight:800;font-size:12.5px;cursor:pointer}#agpBn svg.sp{animation:agpSp 1s linear infinite}@keyframes agpSp{to{transform:rotate(360deg)}}' +
    'body:has(#agd.agdp) #ncUpd{display:none!important}' +
    '#agd.agdp:not(.cardopen) .agd-main>.agd-col:last-child{box-shadow:none}@media(max-width:760px){#agd.agdp .agd-cmp{flex-wrap:wrap}#agd.agdp .agd-cmp textarea{flex:1 0 100%;order:-1;min-height:44px}#agpBn{border-radius:18px;white-space:normal;text-align:center}.agp-pin{padding:8px 12px;gap:8px}.agp-pin .more{display:none}}' +
    '@media(prefers-reduced-motion:reduce){#agpBn svg.sp{animation:none}}';

  function addCss() { if ($('#agdpCss')) return; var s = document.createElement('style'); s.id = 'agdpCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- queue (pending requests of my clients) ---------- */
  function pend(x) { return x && x.status !== 'completed' && x.status !== 'approved' && x.status !== 'rejected'; }
  function qLoad(force) {
    var n = N(); if (!n || qBusy || !on) return; if (!force && document.hidden) return;
    qBusy = true;
    n.api('agentQueue', {}).then(function (r) {
      qBusy = false; qAt = Date.now(); if (!r || !r.ok) return;
      var m = {}; (r.items || []).forEach(function (x) { if (pend(x)) (m[x.email] = m[x.email] || []).push(x); }); byEmail = m;
      var sig = JSON.stringify(Object.keys(m).sort().map(function (k) { return k + ':' + m[k].map(function (x) { return x.id + x.status; }).join(','); }));
      if (sig !== qSig) { qSig = sig; chips(); pin(); }
    }).catch(function () { qBusy = false; });
  }
  function kind(x) {
    if (x.kind === 'withdrawal') return { l: 'Withdrawal', s: 'review', c: 'var(--vi)', i: 'up' };
    if (x.kind === 'exchange') return { l: 'Exchange', s: 'review', c: 'var(--vi)', i: 'ex' };
    return { l: 'Deposit', s: 'pending', c: 'var(--wr)', i: 'dn' };
  }
  function amt(x) {
    if (x.kind === 'exchange') return coin(x.amount) + ' ' + esc(x.cur) + ' → ' + esc(x.to);
    if (x.kind === 'crypto_deposit') return coin(x.amount) + ' ' + esc(x.cur) + (x.usd ? ' ≈ ' + usd(x.usd) : '');
    if (x.asset && x.assetAmount) return coin(x.assetAmount) + ' ' + esc(x.asset);
    return usd(x.amount);
  }
  function chips() {
    var box = $('#agdList'); if (!box) return;
    [].forEach.call(box.querySelectorAll('.agd-it[data-e]'), function (b) {
      var em = b.getAttribute('data-e'), its = byEmail[em] || [], sig = its.map(function (x) { return x.id + x.status; }).join(','), old = b.querySelector('.agp-chips');
      if (old && old.getAttribute('data-s') === sig) return; if (old) old.remove(); if (!its.length) return;
      var host = b.querySelector('.b'); if (!host) return;
      var d = document.createElement('div'); d.className = 'agp-chips'; d.setAttribute('data-s', sig);
      d.innerHTML = its.slice(0, 2).map(function (x) { var k = kind(x); return '<span class="agp-c" style="--c:' + k.c + '">' + k.l + ' · ' + k.s + '</span>'; }).join('') + (its.length > 2 ? '<span class="agp-c" style="--c:var(--mu)">+' + (its.length - 2) + '</span>' : '');
      host.appendChild(d);
    });
  }
  function pin() {
    var mid = $('#agdMid'), n = N(); if (!mid) return; var old = $('#agpPin');
    var em = n && n.cur, its = em ? (byEmail[em] || []) : [];
    if (!its.length) { if (old) old.remove(); return; }
    var x = its[0], k = kind(x), sig = em + '|' + its.map(function (y) { return y.id + y.status; }).join(',');
    if (old && old.getAttribute('data-s') === sig && old.parentNode === mid) return; if (old) old.remove();
    var op = x.kind === 'crypto_deposit' ? ['approveDep', 'rejectDep'] : (x.kind === 'withdrawal' && x.status === 'pending') ? ['approveWd', 'rejectWd'] : null;
    var d = document.createElement('div'); d.id = 'agpPin'; d.className = 'agp-pin'; d.setAttribute('data-s', sig); d.style.setProperty('--c', k.c);
    d.innerHTML = '<span class="pi">' + ic(k.i, 17) + '</span><div class="t"><b>' + k.l + ' ' + amt(x) + '</b><span>' + k.s + (its.length > 1 ? ' · ' + (its.length - 1) + ' more waiting' : '') + '</span></div>' +
      (op ? '<button type="button" class="g" data-op="' + op[0] + '">Approve</button><button type="button" data-op="' + op[1] + '">Reject…</button>' : '');
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-op]'); if (!b || !n) return; n.actFor(b.getAttribute('data-op'), x.id, em);
      setTimeout(function () { qLoad(true); }, 2200); setTimeout(function () { qLoad(true); }, 5000);
    });
    var ch = mid.querySelector('.agd-ch'); if (ch) mid.insertBefore(d, ch.nextSibling); else mid.insertBefore(d, mid.firstChild);
  }

  /* ---------- actions panel ---------- */
  var TN = '<span class="agp-tg n">' + ic('bell', 10) + ' Notifies client</span>', TI = '<span class="agp-tg i">' + ic('lock', 10) + ' Internal only</span>', TR = '<span class="agp-tg n">' + ic('shield', 10) + ' Account review</span>', TO = '<span class="agp-tg i">' + ic('user', 10) + ' Owner only</span>';
  function A(k, i, t, s, tag, c, x) { return '<button type="button" class="agp-a ' + (x || '') + '" data-k="' + k + '" style="--c:' + c + '"><i>' + ic(i, 18) + '</i><span class="tx"><b>' + t + '</b><small>' + s + '</small></span>' + tag + '</button>'; }
  function acts() {
    var card = $('.agdk-card'); if (!card || card.querySelector('.agp-act')) return;
    var ac = card.querySelector('.ac'); if (!ac) return;
    var rq = ac.querySelector('[data-ka="req"] em'), cnt = rq ? rq.textContent : '';
    var d = document.createElement('div'); d.className = 'agp-act';
    d.innerHTML = '<h4>Actions</h4><div class="agp-lg">' + TN + TI + '</div>' +
      '<h6>Talk to the client</h6>' + A('notice', 'bell', 'Send notice', 'Pop-up in the client’s app', TN, 'var(--ac)') + A('review', 'doc', 'Request documents', 'Opens the review, the client gets a list', TR, 'var(--wr)') + A('note', 'note', 'Internal note', 'Only agents and the owner see it', TI, 'var(--mu)') +
      '<h6>Money</h6>' + A('fund', 'plus', 'Add funds', 'Credits the balance, the client sees it', TN, 'var(--ok)') + A('req', 'clock', 'Requests' + (cnt ? ' · ' + esc(cnt) : ''), 'Deposits, withdrawals, exchanges', '', 'var(--wr)') +
      '<h6>Protect the account</h6>' + A('own', 'limit', 'Limit withdrawals', 'Only the owner can set this level', TO, 'var(--wr)', 'off') + A('own', 'snow', 'Freeze account', 'Only the owner can set this level', TO, 'var(--bad)', 'off dg') +
      '<h6>Client</h6>' + A('open', 'user', 'Open client', 'Wallet, history, details, access', '', 'var(--ac)') + A('view', 'eye', 'View as client', 'See the app the way the client does', '', 'var(--vi)');
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return; var k = b.getAttribute('data-k');
      if (k === 'own') { toast('Only the owner can limit or freeze an account. Use “Request documents”, or ask the owner.'); return; }
      if (k === 'note') { var tb = [].filter.call(document.querySelectorAll('.agdk-card [data-kt]'), function (z) { return /note/i.test(z.textContent); })[0]; if (tb) { tb.click(); setTimeout(function () { var ta = $('.agdk-card [data-note]'); if (ta) { ta.scrollIntoView({ block: 'center' }); ta.focus(); } }, 80); } else toast('Not available now'); return; }
      var t = $('.agdk-card .ac [data-ka="' + k + '"]'); if (t) t.click(); else toast('Not available now');
    });
    var first = card.firstElementChild; if (first) first.insertAdjacentElement('afterend', d); else card.appendChild(d);
  }

  /* ---------- banners (reconnect / back online / update / session) ---------- */
  function bn(c, html, btn, fn) {
    var d = $('#agd'); if (!d) return; var o = $('#agpBn'); if (o) o.remove();
    var b = document.createElement('div'); b.id = 'agpBn'; b.setAttribute('role', 'status'); b.style.setProperty('--c', 'var(--' + c + ')'); b.innerHTML = html + (btn ? '<button type="button">' + btn + '</button>' : '');
    if (btn) b.querySelector('button').onclick = fn; d.appendChild(b); return b;
  }
  function bnOff() { var o = $('#agpBn'); if (o && !o.getAttribute('data-keep')) o.remove(); }
  function showLost() { var b = bn('wr', '<svg class="sp" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' + IC.spin + '</svg>Connection lost · reconnecting…'); if (b) b.setAttribute('data-lost', '1'); }
  function keep() {
    try {
      window.SESSION_TIMEOUT_MS = 12 * 3600 * 1000;
      var o = document.getElementById('inactivityOverlay'); if (o && o.classList.contains('on') && window.hideInactivityModal) window.hideInactivityModal();
      if (window.resetInactivityTimer) window.resetInactivityTimer();
    } catch (e) { }
  }
  function ping(long) {
    var n = N(); if (!n) return Promise.resolve();
    return n.api('adminMe').then(function (r) {
      if (r && r.ok) {
        var was = offline || !!$('#agpBn[data-lost]'); offline = false; lost = 0;
        if (was || long) { try { n.reload(); } catch (e) { } qLoad(true); }
        if (was) { var b = bn('ok', ic('ok', 16) + ' Back online · updated just now'); setTimeout(function () { var o = $('#agpBn'); if (o && !o.getAttribute('data-lost')) o.remove(); }, 3500); }
        else if ($('#agpBn[data-lost]')) bnOff();
        return;
      }
      var er = String((r && r.error) || '');
      if (/session|authenticated|expired|disabled|log in|login/i.test(er) && !/connection|network/i.test(er)) {
        var b2 = bn('bad', ic('lock', 16) + ' Your session has ended', 'Sign in', function () { window.__atLogout ? window.__atLogout() : location.replace('index.html'); }); if (b2) b2.setAttribute('data-keep', '1'); return;
      }
      offline = true; if (!$('#agpBn[data-lost]')) showLost(); lost++;
      clearTimeout(T.r); T.r = setTimeout(function () { ping(true); }, Math.min(15000, 3000 + lost * 2000));
    }).catch(function () { offline = true; if (!$('#agpBn[data-lost]')) showLost(); clearTimeout(T.r); T.r = setTimeout(function () { ping(true); }, 5000); });
  }
  function resume() { var long = hiddenAt && Date.now() - hiddenAt > 30000; hiddenAt = 0; keep(); ping(long); checkNew(); }

  /* ---------- "New version" (compares the scripts this page loaded with the ones the server has now) ---------- */
  function base(u) { return String(u || '').split('?')[0]; }
  function ver(u) { var m = /[?&]v=([^&]+)/.exec(String(u || '')); return m ? m[1] : ''; }
  function checkNew() {
    if (!on || updShown || Date.now() - updDismiss < 600000) return;
    fetch(location.pathname + '?_=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (!t) return; var mine = {}, diff = false, re = /(?:__ncA\(\s*["']|(?:src|href)\s*=\s*["'])([^"']+)["']/g, m;
      [].forEach.call(document.querySelectorAll('script[src],link[rel="stylesheet"][href]'), function (n) { var u = n.getAttribute('src') || n.getAttribute('href') || ''; if (/^https?:\/\//i.test(u)) return; if (ver(u)) mine[base(u)] = ver(u); });
      while ((m = re.exec(t))) { var u2 = m[1]; if (/^https?:\/\//i.test(u2) || !ver(u2)) continue; var b2 = base(u2); if (mine[b2] && mine[b2] !== ver(u2)) { diff = true; break; } }
      if (diff) showUpd();
    }).catch(function () { });
  }
  function showUpd() {
    if (updShown) return; updShown = true;
    var b = bn('ok', ic('spin', 16) + ' New version available', 'Update', function () { this.disabled = true; try { fetch(location.pathname, { cache: 'reload' }).catch(function () { }).then(function () { location.reload(); }); } catch (e) { location.reload(); } });
    if (b) { b.setAttribute('data-keep', '1'); var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Later'); x.textContent = '✕'; x.style.cssText = 'background:transparent;color:var(--mu);padding:6px'; x.onclick = function () { updShown = false; updDismiss = Date.now(); b.remove(); }; b.appendChild(x); }
  }

  /* ---------- on / off ---------- */
  function watch(sel, fn, deep) {
    var el = $(sel); if (!el) return; var o = new MutationObserver(function () { if (raf[sel]) return; raf[sel] = requestAnimationFrame(function () { raf[sel] = 0; if (!on) return; try { fn(); } catch (e) { fail(e); } }); });
    o.observe(el, { childList: true, subtree: !!deep }); obs.push(o);
  }
  function apply() {
    var d = $('#agd'); if (!d || !d.classList.contains('agdk') || !N()) return false;
    addCss(); d.classList.add('agdp'); on = true;
    watch('#agdList', chips); watch('#agdMid', pin); watch('#agdCard', acts, true);
    chips(); pin(); acts(); keep(); qLoad(true);
    return true;
  }
  function revert() {
    on = false; obs.forEach(function (o) { o.disconnect(); }); obs = [];
    var d = $('#agd'); if (d) d.classList.remove('agdp');
    [].forEach.call(document.querySelectorAll('#agpPin,.agp-act,.agp-chips,#agpBn,#agdpCss'), function (e) { e.remove(); });
  }
  function fail(e) { try { console.warn('[agent-pro] off:', e && e.message); sessionStorage.setItem('agp_off', '1'); } catch (x) { } dead = true; revert(); }
  window.addEventListener('error', function (e) { try { if (on && e && e.filename && /agent-pro/.test(e.filename)) fail(e.error || e); } catch (x) { } });

  function boot() {
    var n = 0, t = setInterval(function () {
      n++; if (dead || n > 200) { clearInterval(t); return; }
      var d = $('#agd'); if (!d || !N() || !$('#agdList')) return;
      clearInterval(t);
      try {
        if (!on && d.classList.contains('agdk')) apply();
        keep();
        setInterval(function () { try { var d2 = $('#agd'); if (!d2 || dead) return; var k = d2.classList.contains('agdk'); if (k && !on) apply(); else if (!k && on) revert(); if (on) { chips(); pin(); acts(); } } catch (e) { fail(e); } }, 2000);
        setInterval(function () { if (on && !dead) { try { qLoad(false); } catch (e) { } } }, 9000);
        setInterval(function () { if (!dead) keep(); }, 30000);                       // an agent who is watching the desk is not "inactive"
        setInterval(function () { if (!dead && on) ping(false); }, 4 * 60000);       // keeps the 12 h staff session alive while the desk is open
        setInterval(function () { if (!dead && on) checkNew(); }, 3 * 60000);
        setTimeout(checkNew, 5000);
        document.addEventListener('visibilitychange', function () { if (document.hidden) hiddenAt = Date.now(); else if (on) resume(); });
        window.addEventListener('focus', function () { if (on && hiddenAt) resume(); });
        window.addEventListener('online', function () { if (on) { offline = true; resume(); } });
        window.addEventListener('offline', function () { if (on) { offline = true; showLost(); } });
      } catch (e) { fail(e); }
    }, 400);
  }
  boot();
})();
