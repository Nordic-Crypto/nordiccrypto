/* Agent desk · design "K" (dark, strict, amber accent). Additive: it only restyles the desk and adds an icon rail and the
   "Open client" window (wallet, requests, history, details, access). This design opens by default; the switch in the
   top bar goes back to Classic. Any error here switches back to Classic by itself. */
(function () {
  'use strict';
  if (window.__agdk) return; window.__agdk = 1;
  var KEY = 'agd_ui', on = false, dead = false, drawer = null, dtab = 'wallet', obs = null, raf = 0, last = '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var get = function () { try { return localStorage.getItem(KEY) !== 'classic'; } catch (e) { return true; } };
  var put = function (v) { try { localStorage.setItem(KEY, v ? 'k' : 'classic'); } catch (e) { } };
  var N = function () { return window.NCAgd || null; };
  var money = function (v, c) { v = Number(v) || 0; var cur = (c && c.currency) || 'USD', r = cur === 'EUR' ? (c.eurR || .92) : cur === 'SEK' ? (c.sekR || 10.45) : 1; var s = cur === 'EUR' ? '€' : cur === 'SEK' ? 'kr ' : '$'; return s + (v * r).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var coin = function (n) { return (Number(n) || 0).toFixed(6).replace(/0+$/, '').replace(/\.$/, '') || '0'; };
  var when = function (t) { return t ? new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; };
  function toast(m) { try { var t = document.createElement('div'); t.textContent = m; t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:100090;background:#1b1c21;color:#fff;border:1px solid #2c2e36;border-radius:12px;padding:10px 16px;font:600 13px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.5)'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200); } catch (e) { } }

  var CSS =
    '#agd.agdk{--bg:#101114;--p1:#0d0e11;--p2:#17181d;--ln:#23252c;--tx:#e8e6e1;--mu:#80828a;--ac:#e8b04a;--acx:#1a1304;--ok:#7fd99a;--wr:#e8b04a;--me:#4a3a14;--them:#1a1c22}' +
    'html[data-theme="light"] #agd.agdk{--bg:#f6f4ef;--p1:#fff;--p2:#f1eee6;--ln:#e3dfd3;--tx:#1d1b16;--mu:#7a766a;--ac:#b9780c;--acx:#fff;--ok:#0f8a55;--wr:#b9780c;--me:#fbe9c4;--them:#fff}' +
    '#agd.agdk .agd-top{height:48px;background:var(--p1)}#agd.agdk .agd-brand{display:none}' +
    '#agd.agdk .agd-main{margin-left:64px;grid-template-columns:300px minmax(0,1fr) 330px}' +
    '#agd.agdk .agd-col{background:var(--p1)}#agd.agdk .agd-mid{background:var(--bg)}' +
    '#agd.agdk .agd-chip{border-radius:9px;background:var(--p2)}' +
    '#agd.agdk .agd-tab.on{background:rgba(232,176,74,.16);color:var(--ac)}#agd.agdk .agd-tab{border-radius:8px}' +
    '#agd.agdk .agd-it.on{background:var(--p2);box-shadow:inset 3px 0 var(--ac)}#agd.agdk .agd-bd{background:var(--ac);color:var(--acx)}' +
    '#agd.agdk .agd-m{border-radius:12px 12px 12px 3px}#agd.agdk .agd-m.me{border-radius:12px 12px 3px 12px}' +
    '#agd.agdk .agd-act.ok{background:var(--ac);color:var(--acx);border-color:var(--ac)}' +
    '#agd.agdk .agd-go{background:var(--ac)!important;color:var(--acx)!important;border-radius:10px}' +
    '#agd.agdk .agd-cmp{margin:8px 20px 16px;border-radius:14px}' +
    '#agd.agdk .agd-qr{display:flex;flex-wrap:wrap;gap:7px;padding:0 20px 4px}' +
    '#agd.agdk.agdk-exf .agd-it:not(:has(.agd-xb)){display:none}' +
    '.agdk-rail{position:absolute;left:0;top:48px;bottom:0;width:64px;background:#0a0b0d;border-right:1px solid var(--ln,#23252c);display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 0;z-index:2}' +
    'html[data-theme="light"] .agdk-rail{background:#ece8dc}' +
    '.agdk-rail .lg{width:36px;height:36px;border-radius:10px;background:#e8b04a;color:#1a1304;display:grid;place-items:center;font-weight:900;margin-bottom:8px}' +
    '.agdk-rail button{position:relative;width:42px;height:42px;border-radius:12px;border:0;background:transparent;color:#8a8d96;font-size:18px;cursor:pointer;display:grid;place-items:center;font-family:inherit}.agdk-rail button:hover,.agdk-rail button.on{background:rgba(232,176,74,.14);color:#e8b04a}' +
    '.agdk-rail em{position:absolute;top:2px;right:2px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#e8b04a;color:#1a1304;font:900 10px/16px system-ui;text-align:center;font-style:normal}.agdk-rail em[hidden]{display:none}' +
    '.agdk-sw{height:34px;padding:0 12px;border-radius:9px;border:1px solid var(--ln,#2a2c34);background:var(--p2,#17181d);color:inherit;font:700 12.5px system-ui;cursor:pointer}.agdk-sw.on{border-color:#e8b04a;color:#e8b04a}' +
    '.agdk-oc{margin-left:auto;height:34px;padding:0 14px;border-radius:9px;border:1px solid var(--ln);background:var(--p2);color:var(--tx);font:700 12.5px system-ui;cursor:pointer;white-space:nowrap}.agdk-oc:hover{border-color:var(--ac)}' +
    '#agdkDr{position:fixed;inset:0;z-index:100060;display:none}#agdkDr.on{display:block}' +
    '#agdkDr .ov{position:absolute;inset:0;background:rgba(5,6,8,.55)}' +
    '#agdkDr .dr{position:absolute;right:0;top:0;bottom:0;width:min(640px,100vw);background:#0f1013;color:#e8e6e1;border-left:1px solid #2a2c34;display:flex;flex-direction:column;font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:13.5px;box-shadow:-30px 0 80px rgba(0,0,0,.6)}' +
    'html[data-theme="light"] #agdkDr .dr{background:#fbfaf6;color:#1d1b16;border-color:#e3dfd3}' +
    '#agdkDr .dh{display:flex;gap:12px;align-items:center;padding:16px 20px;border-bottom:1px solid #1d1f24}html[data-theme="light"] #agdkDr .dh,html[data-theme="light"] #agdkDr .tb{border-color:#e3dfd3}' +
    '#agdkDr .dh b{font-size:16px;display:block}#agdkDr .dh small{color:#80828a;display:block}#agdkDr .x{margin-left:auto;width:34px;height:34px;border-radius:9px;border:0;background:transparent;color:#80828a;font-size:20px;cursor:pointer}' +
    '#agdkDr .av{width:42px;height:42px;border-radius:50%;background:#e8b04a;color:#1a1304;display:grid;place-items:center;font-weight:800;flex:none}' +
    '#agdkDr .tb{display:flex;gap:2px;padding:0 14px;border-bottom:1px solid #1d1f24;overflow-x:auto}#agdkDr .tb button{padding:11px 12px;background:none;border:0;border-bottom:2px solid transparent;color:#80828a;font:700 12.5px system-ui;cursor:pointer;white-space:nowrap}#agdkDr .tb button.on{color:#e8b04a;border-color:#e8b04a}#agdkDr .tb em{font-style:normal;background:#e8b04a;color:#1a1304;border-radius:8px;padding:0 6px;font-size:10px;margin-left:5px;font-weight:900}' +
    '#agdkDr .db{flex:1;overflow:auto;padding:16px 20px;display:flex;flex-direction:column;gap:12px}' +
    '#agdkDr .h5{font-size:10.5px;letter-spacing:.12em;color:#666;font-weight:800;margin-top:2px}' +
    '#agdkDr .w{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}#agdkDr .w div{padding:10px 12px;border-radius:10px;background:#15161b;border:1px solid #23252c}html[data-theme="light"] #agdkDr .w div,html[data-theme="light"] #agdkDr .rq,html[data-theme="light"] #agdkDr .ac,html[data-theme="light"] #agdkDr .kv{background:#fff;border-color:#e3dfd3}' +
    '#agdkDr .w small{color:#80828a;font-size:11px;display:block}#agdkDr .w b{font-size:15px;word-break:break-all}#agdkDr .w i{font-style:normal;color:#80828a;font-size:11px;display:block}' +
    '#agdkDr .rq{padding:12px 14px;border-radius:12px;background:#15161b;border:1px solid #23252c;display:flex;gap:12px;align-items:center;flex-wrap:wrap}#agdkDr .rq.wt{border-color:#4a3a14;background:rgba(232,176,74,.07)}' +
    '#agdkDr .rq .m{flex:1;min-width:150px}#agdkDr .rq b{display:block}#agdkDr .rq small{color:#80828a;display:block}' +
    '#agdkDr .r{text-align:right;margin-left:auto}#agdkDr .st{display:inline-block;font-size:11px;font-weight:800;padding:2px 9px;border-radius:99px;background:rgba(232,176,74,.15);color:#e8b04a}#agdkDr .st.completed{background:rgba(127,217,154,.14);color:#7fd99a}#agdkDr .st.rejected{background:rgba(255,138,138,.14);color:#ff8a8a}' +
    '#agdkDr .bs{display:flex;gap:6px;margin-top:6px;justify-content:flex-end;flex-wrap:wrap}#agdkDr .bt{height:30px;padding:0 12px;border-radius:8px;background:#1d1f26;border:1px solid #2a2c34;color:inherit;font:800 12px system-ui;cursor:pointer}#agdkDr .bt.g{background:#e8b04a;color:#1a1304;border-color:#e8b04a}#agdkDr .bt.r{color:#ff8a8a}#agdkDr .bt:disabled{opacity:.5}' +
    'html[data-theme="light"] #agdkDr .bt{background:#f1eee6;border-color:#e3dfd3}html[data-theme="light"] #agdkDr .bt.r{color:#c0392b}html[data-theme="light"] #agdkDr .st{background:#fbe9c4;color:#8a5a00}html[data-theme="light"] #agdkDr .st.completed{background:#d9f2e4;color:#0f7a4d}html[data-theme="light"] #agdkDr .st.rejected{background:#fbe0de;color:#b3261e}html[data-theme="light"] #agdkDr .bt.g{background:#b9780c;color:#fff;border-color:#b9780c}' +
    '#agdkDr .kv{padding:6px 14px;border-radius:12px;background:#15161b;border:1px solid #23252c}#agdkDr .kv div{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid rgba(128,128,128,.12)}#agdkDr .kv div:last-child{border:0}#agdkDr .kv span{color:#80828a}#agdkDr .kv b{text-align:right;word-break:break-all}' +
    '#agdkDr .ac{display:grid;grid-template-columns:1fr 1fr;gap:7px 14px;padding:12px 14px;border-radius:12px;background:#15161b;border:1px solid #23252c;font-size:12.5px}#agdkDr .ac i{font-style:normal;color:#7fd99a;margin-right:6px}#agdkDr .ac i.n{color:#ff8a8a}' +
    '#agdkDr .em{color:#80828a;padding:18px 4px;text-align:center}' +
    '#agdkQ{position:absolute;left:64px;top:48px;right:0;bottom:0;z-index:5;background:var(--bg);display:none;flex-direction:column;color:var(--tx)}#agdkQ.on{display:flex}' +
    '#agdkQ .qh{display:flex;align-items:center;gap:12px;padding:16px 24px 8px;flex-wrap:wrap}#agdkQ .qh h2{margin:0;font-size:20px}#agdkQ .qh .sp{flex:1}' +
    '#agdkQ .qt{display:flex;gap:6px;padding:4px 24px 12px;flex-wrap:wrap}#agdkQ .qt button{height:34px;padding:0 14px;border-radius:9px;border:1px solid var(--ln);background:var(--p2);color:var(--mu);font:700 12.5px system-ui;cursor:pointer}#agdkQ .qt button.on{border-color:var(--ac);color:var(--ac);background:rgba(232,176,74,.1)}#agdkQ .qt em{font-style:normal;margin-left:6px;background:var(--ac);color:var(--acx);border-radius:8px;padding:0 6px;font-size:10.5px;font-weight:900}' +
    '#agdkQ .ql{flex:1;overflow:auto;padding:0 24px 24px;display:flex;flex-direction:column;gap:8px}' +
    '#agdkQ .qr{display:flex;gap:14px;align-items:center;padding:12px 16px;border-radius:12px;background:var(--p1);border:1px solid var(--ln);flex-wrap:wrap}#agdkQ .qr.wt{border-color:rgba(232,176,74,.45)}' +
    '#agdkQ .qi{width:38px;height:38px;border-radius:10px;background:var(--p2);display:grid;place-items:center;font-size:17px;flex:none}' +
    '#agdkQ .qm{flex:1;min-width:180px}#agdkQ .qm b{display:block;font-size:14px}#agdkQ .qm small{display:block;color:var(--mu)}#agdkQ .qm a{color:var(--ac);cursor:pointer;font-weight:700;background:none;border:0;padding:0;font:700 12.5px system-ui}' +
    '#agdkQ .qs{text-align:right;margin-left:auto}#agdkQ .st{display:inline-block;font-size:11px;font-weight:800;padding:2px 9px;border-radius:99px;background:rgba(232,176,74,.15);color:var(--ac)}#agdkQ .st.completed{background:rgba(127,217,154,.14);color:var(--ok)}' +
    '#agdkQ .bs{display:flex;gap:6px;margin-top:6px;justify-content:flex-end;flex-wrap:wrap}#agdkQ .bt{height:32px;padding:0 13px;border-radius:8px;background:var(--p2);border:1px solid var(--ln);color:var(--tx);font:800 12px system-ui;cursor:pointer}#agdkQ .bt.g{background:var(--ac);color:var(--acx);border-color:var(--ac)}#agdkQ .bt.r{color:#e5534b}#agdkQ .bt:disabled{opacity:.5}' +
    '#agdkQ .em{color:var(--mu);text-align:center;padding:40px 10px}' +
    '@media(max-width:760px){#agdkQ{left:0}#agdkQ .qh,#agdkQ .qt,#agdkQ .ql{padding-left:14px;padding-right:14px}}' +
    '@media(max-width:760px){#agd.agdk .agd-main{margin-left:0}.agdk-rail{display:none}#agdkDr .ac{grid-template-columns:1fr}.agdk-oc{font-size:0;padding:0 11px;min-width:40px}.agdk-oc:before{content:"👤";font-size:15px}}';

  function addCss() { if ($('#agdCssK')) return; var s = document.createElement('style'); s.id = 'agdCssK'; s.textContent = CSS; document.head.appendChild(s); }

  function rail() {
    var d = $('#agd'); if (!d || $('.agdk-rail', d)) return;
    var r = document.createElement('div'); r.className = 'agdk-rail';
    r.innerHTML = '<div class="lg">N</div><button type="button" data-k="inbox" class="on" title="Inbox" aria-label="Inbox">💬</button><button type="button" data-k="q" title="Withdrawals, deposits and exchanges" aria-label="Requests">💸<em hidden></em></button><button type="button" data-k="xr" title="Exchange reviews" aria-label="Exchange reviews">⏳<em hidden></em></button><button type="button" data-k="scan" title="Scanner" aria-label="Scanner">🔎</button><button type="button" data-k="snd" title="Sound" aria-label="Sound">🔔</button>';
    d.appendChild(r);
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var k = b.getAttribute('data-k');
      if (k === 'q') { toggleQ(); return; }
      if (k === 'inbox') { closeQ(); d.classList.remove('agdk-exf'); $('[data-k="xr"]', r).classList.remove('on'); b.classList.add('on'); }
      else if (k === 'xr') { closeQ(); var f = d.classList.toggle('agdk-exf'); b.classList.toggle('on', f); $('[data-k="inbox"]', r).classList.toggle('on', !f); }
      else if (k === 'scan') { var s = $('#agdScan'); if (s) s.click(); }
      else if (k === 'snd') { var n = $('#agdSnd'); if (n) n.click(); }
    });
  }
  function tick() {
    var d = $('#agd'); if (!d || !on) return;
    var n = N(), b = $('.agdk-rail [data-k="xr"] em'); if (b && n) { var c = (n.xr || []).length; var t = c ? String(c) : ''; if (b.textContent !== t) { b.textContent = t; b.hidden = !c; } }
    qLoad(false);
    var h = $('#agdMid .agd-ch'); if (h && !$('.agdk-oc', h)) { var o = document.createElement('button'); o.type = 'button'; o.className = 'agdk-oc'; o.textContent = '👤 Open client'; o.onclick = openDrawer; var anchor = h.querySelector('.agd-bell') || h.querySelector('.agd-info'); if (anchor) h.insertBefore(o, anchor); else h.appendChild(o); }
    if (drawer && drawer.classList.contains('on') && n && n.cur !== drawer.getAttribute('data-for')) closeDrawer();
  }

  /* ---------- Open client window ---------- */
  function build() {
    if (drawer) return;
    drawer = document.createElement('div'); drawer.id = 'agdkDr'; drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true');
    drawer.innerHTML = '<div class="ov"></div><div class="dr"></div>';
    ($('#agd') || document.body).appendChild(drawer);
    $('.ov', drawer).onclick = closeDrawer;
    drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeDrawer(); } }, true);
    drawer.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('x')) { closeDrawer(); return; }
      var t = b.getAttribute('data-t'); if (t) { dtab = t; draw(); return; }
      var op = b.getAttribute('data-op'), n = N(); if (op && n) { n.act(op, b.getAttribute('data-id')); return; }
      if (b.hasAttribute('data-xr') && n) { n.click(b); return; }
      if (b.getAttribute('data-k') === 'notice') { var nb = document.getElementById('agdBell') || document.getElementById('agdNs'); closeDrawer(); if (nb) nb.click(); else toast('Open the client card to send a notice'); return; }
      if (b.getAttribute('data-k') === 'chat') { closeDrawer(); return; }
      if (b.getAttribute('data-k') === 'fund') { var f = document.getElementById('agdAddF'); if (f) { closeDrawer(); f.click(); } else toast('Open the client card to add funds'); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('on')) { e.stopPropagation(); closeDrawer(); } }, true);
  }
  function openDrawer() { try { openDrawerInner(); } catch (e) { try { revert(true); toast('The new design hit a problem, classic desk restored'); } catch (x) { } } }
  function openDrawerInner() {
    var n = N(); if (!n || !n.cur) return; build(); drawer.setAttribute('data-for', n.cur); drawer.classList.add('on'); dtab = 'wallet'; draw();
    var card = $('#agdCard'); if (card && !obs) { obs = new MutationObserver(function () { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; if (drawer && drawer.classList.contains('on')) draw(); }); }); obs.observe(card, { childList: true }); }
    var x = $('.x', drawer); if (x) x.focus();
  }
  function closeDrawer() { if (drawer) drawer.classList.remove('on'); }
  function pending(c, n) {
    var out = [];
    (c.ops || []).forEach(function (x) { if ((x.kind === 'withdrawal' && (x.status === 'pending' || x.status === 'hold')) || ((x.kind === 'crypto_deposit' || x.kind === 'deposit') && x.status === 'pending')) out.push(x); });
    return out;
  }
  function opRow(x, c) {
    var lab = { withdrawal: 'Withdrawal', crypto_deposit: 'Crypto deposit', deposit: 'Deposit', exchange: 'Exchange' }[x.kind] || x.kind;
    var amt = x.kind === 'exchange' ? coin(x.amount) + ' ' + esc(x.cur) + ' → ' + esc(x.to) : x.kind === 'crypto_deposit' ? coin(x.amount) + ' ' + esc(x.cur) + (x.usd ? ' ≈ ' + esc(money(x.usd, c)) : '') : x.asset && x.assetAmount ? coin(x.assetAmount) + ' ' + esc(x.asset) : esc(money(x.amount, c));
    var isDep = x.kind === 'crypto_deposit' || x.kind === 'deposit';
    var stl = x.returned ? 'Cancelled · refunded' : x.status === 'hold' ? 'On 24h hold' : x.status === 'pending' ? (isDep ? 'Awaiting admin confirmation' : 'Awaiting confirmation') : x.status === 'completed' ? 'Completed' : 'Rejected';
    var bs = '', id = esc(x.id);
    if (x.kind === 'crypto_deposit' && x.status === 'pending') bs = '<button class="bt g" data-op="approveDep" data-id="' + id + '">Approve</button><button class="bt r" data-op="rejectDep" data-id="' + id + '">Reject…</button>';
    else if (x.kind === 'withdrawal' && x.status === 'pending') bs = '<button class="bt g" data-op="approveWd" data-id="' + id + '">Approve</button><button class="bt r" data-op="rejectWd" data-id="' + id + '">Reject…</button>';
    else if (x.kind === 'withdrawal' && x.status === 'hold') bs = '<button class="bt r" data-op="rejectWd" data-id="' + id + '">Reject…</button>';
    else if (x.kind === 'withdrawal' && x.status === 'completed' && !x.credited && !x.returned) bs = '<button class="bt r" data-op="returnWd" data-id="' + id + '">Cancel and refund</button>';
    var meta = [x.method ? esc(x.method) : '', x.to ? esc(x.to) : '', when(x.at), x.status === 'hold' && x.holdUntil ? 'until ' + esc(when(x.holdUntil)) : '', x.by && x.status !== 'pending' ? 'by ' + esc(x.by) : ''].filter(Boolean).join(' · ');
    var w = (x.status === 'pending' || x.status === 'hold') ? ' wt' : '';
    return '<div class="rq' + w + '"><div class="m"><b>' + lab + ' · ' + amt + '</b><small>' + meta + '</small>' + (x.status === 'rejected' && x.reason ? '<small>Reason: ' + esc(x.reason) + '</small>' : '') + '</div><div class="r"><span class="st ' + esc(x.returned ? 'rejected' : x.status) + '">' + stl + '</span>' + (bs ? '<div class="bs">' + bs + '</div>' : '') + '</div></div>';
  }
  function draw() { try { drawInner(); } catch (e) { try { revert(true); toast('The new design hit a problem, classic desk restored'); } catch (x) { } } }
  function drawInner() {
    var box = $('.dr', drawer), n = N(); if (!box || !n) return; var c = n.card, em = n.cur;
    var nm = c && c.name || em || '', ini = String(nm).split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(function (p) { return p[0]; }).join('').toUpperCase() || '?';
    var head = '<div class="dh"><div class="av">' + esc(ini) + '</div><div style="min-width:0"><b>' + esc(nm) + '</b><small>' + esc(em) + (c && c.country ? ' · ' + esc(c.country) : '') + (c && c.joinedAt ? ' · client since ' + esc(new Date(c.joinedAt).toLocaleDateString([], { month: 'short', year: 'numeric' })) : '') + '</small></div><button class="x" type="button" aria-label="Close">✕</button></div>';
    if (!c || c.error) { box.innerHTML = head + '<div class="db"><div class="em">' + (c && c.error ? esc(c.error) : 'Loading…') + '</div></div>'; return; }
    var pend = pending(c, n), xr = (n.xr || []).filter(function (x) { return x.email === em; });
    var cnt = pend.length + xr.length;
    var tabs = [['wallet', 'Wallet'], ['req', 'Requests'], ['hist', 'History'], ['det', 'Details'], ['acc', 'Access']];
    var tb = '<div class="tb">' + tabs.map(function (t) { return '<button type="button" data-t="' + t[0] + '" class="' + (dtab === t[0] ? 'on' : '') + '">' + t[1] + (t[0] === 'req' && cnt ? '<em>' + cnt + '</em>' : '') + '</button>'; }).join('') + '</div>';
    var body = '';
    if (dtab === 'wallet') {
      body = '<div class="h5">WALLET · ' + esc(money(c.totalUsd, c)) + '</div><div class="w"><div><small>Cash</small><b>' + esc(money(c.cashUsd, c)) + '</b></div><div><small>Bitcoin</small><b>' + esc(coin(c.btc)) + ' BTC</b><i>≈ ' + esc(money(c.btcUsd, c)) + '</i></div><div><small>Ethereum</small><b>' + esc(coin(c.eth)) + ' ETH</b><i>≈ ' + esc(money(c.ethUsd, c)) + '</i></div>' +
        (c.assets || []).map(function (a) { return '<div><small>' + esc(a.name || a.sym) + '</small><b>' + esc(coin(a.amount)) + ' ' + esc(a.sym) + '</b><i>≈ ' + esc(money(a.usd, c)) + '</i></div>'; }).join('') + '</div>' +
        (cnt ? '<div class="rq wt"><div class="m"><b>⏳ ' + cnt + ' request' + (cnt > 1 ? 's' : '') + ' waiting</b><small>Withdrawals, deposits and exchanges need a decision</small></div><div class="r"><button class="bt g" type="button" data-t="req">Review</button></div></div>' : '') +
        '<div class="h5">PAYMENT DETAILS</div><div class="kv">' + (function () { var p = c.payments || {}, h = ''; h += '<div><span>IBAN</span><b>' + esc(p.iban || 'Not connected') + '</b></div>'; h += '<div><span>Bitcoin address</span><b>' + esc(p.btc || 'Not connected') + '</b></div>'; h += '<div><span>Ethereum address</span><b>' + esc(p.eth || 'Not connected') + '</b></div>'; (p.dests || []).forEach(function (d) { h += '<div><span>Payout · ' + esc(d.method) + (d.holder ? ' · ' + esc(d.holder) : '') + '</span><b>' + esc(d.masked) + '</b></div>'; }); return h; })() + '</div>' +
        '<div class="h5">QUICK ACTIONS</div><div class="bs" style="justify-content:flex-start"><button class="bt g" type="button" data-k="fund">+ Add funds</button><button class="bt" type="button" data-k="notice">🔔 Send notice</button><button class="bt" type="button" data-t="req">⏳ Requests</button><button class="bt" type="button" data-k="chat">💬 Back to chat</button></div>';
    } else if (dtab === 'req') {
      body = '<div class="h5">WAITING FOR A DECISION</div>';
      xr.forEach(function (x) { body += '<div class="rq wt"><div class="m"><b>Exchange · ' + esc(n.xnum(x.amount, x.src)) + ' → ' + esc(x.tgt) + '</b><small>Client saw ≈ ' + esc(n.xnum(x.est, x.tgt)) + (x.now ? ' · now ' + esc(n.xnum(x.now, x.tgt)) : '') + '</small></div><div class="r"><span class="st">⏳ Awaiting confirmation</span><div class="bs"><button class="bt g" data-xr="ap" data-id="' + esc(x.id) + '"' + (x.now ? '' : ' disabled') + '>Approve</button><button class="bt r" data-xr="rj" data-id="' + esc(x.id) + '">Reject…</button></div></div></div>'; });
      pend.forEach(function (x) { body += opRow(x, c); });
      if (!cnt) body += '<div class="em">Nothing is waiting for this client.</div>';
    } else if (dtab === 'hist') {
      var o = c.ops || []; body = '<div class="h5">RECENT ACTIVITY</div>' + (o.length ? o.map(function (x) { return opRow(x, c); }).join('') : '<div class="em">No deposits or withdrawals yet.</div>');
    } else if (dtab === 'det') {
      var kv = function (l, v) { return '<div><span>' + l + '</span><b>' + esc(v || '—') + '</b></div>'; };
      body = '<div class="h5">CLIENT</div><div class="kv">' + kv('Name', c.name) + kv('E-mail', c.email) + kv('Country', c.country || 'Not provided') + kv('Account type', c.accountType) + kv('Account', c.accountNo) + kv('Currency', c.currency) + kv('Verification', c.verified ? 'Verified' : c.kyc) + kv('Card', c.cardStatus) + kv('Transactions', String(c.txCount || 0)) + kv('Last activity', c.lastTxAt ? when(c.lastTxAt) : '') + '</div>';
    } else {
      var y = function (t) { return '<div><i>✓</i>' + t + '</div>'; }, no = function (t) { return '<div><i class="n">✕</i>' + t + '</div>'; };
      body = '<div class="h5">WHAT YOU CAN DO FOR THIS CLIENT</div><div class="ac">' + y('View wallet and all balances') + y('Approve or reject crypto deposits') + y('Approve or reject withdrawals') + y('Cancel a sent withdrawal and refund it') + y('Confirm an exchange at the new rate') + y('Add funds (logged)') + y('Show full payment details (logged)') + y('Chat, send and request documents') + no('Deduct or change a balance · owner') + no('Passwords, limits, verification files · owner') + no('Approve a withdrawal that is on a safety hold · owner') + no('Other agents\' clients') + '</div><small style="color:#80828a">Every action is logged under your name and the owner can see it.</small>';
    }
    var sig = em + '|' + dtab + '|' + body.length + '|' + cnt; var st = $('.db', box); var keep = st ? st.scrollTop : 0;
    box.innerHTML = head + tb + '<div class="db">' + body + '</div>'; var nb = $('.db', box); if (nb && sig === last) nb.scrollTop = keep; last = sig;
  }


  /* ---------- Requests queue (all clients) ---------- */
  var qd = null, qtab = 'all', qitems = [], qbusy = false, qt = 0;
  var QI = { withdrawal: '⬆', crypto_deposit: '⬇', deposit: '⬇', exchange: '⇄' }, QL = { withdrawal: 'Withdrawal', crypto_deposit: 'Crypto deposit', deposit: 'Deposit', exchange: 'Exchange' };
  function qFilter(it) { return qtab === 'all' ? it.status !== 'completed' : qtab === 'wd' ? it.kind === 'withdrawal' && it.status !== 'completed' : qtab === 'dep' ? it.kind === 'crypto_deposit' || it.kind === 'deposit' : qtab === 'xr' ? it.kind === 'exchange' : it.status === 'completed'; }
  function qLoad(force) {
    var n = N(); if (!n || !n.api || qbusy || !on) return; if (!force && !(qd && qd.classList.contains('on')) && qitems.length && Date.now() - qt < 7000) return;
    qbusy = true;
    n.api('agentQueue', {}).then(function (r) { qbusy = false; qt = Date.now(); if (r && r.ok) { qitems = r.items || []; qBadge(); if (qd && qd.classList.contains('on')) qDraw(); } }).catch(function () { qbusy = false; });
  }
  function qCount() { var c = 0; qitems.forEach(function (x) { if (x.status !== 'completed') c++; }); return c; }
  function qBadge() { var b = $('.agdk-rail [data-k="q"] em'); if (!b) return; var c = qCount(), t = c ? String(c) : ''; if (b.textContent !== t) { b.textContent = t; b.hidden = !c; } }
  function qBuild() {
    if (qd) return; var d = $('#agd'); if (!d) return;
    qd = document.createElement('div'); qd.id = 'agdkQ'; d.appendChild(qd);
    qd.addEventListener('click', function (e) {
      var b = e.target.closest('button,a'); if (!b) return; var n = N(); if (!n) return;
      var t = b.getAttribute('data-q'); if (t) { qtab = t; qDraw(); return; }
      if (b.getAttribute('data-go')) { var em = b.getAttribute('data-go'); closeQ(); n.open(em); return; }
      if (b.getAttribute('data-rf')) { qLoad(true); return; }
      var em2 = b.getAttribute('data-em'), op = b.getAttribute('data-op'), id = b.getAttribute('data-id');
      if (op && em2) { n.actFor(op, id, em2); setTimeout(function () { qLoad(true); }, 2200); setTimeout(function () { qLoad(true); }, 5000); return; }
      if (b.hasAttribute('data-xr') && em2) { n.click(b); setTimeout(function () { qLoad(true); }, 2200); setTimeout(function () { qLoad(true); }, 5000); }
    });
    qd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeQ(); } }, true);
  }
  function qDraw() {
    if (!qd) return; var n = N(), xrm = {}; if (n) (n.xr || []).forEach(function (x) { xrm[x.id] = x; });
    var cnt = { all: 0, wd: 0, dep: 0, xr: 0, sent: 0 };
    qitems.forEach(function (x) { if (x.status === 'completed') cnt.sent++; else { cnt.all++; if (x.kind === 'withdrawal') cnt.wd++; else if (x.kind === 'exchange') cnt.xr++; else cnt.dep++; } });
    var tabs = [['all', 'All waiting'], ['wd', 'Withdrawals'], ['dep', 'Deposits'], ['xr', 'Exchanges'], ['sent', 'Sent · can be cancelled']];
    var list = qitems.filter(qFilter);
    var h = '<div class="qh"><h2>Requests</h2><span class="sp"></span><button type="button" class="bt" data-rf="1" style="height:34px;padding:0 14px;border-radius:9px;border:1px solid var(--ln);background:var(--p2);color:var(--tx);font:700 12.5px system-ui;cursor:pointer">⟳ Refresh</button></div><div class="qt">' + tabs.map(function (t) { return '<button type="button" data-q="' + t[0] + '" class="' + (qtab === t[0] ? 'on' : '') + '">' + t[1] + (cnt[t[0]] ? '<em>' + cnt[t[0]] + '</em>' : '') + '</button>'; }).join('') + '</div><div class="ql">';
    if (!list.length) h += '<div class="em">' + (qbusy && !qitems.length ? 'Loading…' : 'Nothing here right now.') + '</div>';
    list.forEach(function (x) {
      var id = esc(x.id), em = esc(x.email), isDep = x.kind === 'crypto_deposit' || x.kind === 'deposit', bs = '', amt;
      if (x.kind === 'exchange') amt = coin(x.amount) + ' ' + esc(x.cur) + ' → ' + esc(x.to); else if (x.kind === 'crypto_deposit') amt = coin(x.amount) + ' ' + esc(x.cur) + (x.usd ? ' ≈ $' + Number(x.usd).toLocaleString('en-US', { maximumFractionDigits: 2 }) : ''); else if (x.asset && x.assetAmount) amt = coin(x.assetAmount) + ' ' + esc(x.asset); else amt = '$' + Number(x.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      if (x.kind === 'crypto_deposit') bs = '<button class="bt g" data-op="approveDep" data-id="' + id + '" data-em="' + em + '">Approve</button><button class="bt r" data-op="rejectDep" data-id="' + id + '" data-em="' + em + '">Reject…</button>';
      else if (x.kind === 'withdrawal' && x.status === 'pending') bs = '<button class="bt g" data-op="approveWd" data-id="' + id + '" data-em="' + em + '">Approve</button><button class="bt r" data-op="rejectWd" data-id="' + id + '" data-em="' + em + '">Reject…</button>';
      else if (x.kind === 'withdrawal' && x.status === 'hold') bs = '<button class="bt r" data-op="rejectWd" data-id="' + id + '" data-em="' + em + '">Reject…</button>';
      else if (x.kind === 'withdrawal' && x.status === 'completed') bs = '<button class="bt r" data-op="returnWd" data-id="' + id + '" data-em="' + em + '">Cancel and refund</button>';
      else if (x.kind === 'exchange') { var xr = xrm[x.id]; bs = '<button class="bt g" data-xr="ap" data-id="' + id + '" data-em="' + em + '"' + (xr && xr.now ? '' : ' disabled') + '>Approve</button><button class="bt r" data-xr="rj" data-id="' + id + '" data-em="' + em + '">Reject…</button>'; }
      var stl = x.status === 'hold' ? 'On 24h hold' : x.status === 'completed' ? 'Sent' : isDep ? 'Awaiting admin confirmation' : 'Awaiting confirmation';
      h += '<div class="qr' + (x.status === 'completed' ? '' : ' wt') + '"><div class="qi">' + (QI[x.kind] || '•') + '</div><div class="qm"><b>' + (QL[x.kind] || x.kind) + ' · ' + amt + '</b><small>' + esc(x.name) + ' · ' + esc([x.method, when(x.at)].filter(Boolean).join(' · ')) + '</small><a data-go="' + em + '">Open chat</a></div><div class="qs"><span class="st ' + esc(x.status) + '">' + stl + '</span>' + (bs ? '<div class="bs">' + bs + '</div>' : '') + '</div></div>';
    });
    qd.innerHTML = h + '</div>';
  }
  function toggleQ() { qBuild(); if (!qd) return; var o = !qd.classList.contains('on'); qd.classList.toggle('on', o); var r = $('.agdk-rail'); if (r) { [].forEach.call(r.querySelectorAll('button'), function (b) { b.classList.toggle('on', o ? b.getAttribute('data-k') === 'q' : b.getAttribute('data-k') === 'inbox'); }); } if (o) { qDraw(); qLoad(true); } }
  function closeQ() { if (qd && qd.classList.contains('on')) { qd.classList.remove('on'); var b = $('.agdk-rail [data-k="inbox"]'); if (b) { [].forEach.call($('.agdk-rail').querySelectorAll('button'), function (x) { x.classList.remove('on'); }); b.classList.add('on'); } } }

  /* ---------- on / off ---------- */
  function apply() {
    var d = $('#agd'); if (!d || !$('#agdCss')) return false;
    addCss(); d.classList.add('agdk'); rail(); on = true; tick(); return true;
  }
  function revert(why) {
    on = false; var d = $('#agd'); if (d) d.classList.remove('agdk', 'agdk-exf'); var r = $('.agdk-rail'); if (r) r.remove(); closeDrawer(); if (qd) { qd.remove(); qd = null; } var s = $('#agdCssK'); if (s) s.remove();
    var o = [].slice.call(document.querySelectorAll('.agdk-oc')); o.forEach(function (e) { e.remove(); }); if (why) put(false); sw();
  }
  function sw() {
    var out = $('#agdOut'), b = $('#agdkSw'); if (!out) return;
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'agdkSw'; b.className = 'agdk-sw'; b.title = 'Switch between the classic desk and the new design'; out.parentNode.insertBefore(b, out); b.onclick = function () { if (on) { put(false); revert(); } else { put(true); try { if (!apply()) throw 0; } catch (e) { revert(true); toast('New design is not available now, classic restored'); } } sw(); }; }
    b.textContent = on ? 'Classic' : 'New design'; b.classList.toggle('on', on);
  }
  function boot() {
    var n = 0, t = setInterval(function () {
      n++; if (dead || n > 150) { clearInterval(t); return; }
      if (!$('#agd') || !$('#agdOut') || !N()) return;
      clearInterval(t);
      try { if (get()) apply(); sw(); var mid = $('#agdMid'); if (mid) { var q = 0; new MutationObserver(function () { if (q || !on) return; q = requestAnimationFrame(function () { q = 0; try { tick(); } catch (e) { } }); }).observe(mid, { childList: true }); } setInterval(function () { try { var d = $('#agd'); if (!d) return; if (!$('#agdkSw')) sw(); if (on && !d.classList.contains('agdk')) apply(); tick(); } catch (e) { revert(true); } }, 1500); } catch (e) { try { revert(true); } catch (x) { } }
    }, 400);
  }
  window.addEventListener('error', function (e) { try { if (on && e && e.filename && /agent-ui-k/.test(e.filename)) revert(true); } catch (x) { } });
  boot();
})();
