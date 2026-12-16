/* NordicCrypto agent-extras.js v1 — for chat-only agents (Agent desk): "News" button (read only) and a one-time announcement of the new tools.
   Chat translation itself lives in chat-translate.js (bar above the messages). */
(function () {
  'use strict';
  if (window.__ncAgx) return; window.__ncAgx = 1;
  var API = 'https://nordic-deposit-checker.otis-790.workers.dev/', ANN = 'agd_ann_v3';
  var NAMES = { en: 'English', da: 'Dansk', fi: 'Suomi', es: 'Español', no: 'Norsk', sv: 'Svenska', fr: 'Français', de: 'Deutsch', ru: 'Русский' };
  var CATS = [['all', 'All'], ['crypto', 'Crypto'], ['markets', 'Markets'], ['usa', 'USA'], ['europe', 'Europe']];
  var S = { cat: 'all', d: null, busy: false, tr: {} };
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
  function tok() { return (typeof getSessionToken === 'function' && getSessionToken()) || ls('session_token'); }
  function post(a, b) { return fetch(API + '?action=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok() }, b || {})) }).then(function (r) { return r.json(); }); }
  function myLang() { var o = {}; try { o = JSON.parse(ls('nc_tr_staff') || '{}'); } catch (e) { } return NAMES[o.lang] ? o.lang : 'en'; }
  function ago(ts) { var s = Math.max(1, Math.round((Date.now() - ts) / 1000)); return s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; }

  function css() {
    if ($('#agxCss')) return; var st = document.createElement('style'); st.id = 'agxCss';
    st.textContent = '' +
      '.agx-ov{position:fixed;inset:0;z-index:100060;background:rgba(5,8,14,.6);display:flex;justify-content:flex-end}.agx-pn{width:min(520px,100%);height:100%;background:var(--p1,#111823);color:var(--tx,#e9eef6);border-left:1px solid var(--ln,rgba(255,255,255,.1));display:flex;flex-direction:column;animation:agxin .22s ease}@keyframes agxin{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}' +
      '.agx-h{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--ln,rgba(255,255,255,.1))}.agx-h b{font-size:16px;flex:1}.agx-x{background:none;border:0;color:inherit;font-size:20px;cursor:pointer;opacity:.7}' +
      '.agx-t{display:flex;gap:6px;flex-wrap:wrap;padding:12px 18px 4px}.agx-t button{padding:6px 12px;border-radius:99px;border:1px solid var(--ln,rgba(255,255,255,.14));background:transparent;color:inherit;font:600 12px inherit;cursor:pointer}.agx-t button.on{background:var(--ac,#62e8c2);border-color:var(--ac,#62e8c2);color:var(--acx,#10180a)}' +
      '.agx-n{padding:2px 18px 8px;font-size:12px;color:var(--mu,#8b97aa)}.agx-l{flex:1;overflow:auto;padding:4px 18px 20px}' +
      '.agx-r{display:flex;gap:12px;padding:12px 0;border-top:1px solid var(--ln,rgba(255,255,255,.08));text-decoration:none;color:inherit}.agx-r:hover h4{text-decoration:underline}.agx-th{position:relative;overflow:hidden;width:72px;height:72px;border-radius:12px;flex:none;background:linear-gradient(135deg,rgba(98,232,194,.25),rgba(139,92,246,.3));display:grid;place-items:center;font-weight:800;opacity:.95}.agx-th img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.agx-r h4{font-size:14px;line-height:1.35;margin:0 0 4px;font-weight:600}.agx-r small{color:var(--mu,#8b97aa);font-size:12px}.agx-r i{font-style:normal;opacity:.8}.agx-e{padding:30px;text-align:center;color:var(--mu,#8b97aa)}' +
      '.agx-an{flex:none;margin:12px 18px 0;padding:16px 18px;border-radius:18px;background:linear-gradient(135deg,rgba(98,232,194,.18),rgba(98,232,194,.05));border:1px solid rgba(98,232,194,.4);box-shadow:0 10px 30px rgba(0,0,0,.12);color:var(--tx,#e9eef6);position:relative;z-index:3}.agx-an>b{display:block;font-size:14px;margin-bottom:6px}.agx-an ul{margin:0 0 10px;padding-left:18px;font-size:13px;line-height:1.55;opacity:.92}.agx-an button{padding:7px 13px;border-radius:9px;border:1px solid rgba(98,232,194,.5);background:transparent;color:inherit;font:600 12px inherit;cursor:pointer;margin-right:6px}.agx-an button.p{background:var(--ac,#62e8c2);color:var(--acx,#10180a);border-color:var(--ac,#62e8c2)}' +
      '.agx-new{display:inline-block;margin-left:6px;background:#f59e0b;color:#1a1200;border-radius:6px;padding:1px 6px;font-size:10px;font-weight:800}';
    document.head.appendChild(st);
  }

  /* ---- translation of foreign titles into the agent's language ---- */
  var q = [], run = 0;
  function key(it) { return it.id + '>' + myLang(); }
  function pump() {
    while (run < 4 && q.length) {
      (function (it) {
        run++;
        post('translateText', { text: it.t, from: it.lang, to: myLang() }).then(function (r) { S.tr[key(it)] = (r && r.ok && !r.same && r.text) ? r.text : ''; }).catch(function () { S.tr[key(it)] = ''; }).then(function () { run--; pump(); patch(); });
      })(q.shift());
    }
  }
  function want() { if (!S.d) return; S.d.items.slice(0, 14).forEach(function (it) { if (it.lang === myLang() || key(it) in S.tr) return; S.tr[key(it)] = null; q.unshift(it); }); pump(); }
  function patch() {
    var l = $('#agxList'); if (!l || !S.d) return;
    l.querySelectorAll('[data-id]').forEach(function (a) {
      var it = S.d.items.filter(function (x) { return x.id === a.getAttribute('data-id'); })[0]; if (!it) return;
      var v = S.tr[key(it)], h = a.querySelector('h4'), t = v || it.t; if (h && h.textContent !== t) h.textContent = t;
      var sm = a.querySelector('small'); if (sm) sm.innerHTML = esc(it.src) + ' · ' + ago(it.ts) + (v ? ' · <i>Translated</i>' : '');
    });
  }
  function draw() {
    var l = $('#agxList'); if (!l) return;
    var tabs = $('#agxTabs'); tabs.innerHTML = CATS.map(function (c) { return '<button type="button" data-c="' + c[0] + '" class="' + (S.cat === c[0] ? 'on' : '') + '">' + c[1] + '</button>'; }).join('');
    if (!S.d) { l.innerHTML = '<div class="agx-e">Loading…</div>'; return; }
    if (S.d.error) { l.innerHTML = '<div class="agx-e">' + esc(S.d.error) + '</div>'; return; }
    if (!S.d.items.length) { l.innerHTML = '<div class="agx-e">No news right now.</div>'; return; }
    l.innerHTML = S.d.items.map(function (it) {
      return '<a class="agx-r" href="' + esc(it.u) + '" data-id="' + esc(it.id) + '" target="_blank" rel="noopener noreferrer"><div class="agx-th">' + esc((it.src || '?').charAt(0)) + (it.i ? '<img src="' + esc(it.i) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</div><div><h4></h4><small></small></div></a>';
    }).join(''); patch(); want();
  }
  function load() {
    if (S.busy) return; S.busy = true; var c = S.cat;
    post('newsFeed', { cat: c, limit: 30, ticker: false }).then(function (r) {
      S.busy = false; if (c !== S.cat) return load();
      S.d = (r && r.ok) ? r : { error: /unknown|not found|not available/i.test(String(r && r.error)) ? 'News is not available yet.' : String((r && r.error) || 'News could not be loaded.'), items: [] }; draw();
    }).catch(function () { S.busy = false; S.d = { error: 'News could not be loaded.', items: [] }; draw(); });
  }
  function openNews() {
    css(); if ($('#agxOv')) return;
    var o = document.createElement('div'); o.className = 'agx-ov'; o.id = 'agxOv';
    o.innerHTML = '<div class="agx-pn" role="dialog" aria-label="News"><div class="agx-h"><b>📰 News</b><button class="agx-x" type="button" aria-label="Close">×</button></div><div class="agx-t" id="agxTabs"></div><div class="agx-n">Titles are shown in ' + esc(NAMES[myLang()]) + ' (change it in the translation bar above any chat). Stories open on the publisher’s site.</div><div class="agx-l" id="agxList"></div></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) {
      if (e.target === o || e.target.closest('.agx-x')) { o.remove(); return; }
      var c = e.target.closest('[data-c]'); if (c) { S.cat = c.getAttribute('data-c'); S.d = null; draw(); load(); }
    });
    document.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { var x = $('#agxOv'); if (x) x.remove(); document.removeEventListener('keydown', esc2); } });
    draw(); load();
  }

  /* ---- one-time announcement ---- */
  function announce() {
    if (ls(ANN) === '1' || $('#agxAn') || S.annBusy) return;
    var host = $('#agd .agd3-body') || $('#agd .agd-main'); if (!host || !host.parentNode) return;
    S.annBusy = true;
    /* ask the server first: it remembers this agent already read the announcement, even after sign-out clears the browser storage */
    post('agAnn').then(function (r) { if (r && r.ok && r.seen === ANN) { ls(ANN, '1'); S.annBusy = false; return; } show(host); }).catch(function () { show(host); });
  }
  function show(host) {
    S.annBusy = false; if ($('#agxAn') || ls(ANN) === '1') return;
    var d = document.createElement('div'); d.className = 'agx-an'; d.id = 'agxAn';
    d.innerHTML = '<b>✨ New in your desk</b><ul>' +
      '<li><b>Exchange requests</b> — when a client sells or converts crypto, it is held for review. You see a “⏳ Exchange” tag in your chat list and a request block at the top of the client card. Talk to the client in the chat, then press <b>Approve</b> (the amount is recalculated at the current rate) or <b>Reject…</b> and write the reason. The client sees your reason full screen with a button to contact support.</li>' +
      '<li><b>Notice pop-up</b> — the 🔔 button in the chat header sends the client a red full-screen notice that they must read. You can use a template, schedule it and set a reply deadline.</li></ul>' +
      '<button class="p" type="button" data-a="ok">Got it</button>';
    host.parentNode.insertBefore(d, host);
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; ls(ANN, '1'); post('agAnn', { ver: ANN }).catch(function () { }); d.remove(); var nb = $('#agdNews .agx-new'); if (nb) nb.remove(); });
  }
  function mount() {
    var top = $('#agd .agd-top'); if (!top) return false;
    if ($('#agdNews')) return true;
    css();
    var sp = $('#agd .agd-sp') || top.firstChild, b = document.createElement('button');
    b.className = 'agd-chip'; b.id = 'agdNews'; b.type = 'button'; b.title = 'News'; b.innerHTML = '<span class="tx">News</span><span>📰</span>' + '';
    var snd = $('#agdSnd'); if (snd) top.insertBefore(b, snd); else top.appendChild(b);
    b.onclick = openNews; announce(); return true;
  }
  var n = 0; (function wait() { if (mount()) { setInterval(function () { if (!$('#agdNews')) mount(); }, 2000); return; } if (++n < 120) setTimeout(wait, 500); })();
})();
