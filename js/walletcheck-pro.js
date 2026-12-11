/* NordicCrypto walletcheck-pro.js v1 — "Check wallet" (AML-lite) button on crypto withdrawals in the admin panel */
(function () {
  'use strict';
  var W = function () { try { return window.WORKER_URL || (typeof WORKER_URL !== 'undefined' ? WORKER_URL : ''); } catch (e) { return ''; } };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var css = '.wc-cks{margin:6px 0 10px;border:1px solid rgba(148,163,184,.25);border-radius:10px;overflow:hidden}.wc-ck{display:flex;gap:8px;align-items:baseline;padding:6px 10px;border-bottom:1px solid rgba(148,163,184,.15)}.wc-ck:last-child{border:0}.wc-ck b{flex:none;width:20px}.wc-ck span{flex:1}.wc-ck em{opacity:.65;font-style:normal;font-size:12px;text-align:right;max-width:45%;word-break:break-word}' +
    '.wc-panel{margin:0 0 16px}.wc-in{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.wc-in input,.wc-in select{min-height:42px;border-radius:10px;border:1px solid rgba(148,163,184,.4);background:rgba(148,163,184,.08);color:inherit;padding:0 12px;font:inherit;font-size:13px}.wc-in input{flex:1 1 260px;min-width:0;font-family:ui-monospace,Menlo,monospace}.wc-bl{margin-top:10px;font-size:12px}.wc-bl div{display:flex;gap:8px;align-items:center;padding:5px 0;border-top:1px solid rgba(148,163,184,.2);word-break:break-all}.wc-bl button{flex:none;border:0;background:none;color:#f87171;cursor:pointer;font-weight:700}' + '.wc-btn{margin:10px 0 0;min-height:40px;padding:0 16px;border-radius:12px;border:1px solid rgba(56,189,248,.45);background:rgba(56,189,248,.12);color:#38bdf8;font:700 13px inherit;cursor:pointer}.wc-btn:disabled{opacity:.6;cursor:default}' +
    '.wc-box{margin:10px 0 0;padding:14px;border-radius:14px;border:1px solid rgba(148,163,184,.3);background:rgba(148,163,184,.08);font-size:13px;line-height:1.5;text-align:left}' +
    '.wc-v{display:flex;align-items:center;gap:10px;font-weight:800;font-size:15px;margin-bottom:8px}.wc-v i{width:12px;height:12px;border-radius:50%;display:inline-block}' +
    '.wc-unknown .wc-v i{background:#94a3b8}.wc-low .wc-v i{background:#34d399}.wc-medium .wc-v i{background:#fbbf24}.wc-high .wc-v i,.wc-blocked .wc-v i{background:#f87171}' +
    '.wc-box.wc-low{border-color:rgba(52,211,153,.5)}.wc-box.wc-medium{border-color:rgba(251,191,36,.55)}.wc-box.wc-high,.wc-box.wc-blocked{border-color:rgba(248,113,113,.65);background:rgba(248,113,113,.08)}' +
    '.wc-f{display:flex;gap:8px;margin:5px 0}.wc-f b{flex:none;width:18px}.wc-meta{margin-top:8px;padding-top:8px;border-top:1px solid rgba(148,163,184,.25);opacity:.85;word-break:break-word}' +
    '.wc-meta div{margin:3px 0}.wc-note{margin-top:8px;font-size:11px;opacity:.65}.wc-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '.wc-act button,.wc-act a{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid rgba(148,163,184,.4);background:transparent;color:inherit;font:600 12px inherit;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}.wc-act .wc-red{border-color:rgba(248,113,113,.6);color:#f87171}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function api(action, body) {
    body = body || {}; body.token = localStorage.getItem('session_token');
    return fetch(W() + '?action=' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function rowVal(card, label) {
    var rows = card.querySelectorAll('.awd-row'), i, sp;
    for (i = 0; i < rows.length; i++) { sp = rows[i].children; if (sp.length > 1 && sp[0].textContent.trim() === label) return sp[1].textContent.trim().replace(/^—$/, ''); }
    return '';
  }
  function ago(ts) { if (!ts) return ''; var d = Math.floor((Date.now() - ts) / 86400000); return new Date(ts).toISOString().slice(0, 10) + ' (' + (d < 1 ? 'today' : d < 60 ? d + ' days ago' : d < 700 ? Math.round(d / 30) + ' months ago' : (d / 365).toFixed(1) + ' years ago') + ')'; }
  var VT = { unknown: 'Not verified — try again', low: 'Low risk', medium: 'Medium risk — review manually', high: 'High risk', blocked: 'BLOCKED — do not send' };
  var IC = { ok: '✅', warn: '⚠️', bad: '⛔', info: 'ℹ️' };
  function render(box, r, addr, net, mail) {
    var o = r.onchain || {}, m = '';
    if (o.source) {
      m += '<div><b>Chain:</b> ' + esc(r.chain) + ' · data: ' + esc(o.source) + '</div>';
      if (o.firstTs || o.createdTs) m += '<div><b>First activity:</b> ' + esc(ago(o.firstTs || o.createdTs)) + '</div>';
      if (o.lastTs) m += '<div><b>Last activity:</b> ' + esc(ago(o.lastTs)) + '</div>';
      if (o.txCount != null) m += '<div><b>Transactions:</b> ' + esc(o.txCount) + '</div>';
      if (o.received != null) m += '<div><b>Total received:</b> ' + esc(o.received.toFixed(6)) + ' ' + esc(o.unit || '') + '</div>';
      if (o.balance != null) m += '<div><b>Balance:</b> ' + esc(Number(o.balance).toFixed(6)) + ' ' + esc(o.unit || '') + (o.usdt != null ? ' · ' + esc(o.usdt.toFixed(2)) + ' USDT' : '') + '</div>';
      if (o.firstFrom && o.firstFrom.length) m += '<div><b>First funds came from:</b> ' + o.firstFrom.map(function (x) { return '<span style="font-family:ui-monospace,Menlo,monospace;font-size:12px">' + esc(x) + '</span>'; }).join(', ') + '</div>';
    } else m += '<div><b>Chain:</b> ' + esc(r.chain || 'unknown') + ' · no blockchain data</div>';
    m += '<div><b>Sanctions (OFAC):</b> ' + (r.sanctions.checked ? (r.sanctions.hit ? 'MATCH' : 'no match (' + r.sanctions.listSize + ' addresses checked)') : 'not checked') + '</div>';
    var CK = { ok: '✅', warn: '⚠️', bad: '⛔', na: '➖' };
    var list = (r.checks || []).map(function (c) { return '<div class="wc-ck"><b>' + (CK[c.status] || '•') + '</b><span>' + esc(c.name) + '</span><em>' + esc(c.detail) + '</em></div>'; }).join('');
    box.className = 'wc-box wc-' + r.verdict;
    box.innerHTML = '<div class="wc-v"><i></i>' + esc(VT[r.verdict] || r.verdict) + ' <span style="opacity:.6;font-weight:600">· score ' + r.score + '/100</span></div>' + (r.summary ? '<div style="margin:0 0 8px;font-weight:600">' + esc(r.summary) + '</div>' : '') + (list ? '<div class="wc-cks">' + list + '</div>' : '') +
      (r.flags.length ? r.flags.map(function (f) { return '<div class="wc-f"><b>' + (IC[f.lvl] || '•') + '</b><span>' + esc(f.text) + '</span></div>'; }).join('') : '<div class="wc-f"><b>✅</b><span>No red flags found by the automatic checks.</span></div>') +
      '<div class="wc-meta">' + m + '</div><div class="wc-note">' + esc(r.note) + (r.paid ? '' : ' Origin is limited to the first transactions; exchange/mixer labels need a paid AML provider.') + '</div>' +
      '<div class="wc-act">' + (r.explorer ? '<a href="' + esc(r.explorer) + '" target="_blank" rel="noopener">Open in explorer ↗</a>' : '') +
      '<button type="button" class="wc-red" data-bl="1">Add to blacklist</button></div>';
    var b = box.querySelector('[data-bl]');
    if (b) b.onclick = function () {
      var note = prompt('Why is this address blocked? (visible to staff only)', ''); if (note === null) return;
      b.disabled = true; api('wcBlockAdd', { address: addr, note: note }).then(function (x) { b.textContent = x && x.ok ? 'Blacklisted ✓' : 'Failed'; });
    };
  }
  var C = {};
  function enhance(card) {
    if (card.__wc || !card.querySelector('.awd-details')) return;
    var addr = rowVal(card, 'Address'); if (!addr) return; card.__wc = 1;
    var net = rowVal(card, 'Network'), mail = (card.querySelector('.admin-client-email') || {}).textContent || '';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'wc-btn'; btn.textContent = '🛡 Check wallet (AML)';
    var box = document.createElement('div'); box.style.display = 'none';
    btn.onclick = function () {
      btn.disabled = true; btn.textContent = 'Checking…'; box.style.display = 'block'; box.className = 'wc-box'; box.textContent = 'Checking sanctions lists and the blockchain…';
      api('walletCheck', { address: addr, network: net, userEmail: mail.trim() }).then(function (r) {
        btn.disabled = false; btn.textContent = '🛡 Check again';
        if (!r || !r.ok) { box.textContent = (r && r.error) || 'The check failed. Please try again.'; return; }
        C[addr] = r; render(box, r, addr, net, mail);
      }).catch(function () { btn.disabled = false; btn.textContent = '🛡 Check wallet (AML)'; box.textContent = 'No connection. Please try again.'; });
    };
    if (C[addr]) { box.style.display = 'block'; render(box, C[addr], addr, net, mail); btn.textContent = '🛡 Check again'; }
    var d = card.querySelector('.awd-details'); d.parentNode.insertBefore(btn, d.nextSibling); btn.parentNode.insertBefore(box, btn.nextSibling);
  }

  /* ---------- standalone checker: paste any wallet, see the verdict ---------- */
  function panel() {
    var l = document.getElementById('adminWithdrawalsList'); if (!l || document.getElementById('wcPanel')) return;
    var d = document.createElement('div'); d.id = 'wcPanel'; d.className = 'wc-panel admin-client-card';
    d.innerHTML = '<div style="font-weight:800;font-size:15px">🛡 Wallet checker</div><div style="opacity:.7;font-size:12px;margin-top:2px">Paste any crypto address to see if it is safe: sanctions, scam databases, history, reuse by other clients.</div>' +
      '<div class="wc-in"><input id="wcIn" placeholder="Paste wallet address" autocomplete="off" spellcheck="false"><select id="wcNet"><option value="">Network: auto</option><option>BTC</option><option>ERC20</option><option>TRC20</option><option>BEP20</option><option>POLYGON</option><option>ARBITRUM</option><option>BASE</option><option>SOL</option><option>LTC</option><option>XRP</option></select><button type="button" class="wc-btn" id="wcGo" style="margin:0">Check</button></div>' +
      '<div id="wcOut" style="display:none"></div><details class="wc-bl" id="wcBl"><summary style="cursor:pointer;opacity:.8">Your blacklist</summary><div id="wcBlList">Loading…</div></details>';
    l.parentNode.insertBefore(d, l);
    var inp = d.querySelector('#wcIn'), out = d.querySelector('#wcOut'), go = d.querySelector('#wcGo');
    function run() {
      var a = inp.value.trim(); if (!a) { inp.focus(); return; }
      go.disabled = true; go.textContent = 'Checking…'; out.style.display = 'block'; out.className = 'wc-box'; out.textContent = 'Checking sanctions lists, scam databases and the blockchain…';
      api('walletCheck', { address: a, network: d.querySelector('#wcNet').value }).then(function (r) {
        go.disabled = false; go.textContent = 'Check';
        if (!r || !r.ok) { out.textContent = (r && r.error) || 'The check failed. Please try again.'; return; }
        render(out, r, r.address, r.network, ''); loadBl();
      }).catch(function () { go.disabled = false; go.textContent = 'Check'; out.textContent = 'No connection. Please try again.'; });
    }
    go.onclick = run; inp.onkeydown = function (e) { if (e.key === 'Enter') run(); };
    function loadBl() {
      api('wcBlockList').then(function (r) {
        var el = d.querySelector('#wcBlList'); if (!r || !r.ok) { el.textContent = 'Could not load.'; return; }
        d.querySelector('#wcBl summary').textContent = 'Your blacklist (' + r.list.length + ')';
        el.innerHTML = r.list.length ? r.list.slice().reverse().map(function (x) { return '<div><span style="flex:1"><b>' + esc(x.a) + '</b>' + (x.note ? ' — ' + esc(x.note) : '') + '</span><button type="button" data-rm="' + esc(x.a) + '">Remove</button></div>'; }).join('') : 'Empty.';
        el.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { b.disabled = true; api('wcBlockRemove', { address: b.getAttribute('data-rm') }).then(loadBl); }; });
      });
    }
    loadBl();
  }
  function scan() { panel(); var l = document.getElementById('adminWithdrawalsList'); if (!l) return; l.querySelectorAll('.admin-client-card').forEach(enhance); }
  var t; function later() { clearTimeout(t); t = setTimeout(scan, 150); }
  function boot() {
    var l = document.getElementById('adminWithdrawalsList');
    if (!l) return setTimeout(boot, 1500);
    new MutationObserver(later).observe(l, { childList: true, subtree: false }); scan();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
