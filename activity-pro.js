/* NordicCrypto — activity-pro.js
   Luxury "Recent transactions" for the exchange dashboard: every operation (incl. deposits/withdrawals under review),
   filters, tap-to-expand details with actions, live refresh without flicker. */
(function () {
  'use strict';
  if (window.NCAct) return;
  var F = 'all', OPEN = '', box = null, wired = false;
  function S() { return window.st || {}; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { try { if (typeof window.fmtCurrency === 'function') return window.fmtCurrency(n); } catch (e) {} return '$' + Number(n).toFixed(2); }
  function ago(ts) { try { if (typeof window.timeAgo === 'function' && ts) return window.timeAgo(ts); } catch (e) {} return ts ? new Date(ts).toLocaleString('en-GB') : ''; }
  function full(ts) { if (!ts) return '—'; var d = new Date(ts); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
  var P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  function ic(p, n) { return '<svg width="' + (n || 18) + '" height="' + (n || 18) + '" viewBox="0 0 24 24" ' + P + '>' + p + '</svg>'; }
  var IC = {
    inn: '<path d="M17 7 7 17M7 7v10h10"/>', out: '<path d="M7 17 17 7M7 7h10v10"/>', swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    chev: '<path d="m9 6 6 6-6 6"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    help: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>'
  };
  function list() {
    var a = [];
    try { if (window.NCTX && window.NCTX.all) a = window.NCTX.all(); } catch (e) {}
    if (!a.length) a = (S().txs || []).filter(function (t) { return t && t.ts; });
    return a.filter(function (t) { return t; });
  }
  function dirOf(t) {
    var d = String(t.desc || '').toLowerCase(), a = Number(t.amt) || 0, ty = String(t.type || '');
    if (/\b(buy|sell|swap|convert|exchange)\b/.test(d) || ty === 'trade') return 'swap';
    if (ty === 'bonus' || /bonus|reward|cashback|referral/.test(d)) return 'gift';
    if (t.isWithdrawal || /withdraw/.test(d) || a < 0) return 'out';
    return 'in';
  }
  function title(t) {
    var d = String(t.desc || 'Transaction'), m = /^Crypto deposit\s+—\s+([\d.]+)\s+([A-Z]{2,6})/.exec(d);
    if (m) return 'Crypto received · ' + parseFloat(m[1]) + ' ' + m[2];
    if (/^Deposit via /.test(d)) return d.replace(/^Deposit via /, 'Deposit · ');
    if (/^Withdrawal via /.test(d)) return d.replace(/^Withdrawal via /, 'Withdrawal · ');
    return d;
  }
  function stc(s) { return s === 'Completed' ? 'ok' : (/reject|fail|cancel/i.test(s || '') ? 'bad' : 'wait'); }
  function stTxt(s) { s = s || 'Completed'; return s === 'Under Review' ? 'Under review' : s; }
  function keyOf(t, i) { return (t.ts || 0) + '|' + (t.hash || t.wdId || '') + '|' + (t.desc || '') + '|' + i; }
  function typeLbl(t) { try { return window.NCTX.info(t).label; } catch (e) { return 'Transaction'; } }
  function amtHtml(t) {
    var a = Number(t.amt) || 0, c = t.coin || t.symbol, ca = Number(t.coinAmt) || Number(t.crypto) || 0;
    if (c && !a && ca) {
      var s = S(), px = Number(t.px) || Number(c === 'BTC' ? s.btcP : c === 'ETH' ? s.ethP : 0) || 0, up = ca > 0, f = Math.abs(ca) * px;
      var ct = (up ? '+' : '−') + Math.abs(ca).toFixed(8).replace(/0+$/, '').replace(/\.$/, '') + ' ' + c;
      return '<span class="dpa-amt dp-sens ' + (up ? 'up' : 'dn') + '">' + (f ? (up ? '+' : '−') + esc(money(f)) + '<small>' + esc(ct) + '</small>' : esc(ct)) + '</span>';
    }
    var up2 = a >= 0, cc = t.crypto || ca;
    return '<span class="dpa-amt dp-sens ' + (up2 ? 'up' : 'dn') + '">' + (a === 0 ? '—' : (up2 ? '+' : '−') + esc(money(Math.abs(a)))) + (cc && (t.symbol || c) ? '<small>' + esc(parseFloat(Number(cc).toFixed(8)) + ' ' + (t.symbol || c)) + '</small>' : '') + '</span>';
  }
  function detail(t, key) {
    var rows = [['Type', typeLbl(t)], ['Status', stTxt(t.status)], ['Date', full(t.ts)]];
    var ref = t.hash || t.txHash || t.ref || (t.wdId ? String(t.wdId) : '');
    if (ref) rows.push(['Reference', '<code title="' + esc(ref) + '">' + esc(ref.length > 20 ? ref.slice(0, 10) + '…' + ref.slice(-8) : ref) + '</code>']);
    var note = '';
    if (t.status === 'Under Review') note = t.isWithdrawal ? 'Your withdrawal is being reviewed. Funds stay on your account until it is approved.' : 'Your deposit is being checked. It will be credited as soon as it is confirmed.';
    else if (/reject/i.test(t.status || '')) note = t.reason ? 'Reason: ' + t.reason : 'This operation was declined. Contact support if you need help.';
    return '<div class="dpa-more"><div class="dpa-grid">' + rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + (r[0] === 'Reference' ? r[1] : esc(r[1])) + '</b></div>'; }).join('') + '</div>' +
      (note ? '<div class="dpa-note ' + stc(t.status) + '">' + ic(IC.clock, 15) + '<span>' + esc(note) + '</span></div>' : '') +
      '<div class="dpa-btns"><button type="button" data-act="det" data-k="' + esc(key) + '">' + ic(IC.doc, 15) + '<span>Full details</span></button>' +
      (ref ? '<button type="button" data-act="copy" data-ref="' + esc(ref) + '">' + ic(IC.copy, 15) + '<span>Copy reference</span></button>' : '') +
      (t.status !== 'Completed' ? '<button type="button" data-act="help">' + ic(IC.help, 15) + '<span>Contact support</span></button>' : '') + '</div></div>';
  }
  function html() {
    var all = list(), now = Date.now();
    var cnt = { all: all.length, in: 0, out: 0, wait: 0 };
    all.forEach(function (t) { var d = dirOf(t); if (d === 'in' || d === 'gift') cnt.in++; if (d === 'out') cnt.out++; if (t.status === 'Under Review' || t.status === 'Processing') cnt.wait++; });
    var tabs = [['all', 'All'], ['in', 'Money in'], ['out', 'Money out'], ['wait', 'Pending']].map(function (x) {
      return '<button type="button" class="' + (F === x[0] ? 'on' : '') + '" data-f="' + x[0] + '">' + x[1] + (cnt[x[0]] ? '<i>' + cnt[x[0]] + '</i>' : '') + '</button>';
    }).join('');
    var shown = all.map(function (t, i) { return { t: t, k: keyOf(t, i) }; }).filter(function (o) {
      var d = dirOf(o.t); return F === 'all' || (F === 'in' && (d === 'in' || d === 'gift')) || (F === 'out' && d === 'out') || (F === 'wait' && (o.t.status === 'Under Review' || o.t.status === 'Processing'));
    }).slice(0, 6);
    var rows = shown.length ? shown.map(function (o) {
      var t = o.t, d = dirOf(o.t), open = OPEN === o.k, fresh = t.ts && now - t.ts < 120000;
      return '<div class="dpa-row' + (open ? ' open' : '') + '" data-k="' + esc(o.k) + '"><button type="button" class="dpa-main" data-row="' + esc(o.k) + '" aria-expanded="' + open + '">' +
        '<span class="dpa-ic ' + d + '">' + ic(IC[d === 'in' ? 'inn' : d], 18) + '</span>' +
        '<span class="dpa-tt"><b><span class="dpa-t">' + esc(title(t)) + '</span></b><em>' + (fresh ? '<u>New</u> ' : '') + esc(ago(t.ts)) + '<span class="dpa-ty"> · ' + esc(typeLbl(t)) + '</span><span class="dpa-sm ' + stc(t.status) + '"> · ' + esc(stTxt(t.status)) + '</span></em></span>' +
        '<span class="dpa-st ' + stc(t.status) + '">' + esc(stTxt(t.status)) + '</span>' + amtHtml(t) + '<span class="dpa-chev">' + ic(IC.chev, 16) + '</span></button>' + (open ? detail(t, o.k) : '') + '</div>';
    }).join('') : '<div class="dpa-empty">' + ic(IC.inbox, 28) + '<b>' + (F === 'all' ? 'No transactions yet' : 'Nothing here') + '</b><span>' + (F === 'all' ? 'Your deposits and trades will appear here.' : 'No operations match this filter.') + '</span></div>';
    return '<div class="dpa-tabs" role="tablist">' + tabs + '</div><div class="dpa-list">' + rows + '</div>';
  }
  function paint(b) {
    box = b || box || document.getElementById('dpAct'); if (!box) return;
    wire(box);
    var h = html();
    if (box.__h !== h) { box.__h = h; box.innerHTML = h; }
  }
  function byKey(k) { var a = list(); for (var i = 0; i < a.length; i++) if (keyOf(a[i], i) === k) return a[i]; return null; }
  function wire(b) {
    if (b.__dpa) return; b.__dpa = 1;
    b.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-f],[data-row],[data-act]') : null; if (!t) return;
      e.stopPropagation();
      if (t.hasAttribute('data-f')) { F = t.getAttribute('data-f'); OPEN = ''; b.__h = null; paint(); return; }
      if (t.hasAttribute('data-row')) { var k = t.getAttribute('data-row'), tx0 = byKey(k); if (tx0 && typeof window.openTxDetails === 'function') { window.openTxDetails(tx0); return; } OPEN = OPEN === k ? '' : k; b.__h = null; paint(); return; }
      var a = t.getAttribute('data-act');
      if (a === 'det') { var tx = byKey(t.getAttribute('data-k')); if (tx && window.openTxDetails) window.openTxDetails(tx); }
      else if (a === 'copy') { var r = t.getAttribute('data-ref'); try { navigator.clipboard.writeText(r).then(function () { if (window.toast) window.toast('Copied'); }); } catch (x) {} }
      else if (a === 'help') { try { if (typeof window.toggleChat === 'function') { var c = document.getElementById('chatWindow') || document.getElementById('chatBox'); if (!c || !/open|on|show/.test(c.className)) window.toggleChat(); } else { var cb = document.getElementById('chatToggle'); if (cb) cb.click(); } } catch (x) {} }
    }, true);
  }
  /* refresh right after any deposit / withdrawal flow re-renders the old list */
  function hook() {
    var o = window.renderRecentTx;
    if (typeof o === 'function' && !o.__act) { var w = function () { var r; try { r = o.apply(this, arguments); } catch (e) {} try { if (document.getElementById('dpAct')) paint(); } catch (e2) {} return r; }; w.__act = 1; window.renderRecentTx = w; }
  }
  window.NCAct = { paint: paint };
  hook(); setTimeout(hook, 1500); setInterval(function () { hook(); if (document.getElementById('dpAct') && document.visibilityState !== 'hidden') paint(); }, 4000);
})();
