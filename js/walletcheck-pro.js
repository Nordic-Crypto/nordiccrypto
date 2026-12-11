/* NordicCrypto walletcheck-pro.js v3 — wallet screening report for crypto withdrawals (admin) */
(function () {
  'use strict';
  var W = function () { try { return window.WORKER_URL || (typeof WORKER_URL !== 'undefined' ? WORKER_URL : ''); } catch (e) { return ''; } };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var css = [
    '.wc-btn{margin:10px 0 0;min-height:40px;padding:0 16px;border-radius:12px;border:1px solid rgba(56,189,248,.45);background:rgba(56,189,248,.12);color:#38bdf8;font:700 13px inherit;cursor:pointer}.wc-btn:disabled{opacity:.6;cursor:default}',
    '.wc-chip{display:inline-flex;align-items:center;gap:6px;margin:10px 8px 0 0;padding:6px 12px;border-radius:999px;font:700 12px inherit;border:1px solid rgba(148,163,184,.4)}.wc-chip i{width:9px;height:9px;border-radius:50%;background:#94a3b8;display:inline-block}',
    '.wc-chip.low{border-color:rgba(52,211,153,.6);color:#34d399}.wc-chip.low i{background:#34d399}.wc-chip.medium{border-color:rgba(251,191,36,.6);color:#fbbf24}.wc-chip.medium i{background:#fbbf24}.wc-chip.high,.wc-chip.blocked{border-color:rgba(248,113,113,.7);color:#f87171}.wc-chip.high i,.wc-chip.blocked i{background:#f87171}',
    '.wc-rep{margin:10px 0 0;border-radius:16px;border:1px solid rgba(148,163,184,.3);background:rgba(148,163,184,.07);overflow:hidden;font-size:13px;line-height:1.5;text-align:left}',
    '.wc-top{display:flex;gap:14px;align-items:center;padding:14px 16px}.wc-g{flex:none;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--wcc) calc(var(--wcs)*1%),rgba(148,163,184,.25) 0)}.wc-g span{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;background:#0f131c;font:800 16px inherit;color:var(--wcc)}',
    'html[data-theme="light"] .wc-g span{background:#fff}',
    '.wc-h{font-weight:800;font-size:16px}.wc-rec{margin-top:2px;opacity:.85}',
    '.wc-rep.low{--wcc:#34d399;border-color:rgba(52,211,153,.55)}.wc-rep.medium{--wcc:#fbbf24;border-color:rgba(251,191,36,.6)}.wc-rep.high,.wc-rep.blocked{--wcc:#f87171;border-color:rgba(248,113,113,.7);background:rgba(248,113,113,.07)}.wc-rep.unknown{--wcc:#94a3b8}',
    '.wc-sec{padding:12px 16px;border-top:1px solid rgba(148,163,184,.2)}.wc-sec h4{margin:0 0 8px;font:800 11px inherit;letter-spacing:.08em;text-transform:uppercase;opacity:.65}',
    '.wc-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.wc-facts div{padding:8px 10px;border-radius:10px;background:rgba(148,163,184,.1)}.wc-facts small{display:block;opacity:.6;font-size:11px}.wc-facts b{font-size:13px;word-break:break-word}',
    '.wc-ck{display:flex;gap:8px;align-items:baseline;padding:5px 0}.wc-ck b{flex:none;width:20px}.wc-ck span{flex:1}.wc-ck em{opacity:.65;font-style:normal;font-size:12px;text-align:right;max-width:45%;word-break:break-word}',
    '.wc-src{padding:9px 0;border-top:1px solid rgba(148,163,184,.15)}.wc-src:first-of-type{border:0}.wc-src code{font:12px ui-monospace,Menlo,monospace;word-break:break-all}.wc-tag{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;font-size:11px;background:rgba(148,163,184,.18)}.wc-tag.bad{background:rgba(248,113,113,.2);color:#f87171}',
    '.wc-note{padding:10px 16px;font-size:11px;opacity:.6;border-top:1px solid rgba(148,163,184,.2)}',
    '.wc-act{display:flex;flex-wrap:wrap;gap:8px;padding:12px 16px;border-top:1px solid rgba(148,163,184,.2)}.wc-act button,.wc-act a{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid rgba(148,163,184,.4);background:transparent;color:inherit;font:600 12px inherit;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}.wc-act .wc-red{border-color:rgba(248,113,113,.6);color:#f87171}',
    '.wc-panel{margin:0 0 16px}.wc-in{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.wc-in input,.wc-in select{min-height:42px;border-radius:10px;border:1px solid rgba(148,163,184,.4);background:rgba(148,163,184,.08);color:inherit;padding:0 12px;font:inherit;font-size:13px}.wc-in input{flex:1 1 260px;min-width:0;font-family:ui-monospace,Menlo,monospace}',
    '.wc-bl{margin-top:10px;font-size:12px}.wc-bl div{display:flex;gap:8px;align-items:center;padding:5px 0;border-top:1px solid rgba(148,163,184,.2);word-break:break-all}.wc-bl button{flex:none;border:0;background:none;color:#f87171;cursor:pointer;font-weight:700}'
  ].join('');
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
  function ago(ts) { if (!ts) return '—'; var d = Math.floor((Date.now() - ts) / 86400000); return new Date(ts).toISOString().slice(0, 10) + ' (' + (d < 1 ? 'today' : d < 60 ? d + ' d ago' : d < 700 ? Math.round(d / 30) + ' mo ago' : (d / 365).toFixed(1) + ' yr ago') + ')'; }
  function short(a) { a = String(a || ''); return a.length > 22 ? a.slice(0, 10) + '…' + a.slice(-8) : a; }
  function num(n, d) { return n == null ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: d == null ? 6 : d }); }
  var HEAD = { low: ['✅', 'Low risk', 'Looks safe to send. Normal precautions still apply.'], medium: ['👀', 'Medium risk', 'Review manually before sending. Ask the client who owns this wallet.'], high: ['⛔', 'High risk', 'Do not send until the client and the address are verified.'], blocked: ['🚫', 'BLOCKED', 'Do not send. Reject the withdrawal and keep the evidence.'], unknown: ['❔', 'Not verified', 'The databases did not answer. Press Check again in a minute.'] };
  var CK = { ok: '✅', warn: '⚠️', bad: '⛔', na: '➖' };

  function report(r) {
    var o = r.onchain || {}, h = HEAD[r.verdict] || HEAD.unknown, g = r.origin;
    var facts = '<div><small>Network</small><b>' + esc(r.chain || '—') + (r.network ? ' · ' + esc(r.network) : '') + '</b></div>' +
      '<div><small>First activity</small><b>' + esc(ago(o.firstTs || o.createdTs)) + '</b></div>' +
      '<div><small>Last activity</small><b>' + esc(ago(o.lastTs)) + '</b></div>' +
      '<div><small>Transactions</small><b>' + esc(o.txCount == null ? '—' : o.txCount) + '</b></div>' +
      '<div><small>Total received</small><b>' + (o.received != null ? esc(num(o.received)) + ' ' + esc(o.unit || '') : '—') + '</b></div>' +
      '<div><small>Balance now</small><b>' + (o.balance != null ? esc(num(o.balance)) + ' ' + esc(o.unit || '') + (o.usdt != null ? ' · ' + esc(num(o.usdt, 2)) + ' USDT' : '') : '—') + '</b></div>';
    var chk = (r.checks || []).map(function (c) { return '<div class="wc-ck"><b>' + (CK[c.status] || '•') + '</b><span>' + esc(c.name) + '</span><em>' + esc(c.detail) + '</em></div>'; }).join('');
    var org = '';
    if (g && g.items && g.items.length) {
      org = '<div class="wc-sec"><h4>Where the money came from</h4><div style="margin-bottom:6px;font-weight:600">' + esc(g.summary) + '</div>' + g.items.map(function (x) {
        var bad = x.flags && x.flags.length;
        return '<div class="wc-src"><code>' + esc(x.addr) + '</code> <span class="wc-tag' + (bad ? ' bad' : '') + '">' + esc(bad ? x.flags.join(', ') : (x.tag || 'address')) + '</span><div style="opacity:.75">' + esc(num(x.amount, 4)) + ' ' + esc(x.unit || '') + ' sent to this wallet' + (x.txCount != null ? ' · ' + esc(x.txCount) + ' tx' : '') + (bad && x.tag ? ' · ' + esc(x.tag) : '') + '</div>' +
          (x.hop2 && x.hop2.length ? '<div style="color:#fbbf24;margin-top:3px">↳ 2 steps back: ' + x.hop2.map(function (z) { return esc(short(z.addr)) + ' (' + esc(z.flags.join(', ')) + ')'; }).join('; ') + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    } else org = '<div class="wc-sec"><h4>Where the money came from</h4><div style="opacity:.75">No incoming transfers could be traced (new or empty wallet, or no blockchain data). A wallet itself has no country: the blockchain only shows who sent it money.</div></div>';
    var flags = (r.flags || []).filter(function (f) { return f.lvl === 'bad' || f.lvl === 'warn'; });
    return '<div class="wc-rep ' + esc(r.verdict) + '"><div class="wc-top"><div class="wc-g" style="--wcs:' + (r.verdict === 'unknown' ? 0 : r.score) + '"><span>' + (r.verdict === 'unknown' ? '?' : r.score) + '</span></div><div><div class="wc-h">' + h[0] + ' ' + esc(h[1]) + '</div><div class="wc-rec"><b>' + esc(h[2]) + '</b></div><div style="opacity:.75;margin-top:2px">' + esc(r.summary || '') + '</div></div></div>' +
      (flags.length ? '<div class="wc-sec"><h4>Warnings</h4>' + flags.map(function (f) { return '<div class="wc-ck"><b>' + (CK[f.lvl] || '•') + '</b><span>' + esc(f.text) + '</span></div>'; }).join('') + '</div>' : '') +
      '<div class="wc-sec"><h4>Wallet facts</h4><div class="wc-facts">' + facts + '</div></div>' + org +
      '<div class="wc-sec"><h4>Checks</h4>' + chk + '</div>' +
      '<div class="wc-act">' + (r.explorer ? '<a href="' + esc(r.explorer) + '" target="_blank" rel="noopener">Open in explorer ↗</a>' : '') + '<button type="button" data-copy="1">Copy report</button><button type="button" class="wc-red" data-bl="1">Add to blacklist</button></div>' +
      '<div class="wc-note">' + esc(r.note || '') + (r.cached ? ' · result from ' + esc(ago(r.cached).replace(/ \(.*/, '')) + ' cache' : '') + (r.paid ? '' : ' · Exchange and mixer labels need a paid AML provider; here they are estimated from activity.') + '</div></div>';
  }
  function text(r) {
    var L = ['Wallet check: ' + r.address, 'Verdict: ' + r.verdict.toUpperCase() + ' (score ' + r.score + '/100)', r.summary || ''];
    (r.checks || []).forEach(function (c) { L.push('- ' + c.name + ': ' + c.status + (c.detail ? ' (' + c.detail + ')' : '')); });
    if (r.origin && r.origin.items) { L.push('Funding sources:'); r.origin.items.forEach(function (x) { L.push('- ' + x.addr + ' ' + num(x.amount, 4) + ' ' + (x.unit || '') + ' ' + (x.flags && x.flags.length ? '[' + x.flags.join(', ') + ']' : (x.tag || ''))); }); }
    return L.join('\n');
  }
  function mount(box, r) {
    box.innerHTML = report(r);
    var b = box.querySelector('[data-bl]'), c = box.querySelector('[data-copy]');
    if (b) b.onclick = function () { var note = prompt('Why is this address blocked? (visible to staff only)', ''); if (note === null) return; b.disabled = true; api('wcBlockAdd', { address: r.address, note: note }).then(function (x) { b.textContent = x && x.ok ? 'Blacklisted ✓' : 'Failed'; }); };
    if (c) c.onclick = function () { try { navigator.clipboard.writeText(text(r)); c.textContent = 'Copied ✓'; } catch (e) { c.textContent = 'Copy failed'; } };
  }

  var C = {};
  var queue = Promise.resolve();
  function check(address, network, mail, force) {
    return api('walletCheck', { address: address, network: network, userEmail: mail, force: force ? 1 : 0 });
  }
  function enhance(card) {
    if (card.__wc || !card.querySelector('.awd-details')) return;
    var addr = rowVal(card, 'Address'); if (!addr) return; card.__wc = 1;
    var net = rowVal(card, 'Network'), mail = ((card.querySelector('.admin-client-email') || {}).textContent || '').trim(), pending = card.getAttribute('data-st') === 'pending', key = addr + '|' + net;
    var d = card.querySelector('.awd-details');
    var chip = document.createElement('span'); chip.className = 'wc-chip'; chip.style.display = 'none';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'wc-btn'; btn.textContent = '🛡 Check wallet (AML)';
    var box = document.createElement('div');
    d.parentNode.insertBefore(btn, d.nextSibling); d.parentNode.insertBefore(box, btn.nextSibling); btn.parentNode.insertBefore(chip, btn);
    function show(r) { C[key] = r; chip.style.display = 'inline-flex'; chip.className = 'wc-chip ' + r.verdict; chip.innerHTML = '<i></i>' + esc((HEAD[r.verdict] || HEAD.unknown)[1]) + ' · ' + (r.verdict === 'unknown' ? '?' : r.score + '/100'); mount(box, r); box.firstChild && (box.firstChild.style.display = card.__open ? '' : 'none'); }
    function run(force, open) {
      btn.disabled = true; btn.textContent = 'Checking…'; if (open) { card.__open = true; box.innerHTML = '<div class="wc-rep"><div class="wc-sec">Checking sanctions lists, scam databases and tracing the money…</div></div>'; }
      return check(addr, net, mail, force).then(function (r) {
        btn.disabled = false; btn.textContent = '🛡 Check again';
        if (!r || !r.ok) { box.innerHTML = '<div class="wc-rep"><div class="wc-sec">' + esc((r && r.error) || 'The check failed.') + '</div></div>'; return; }
        show(r);
      }).catch(function () { btn.disabled = false; btn.textContent = '🛡 Check wallet (AML)'; box.innerHTML = '<div class="wc-rep"><div class="wc-sec">No connection.</div></div>'; });
    }
    btn.onclick = function () { if (C[key] && box.firstChild && card.__open && box.firstChild.style.display !== 'none' && !btn.__again) { btn.__again = 1; } card.__open = true; run(true, true); };
    var tog = document.createElement('button'); tog.type = 'button'; tog.className = 'wc-btn'; tog.style.cssText = 'margin-left:8px;display:none'; tog.textContent = 'Show / hide report';
    tog.onclick = function () { card.__open = !card.__open; if (box.firstChild) box.firstChild.style.display = card.__open ? '' : 'none'; };
    btn.parentNode.insertBefore(tog, btn.nextSibling);
    if (C[key]) { show(C[key]); btn.textContent = '🛡 Check again'; tog.style.display = ''; }
    else if (pending) { queue = queue.then(function () { return run(false, false).then(function () { tog.style.display = ''; }); }); }   /* pending requests are screened automatically, one at a time */
  }

  /* ---------- standalone checker: paste any wallet, see the verdict ---------- */
  function panel() {
    var l = document.getElementById('adminWithdrawalsList'); if (!l || document.getElementById('wcPanel')) return;
    var d = document.createElement('div'); d.id = 'wcPanel'; d.className = 'wc-panel admin-client-card';
    d.innerHTML = '<div style="font-weight:800;font-size:15px">🛡 Wallet checker</div><div style="opacity:.7;font-size:12px;margin-top:2px">Paste any crypto address: sanctions, scam databases, wallet history, who funded it, reuse by other clients. New withdrawal requests are screened automatically.</div>' +
      '<div class="wc-in"><input id="wcIn" placeholder="Paste wallet address" autocomplete="off" spellcheck="false"><select id="wcNet"><option value="">Network: auto</option><option>BTC</option><option>ERC20</option><option>TRC20</option><option>BEP20</option><option>POLYGON</option><option>ARBITRUM</option><option>BASE</option><option>SOL</option><option>LTC</option><option>XRP</option></select><button type="button" class="wc-btn" id="wcGo" style="margin:0">Check</button></div>' +
      '<div id="wcOut"></div><details class="wc-bl" id="wcBl"><summary style="cursor:pointer;opacity:.8">Your blacklist</summary><div id="wcBlList">Loading…</div></details>';
    l.parentNode.insertBefore(d, l);
    var inp = d.querySelector('#wcIn'), out = d.querySelector('#wcOut'), go = d.querySelector('#wcGo');
    function run() {
      var a = inp.value.trim(); if (!a) { inp.focus(); return; }
      go.disabled = true; go.textContent = 'Checking…'; out.innerHTML = '<div class="wc-rep"><div class="wc-sec">Checking sanctions lists, scam databases and tracing the money…</div></div>';
      api('walletCheck', { address: a, network: d.querySelector('#wcNet').value, force: 1 }).then(function (r) {
        go.disabled = false; go.textContent = 'Check';
        if (!r || !r.ok) { out.innerHTML = '<div class="wc-rep"><div class="wc-sec">' + esc((r && r.error) || 'The check failed.') + '</div></div>'; return; }
        mount(out, r); loadBl();
      }).catch(function () { go.disabled = false; go.textContent = 'Check'; out.innerHTML = '<div class="wc-rep"><div class="wc-sec">No connection.</div></div>'; });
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
