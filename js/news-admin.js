/* NordicCrypto news-admin.js v1 — admin tab "Client news": which feeds work, hide or pin stories shown to clients. Needs worker newsFeedAdmin / newsFeedSet. */
(function () {
  'use strict';
  if (window.__ncNewsAdm) return; window.__ncNewsAdm = 1;
  var TAB = 'newsfeed', API = 'https://nordic-deposit-checker.otis-790.workers.dev/', S = { d: null, busy: false, f: 'all', err: '' };
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tok() { return (typeof getSessionToken === 'function' && getSessionToken()) || localStorage.getItem('session_token'); }
  function post(a, b) { return fetch(API + '?action=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok() }, b || {})) }).then(function (r) { return r.json(); }); }
  function ago(ts) { var s = Math.max(1, Math.round((Date.now() - ts) / 1000)); return s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; }
  function css() {
    if ($('#nxaCss')) return; var st = document.createElement('style'); st.id = 'nxaCss';
    st.textContent = '.nxa-src{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin:12px 0 16px}.nxa-s{border:1px solid rgba(128,140,160,.3);border-radius:12px;padding:9px 12px;font-size:12px}.nxa-s b{display:flex;gap:6px;align-items:center;font-size:13px}.nxa-s i{width:8px;height:8px;border-radius:50%;background:#10b981;display:inline-block}.nxa-s.bad i{background:#ef4444}.nxa-s small{display:block;opacity:.7;margin-top:2px}' +
      '.nxa-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px}.nxa-top .sp{flex:1}.nxa-f{padding:6px 12px;border-radius:99px;border:1px solid rgba(128,140,160,.35);background:transparent;color:inherit;cursor:pointer;font-size:12px;font-weight:600}.nxa-f.on{background:#0e9f7a;border-color:#0e9f7a;color:#fff}' +
      '.nxa-r{display:flex;gap:12px;align-items:center;padding:10px 12px;border:1px solid rgba(128,140,160,.25);border-radius:12px;margin-bottom:6px}.nxa-r.h{opacity:.5}.nxa-r div{flex:1;min-width:0}.nxa-r a{color:inherit;font-weight:600;text-decoration:none}.nxa-r a:hover{text-decoration:underline}.nxa-r small{display:block;opacity:.65;font-size:12px;margin-top:2px}.nxa-r button{padding:6px 11px;border-radius:9px;border:1px solid rgba(128,140,160,.4);background:transparent;color:inherit;cursor:pointer;font-size:12px;font-weight:600;white-space:nowrap}.nxa-r button.on{background:#f59e0b;border-color:#f59e0b;color:#1a1200}';
    document.head.appendChild(st);
  }
  function draw() {
    var r = $('#nxaRoot'); if (!r) return; var d = S.d, h = '<h2 style="margin:0 0 4px">Client news</h2><div style="opacity:.7;font-size:13px">Clients see these stories in the News page. Hide a story or pin an important one to the top.</div>';
    if (S.err) h += '<div style="margin:14px 0;color:#ef4444">' + esc(S.err) + '</div>';
    if (!d) { r.innerHTML = h + '<div style="padding:20px;opacity:.7">Loading…</div>'; return; }
    h += '<div class="nxa-src">' + d.feeds.map(function (f) { return '<div class="nxa-s' + (f.ok ? '' : ' bad') + '"><b><i></i>' + esc(f.name) + '</b><small>' + (f.ok ? f.n + ' stories · ' + ago(f.ts) : esc(f.err || 'Not loading') + (f.n ? ' · showing ' + f.n + ' older' : '')) + '</small></div>'; }).join('') + '</div>';
    var cats = ['all', 'crypto', 'markets', 'usa', 'europe', 'country'];
    h += '<div class="nxa-top">' + cats.map(function (c) { return '<button type="button" class="nxa-f' + (S.f === c ? ' on' : '') + '" data-f="' + c + '">' + c.charAt(0).toUpperCase() + c.slice(1) + '</button>'; }).join('') + '<span class="sp"></span><button type="button" class="nxa-f" data-a="refresh">Refresh sources</button></div>';
    var list = d.items.filter(function (i) { return S.f === 'all' || i.cat === S.f; });
    h += list.length ? list.map(function (i) { return '<div class="nxa-r' + (i.hid ? ' h' : '') + '"><div><a href="' + esc(i.u) + '" target="_blank" rel="noopener">' + esc(i.t) + '</a><small>' + esc(i.src) + ' · ' + esc(i.cat) + ' · ' + ago(i.ts) + (i.hid ? ' · hidden' : '') + '</small></div><button type="button" class="' + (i.pin ? 'on' : '') + '" data-a="pin" data-id="' + i.id + '">' + (i.pin ? '📌 Pinned' : 'Pin') + '</button><button type="button" data-a="hide" data-id="' + i.id + '">' + (i.hid ? 'Show' : 'Hide') + '</button></div>'; }).join('') : '<div style="padding:20px;opacity:.7">No stories in this category.</div>';
    r.innerHTML = h;
  }
  function load(force) {
    if (S.busy) return; S.busy = true; S.err = '';
    post('newsFeedAdmin', { force: !!force }).then(function (r) { S.busy = false; if (r && r.ok) S.d = r; else S.err = /unknown|not found/i.test(String(r && r.error)) ? 'Update worker.js in Cloudflare (news is not in the worker yet).' : String((r && r.error) || 'Could not load'); draw(); }).catch(function () { S.busy = false; S.err = 'No connection'; draw(); });
  }
  function click(e) {
    var f = e.target.closest('[data-f]'); if (f && f.closest('#nxaRoot')) { S.f = f.getAttribute('data-f'); return draw(); }
    var b = e.target.closest('#nxaRoot [data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'refresh') { S.d = null; draw(); return load(true); }
    var id = b.getAttribute('data-id'), it = S.d && S.d.items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    var body = { id: id }; if (a === 'hide') { body.hidden = !it.hid; it.hid = !it.hid; } else { body.pinned = !it.pin; it.pin = !it.pin; }
    draw(); post('newsFeedSet', body).then(function (r) { if (!r || !r.ok) { S.err = (r && r.error) || 'Failed'; load(false); } });
  }
  function mount() {
    var nav = $('#adminPanel .admin-sidebar'), main = $('#adminPanel .admin-content'); if (!nav || !main) return false;
    if (nav.querySelector('[data-tab="' + TAB + '"]')) return true;
    css();
    var sec = document.createElement('div'); sec.className = 'admin-section'; sec.setAttribute('data-section', TAB); sec.innerHTML = '<div id="nxaRoot"></div>'; main.appendChild(sec);
    var d = document.createElement('div'); d.className = 'admin-nav-item'; d.setAttribute('data-tab', TAB); d.setAttribute('onclick', "showAdminTab('" + TAB + "')");
    d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px;flex:none"><path d="M4 5h13a1 1 0 011 1v13H6a2 2 0 01-2-2V5z"/><path d="M18 9h2v8a2 2 0 01-2 2"/><path d="M8 9h6M8 13h6M8 16h3"/></svg> Client news';
    var after = nav.querySelector('[data-tab="reviews"]') || nav.lastElementChild; if (after && after.nextSibling) nav.insertBefore(d, after.nextSibling); else nav.appendChild(d);
    document.addEventListener('click', click);
    new MutationObserver(function () { if (sec.classList.contains('active') && !S.d && !S.busy) { draw(); load(false); } }).observe(sec, { attributes: true, attributeFilter: ['class'] });
    return true;
  }
  var n = 0; (function wait() { if (mount()) return; if (++n < 120) setTimeout(wait, 500); })();
})();
