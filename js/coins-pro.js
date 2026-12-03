/* ============================================================
   NORDIC CRYPTO — COINS PRO v1
   One registry for every coin a client can deposit:
   BTC, ETH, USDT, SOL, BNB, XRP, TRX, LTC, DOGE, ADA, BCH, TON
   - NCCoins.addr(sym, network)  -> the client's deposit address for that coin / network
   - window.getDepositWallet(coin, network) now understands all coins (BTC / ETH behave as before)
   - Admin: "Deposit address" window with a field for every coin, live validation,
     saved through setCryptoAddress (needs the new worker.js).
   USDT can arrive on several networks: ERC-20 -> ETH address, TRC-20 -> TRX address,
   BEP-20 -> BNB address (falls back to the ETH address, same format), Solana -> SOL address.
   ============================================================ */
(function () {
  'use strict';
  if (window.NCCoins) return;

  var ADDR_KEYS = [
    { k: 'btc', l: 'BTC · Bitcoin', ph: 'bc1q… or 1…', re: /^(bc1[a-z0-9]{20,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,39})$/ },
    { k: 'eth', l: 'ETH · Ethereum / ERC-20 tokens', ph: '0x…', re: /^0x[0-9a-fA-F]{40}$/ },
    { k: 'sol', l: 'SOL · Solana', ph: 'Base58 address', re: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/ },
    { k: 'bnb', l: 'BNB · BNB Chain (BEP-20)', ph: '0x… (empty = use ETH address)', re: /^0x[0-9a-fA-F]{40}$/ },
    { k: 'trx', l: 'TRX · TRON / USDT TRC-20', ph: 'T…', re: /^T[1-9A-HJ-NP-Za-km-z]{33}$/ },
    { k: 'xrp', l: 'XRP · XRP Ledger', ph: 'r…', re: /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/ },
    { k: 'ltc', l: 'LTC · Litecoin', ph: 'ltc1… or L…', re: /^(ltc1[a-z0-9]{20,70}|[LM3][a-km-zA-HJ-NP-Z1-9]{26,33})$/ },
    { k: 'doge', l: 'DOGE · Dogecoin', ph: 'D…', re: /^D[5-9A-HJ-NP-U][1-9A-HJ-NP-Za-km-z]{32}$/ },
    { k: 'ada', l: 'ADA · Cardano', ph: 'addr1…', re: /^(addr1[a-z0-9]{50,110}|(Ae2|DdzFF)[1-9A-HJ-NP-Za-km-z]{50,120})$/ },
    { k: 'bch', l: 'BCH · Bitcoin Cash', ph: 'bitcoincash:q… or 1…', re: /^((bitcoincash:)?[qp][a-z0-9]{41}|[13][a-km-zA-HJ-NP-Z1-9]{25,39})$/ },
    { k: 'ton', l: 'TON · Toncoin', ph: 'UQ… or EQ…', re: /^(EQ|UQ)[A-Za-z0-9_-]{46}$/ }
  ];

  var ERC = { id: 'erc20', l: 'Ethereum (ERC-20)', k: ['eth'] };
  var TRC = { id: 'trc20', l: 'TRON (TRC-20)', k: ['trx'] };
  var BEP = { id: 'bep20', l: 'BNB Chain (BEP-20)', k: ['bnb', 'eth'] };
  var SPL = { id: 'sol', l: 'Solana', k: ['sol'] };

  /* auto: the blockchain watcher credits it by itself; the others are credited by our team after the transfer is confirmed */
  var LIST = [
    { s: 'BTC', n: 'Bitcoin', c: '#f7931a', c2: '#ffb347', g: '₿', auto: true, chains: [{ id: 'btc', l: 'Bitcoin', k: ['btc'] }] },
    { s: 'ETH', n: 'Ethereum', c: '#627eea', c2: '#8fa4ff', g: 'Ξ', auto: true, chains: [ERC] },
    { s: 'USDT', n: 'Tether', c: '#26a17b', c2: '#5fe3b5', g: '₮', chains: [ERC, TRC, BEP, { id: 'sol', l: 'Solana (SPL)', k: ['sol'] }] },
    { s: 'USDC', n: 'USD Coin', c: '#2775ca', c2: '#6aa9f0', g: '$', chains: [ERC, { id: 'sol', l: 'Solana (SPL)', k: ['sol'] }, BEP] },
    { s: 'SOL', n: 'Solana', c: '#9945ff', c2: '#14f195', g: '◎', chains: [SPL] },
    { s: 'BNB', n: 'BNB', c: '#f3ba2f', c2: '#ffe08a', g: 'B', chains: [BEP] },
    { s: 'XRP', n: 'XRP', c: '#23292f', c2: '#5b6772', g: '✕', chains: [{ id: 'xrp', l: 'XRP Ledger', k: ['xrp'] }] },
    { s: 'TRX', n: 'TRON', c: '#eb0029', c2: '#ff6b81', g: 'T', chains: [TRC] },
    { s: 'LTC', n: 'Litecoin', c: '#345d9d', c2: '#7fa6e0', g: 'Ł', chains: [{ id: 'ltc', l: 'Litecoin', k: ['ltc'] }] },
    { s: 'DOGE', n: 'Dogecoin', c: '#c2a633', c2: '#f1d86b', g: 'Ð', chains: [{ id: 'doge', l: 'Dogecoin', k: ['doge'] }] },
    { s: 'ADA', n: 'Cardano', c: '#0d3a9a', c2: '#4f86e8', g: '₳', chains: [{ id: 'ada', l: 'Cardano', k: ['ada'] }] },
    { s: 'BCH', n: 'Bitcoin Cash', c: '#2f9a43', c2: '#8dc351', g: '₿', chains: [{ id: 'bch', l: 'Bitcoin Cash', k: ['bch'] }] },
    { s: 'TON', n: 'Toncoin', c: '#0098ea', c2: '#5cc8ff', g: '◈', chains: [{ id: 'ton', l: 'TON', k: ['ton'] }] }
  ];
  var BY = {}; LIST.forEach(function (x) { BY[x.s] = x; });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(i) { return document.getElementById(i); }

  function sym(c) { return String(c == null ? '' : c).trim().toUpperCase(); }
  function chains(c) { var x = BY[sym(c)]; return x ? x.chains : []; }
  function chain(c, net) { var cs = chains(c); for (var i = 0; i < cs.length; i++) { if (cs[i].id === net) return cs[i]; } return cs[0] || null; }

  function stored() {
    var out = {};
    try { var ca = window.st && window.st.cryptoAddress; if (ca && typeof ca === 'object') for (var k in ca) { if (typeof ca[k] === 'string' && ca[k]) out[k] = ca[k]; } } catch (e) {}
    try {
      var em = (window.adminViewingEmail || localStorage.getItem('user_email') || '').toLowerCase();
      var dw = (typeof DEPOSIT_WALLETS !== 'undefined' && DEPOSIT_WALLETS[em]) || null;
      if (dw) { if (!out.btc && dw.btc) out.btc = dw.btc; if (!out.eth && dw.eth) out.eth = dw.eth; }
    } catch (e) {}
    return out;
  }
  function addr(c, net) {
    var ch = chain(c, net); if (!ch) return '';
    var a = stored();
    for (var i = 0; i < ch.k.length; i++) { if (a[ch.k[i]]) return a[ch.k[i]]; }
    return '';
  }
  /* does the client have at least one deposit address of any coin? */
  function hasAny() { var a = stored(), k; for (k in a) { if (a[k]) return true; } return false; }
  /* coins that have an address ready (every network counts) */
  function ready() { return LIST.filter(function (x) { return x.chains.some(function (ch) { return !!addr(x.s, ch.id); }); }); }

  /* coin logos: the same artwork as the rest of the app for BTC / ETH / USDT / SOL / BNB, matching round marks for the others */
  var LOGO = {"BTC": "<svg viewBox=\"0 0 32 32\"><circle cx=\"16\" cy=\"16\" r=\"16\" fill=\"#f7931a\"/><path fill=\"#fff\" d=\"M22.3 14.15c.3-2-1.2-3.05-3.25-3.75l.65-2.65-1.6-.4-.65 2.6c-.4-.1-.85-.2-1.3-.3l.65-2.6-1.6-.4-.65 2.65c-.35-.1-.65-.15-1-.2v0l-2.2-.55-.4 1.7s1.2.3 1.2.3c.6.15.75.55.7.9l-.7 2.85c0 .05.05.05.1.1l-.1-.05-.9 4.05c-.1.25-.3.5-.75.4 0 0-1.2-.3-1.2-.3l-.8 1.85 2.1.5c.4.1.75.2 1.1.3l-.7 2.7 1.6.4.7-2.7c.4.1.85.2 1.3.3l-.7 2.7 1.6.4.7-2.7c2.7.5 4.7.3 5.55-2.1.7-2 0-3.1-1.5-3.85 1.1-.3 1.9-1 2.1-2.4zm-3.6 3.2c-.5 2-3.8.9-4.85.65l.85-3.5c1.1.3 4.5.8 4 2.85zm.5-3.2c-.45 1.85-3.2.9-4.1.7l.75-3.15c.85.2 3.75.6 3.35 2.45z\"/></svg>", "ETH": "<svg viewBox=\"0 0 32 32\"><circle cx=\"16\" cy=\"16\" r=\"16\" fill=\"#627eea\"/><path fill=\"#fff\" d=\"M16 3.8L8.2 16.1L16 20.4L23.8 16.1L16 3.8Z\" opacity=\".95\"/><path fill=\"#fff\" d=\"M16 3.8L8.2 16.1L16 13.4V3.8Z\" opacity=\".7\"/><path fill=\"#fff\" d=\"M8.2 17.7L16 28.2L23.8 17.7L16 22L8.2 17.7Z\" opacity=\".85\"/><path fill=\"#fff\" d=\"M16 22L23.8 17.7L16 15.1V22Z\" opacity=\".6\"/></svg>", "USDT": "<svg viewBox=\"0 0 32 32\"><circle cx=\"16\" cy=\"16\" r=\"16\" fill=\"#26a17b\"/><path fill=\"#fff\" d=\"M8.2 8.4h15.6v3.5h-5.7v2.3c3.8.2 6.6.95 6.6 1.85s-2.8 1.65-6.6 1.85v5.7h-3.8v-5.7c-3.8-.2-6.6-.95-6.6-1.85s2.8-1.65 6.6-1.85v-2.3H8.2V8.4zm8.05 8.7c-.3 0-.65 0-1 0h-.3c-2.9-.1-5.1-.65-5.1-1.3s2.2-1.2 5.1-1.3v1.9c.3 0 .65 0 1 0 .35 0 .7 0 1 0v-1.9c2.9.1 5.1.65 5.1 1.3s-2.2 1.2-5.1 1.3h-.3c-.35 0-.7 0-1 0v0z\"/></svg>", "SOL": "<svg viewBox=\"0 0 32 32\"><circle cx=\"16\" cy=\"16\" r=\"16\" fill=\"#0a0a14\"/><linearGradient id=\"solGrad\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"><stop offset=\"0%\" stop-color=\"#9945FF\"/><stop offset=\"50%\" stop-color=\"#14F195\"/><stop offset=\"100%\" stop-color=\"#00D1FF\"/></linearGradient><circle cx=\"16\" cy=\"16\" r=\"14\" fill=\"url(#solGrad)\"/><path fill=\"#fff\" d=\"M10.1 21.6h11.2c.2 0 .3.1.2.3l-1.9 1.9c-.1.1-.3.2-.5.2H7.9c-.2 0-.3-.1-.2-.3l1.9-1.9c.15-.1.35-.2.5-.2zm11.2-5H10.1c-.2 0-.3-.1-.2-.3l1.9-1.9c.1-.1.3-.2.5-.2h11.2c.2 0 .3.1.2.3l-1.9 1.9c-.1.1-.3.2-.5.2zm-11.2-5h11.2c.2 0 .3.1.2.3l-1.9 1.9c-.1.1-.3.2-.5.2H7.9c-.2 0-.3-.1-.2-.3l1.9-1.9c.15-.1.35-.2.5-.2z\"/></svg>", "BNB": "<svg viewBox=\"0 0 32 32\"><circle cx=\"16\" cy=\"16\" r=\"16\" fill=\"#f3ba2f\"/><path fill=\"#fff\" d=\"M12.4 12.4L16 8.8l3.6 3.6L16 16l-3.6-3.6zM7 17.8l3.6-3.6L14.2 17.8 10.6 21.4 7 17.8zm11.2 0L21.8 14.2l3.6 3.6-3.6 3.6-3.6-3.6zm-5.6 5.6L16 19.8l3.6 3.6L16 27 12.6 23.4zM16 13.4l2.6 2.6-2.6 2.6-2.6-2.6 2.6-2.6z\"/></svg>"};
  function wrap(inner, bg) { return '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="' + bg + '"/>' + inner + '</svg>'; }
  var ST = ' fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"';
  function glyph(t, size, dy, extra) { return '<text x="16" y="' + (16 + (dy || 5.6)) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="' + size + '" fill="#fff"' + (extra || '') + '>' + t + '</text>'; }
  function cardano() {
    var o = '<circle cx="16" cy="16" r="1.7" fill="#fff"/>', a, k;
    for (k = 0; k < 6; k++) { a = k * Math.PI / 3; o += '<circle cx="' + (16 + 5.2 * Math.cos(a)).toFixed(2) + '" cy="' + (16 + 5.2 * Math.sin(a)).toFixed(2) + '" r="1.15" fill="#fff"/>'; }
    for (k = 0; k < 6; k++) { a = k * Math.PI / 3 + Math.PI / 6; o += '<circle cx="' + (16 + 9.6 * Math.cos(a)).toFixed(2) + '" cy="' + (16 + 9.6 * Math.sin(a)).toFixed(2) + '" r="1.05" fill="#fff" opacity=".9"/>'; }
    return wrap(o, '#0033ad');
  }
  LOGO.USDC = wrap('<path' + ST + ' stroke-width="1.8" d="M10.2 8.6a9.2 9.2 0 0 0 0 14.8M21.8 8.6a9.2 9.2 0 0 1 0 14.8"/>' + glyph('$', 14.5, 5), '#2775ca');
  LOGO.XRP = wrap('<path' + ST + ' stroke-width="2.1" d="M9 9.6l5.1 4.6a2.8 2.8 0 0 0 3.8 0L23 9.6M9 22.4l5.1-4.6a2.8 2.8 0 0 1 3.8 0l5.1 4.6"/>', '#23292f');
  LOGO.TRX = wrap('<path' + ST + ' stroke-width="1.5" d="M8.6 9.2l14.8 2.8-7 12.2L8.6 9.2zM12.6 11.2l9.2 2.1M12.6 11.2l3.8 13M16.2 17.2l5.4-3.9"/>', '#eb0029');
  LOGO.LTC = wrap('<path' + ST + ' stroke-width="2.2" d="M14.2 8.2l-2.7 11.3M9.4 17.6l10.2-3.6M11.4 19.5h9.6"/>', '#345d9d');
  LOGO.DOGE = wrap(glyph('Ð', 17, 6), '#c2a633');
  LOGO.ADA = cardano();
  LOGO.BCH = wrap(glyph('₿', 17.5, 6.2, ' transform="rotate(-12 16 16)"'), '#0ac18e');
  LOGO.TON = wrap('<path' + ST + ' stroke-width="1.9" d="M9.4 10h13.2L16 23 9.4 10zM16 10v13"/>', '#0098ea');
  function icon(c, size) {
    var k = sym(c), x = LOGO[k] || wrap(glyph(esc(k.charAt(0) || '?'), 15, 5.3), '#64748b');
    return size ? x.replace('<svg viewBox', '<svg width="' + size + '" height="' + size + '" viewBox') : x;
  }

  var TAG = { erc20: 'ERC-20', trc20: 'TRC-20', bep20: 'BEP-20', sol: 'SPL' };
  window.NCCoins = { tag: function (id) { return TAG[id] || id; }, list: LIST, keys: ADDR_KEYS, get: function (c) { return BY[sym(c)] || null; }, chains: chains, chain: chain, addr: addr, hasAny: hasAny, ready: ready, icon: icon };

  /* the old helper only knew BTC / ETH — now every coin, same name, extra optional "network" argument */
  var origGet = window.getDepositWallet;
  window.getDepositWallet = function (coin, net) {
    var s = sym(coin);
    if (BY[s]) return addr(s, net) || null;
    return typeof origGet === 'function' ? origGet.apply(this, arguments) : null;
  };
  try { if (typeof getDepositWallet !== 'undefined') getDepositWallet = window.getDepositWallet; } catch (e) {}   // legacy code calls the bare name

  /* ---------- admin: deposit addresses for every coin ---------- */
  function workerUrl() { try { if (typeof WORKER_URL !== 'undefined') return WORKER_URL; } catch (e) {} return window.WORKER_URL || 'https://nordic-deposit-checker.otis-790.workers.dev'; }
  function token() { try { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : localStorage.getItem('session_token'); } catch (e) { return localStorage.getItem('session_token'); } }
  function toast(m) { try { if (typeof window.toast === 'function') window.toast(m); } catch (e) {} }

  window.adminSetCryptoAddress = function (email, name) {
    if (!email) return;
    var old = $('adminCryptoAddrModal'); if (old) old.remove();
    var m = document.createElement('div');
    m.id = 'adminCryptoAddrModal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:999999;padding:16px;';
    var inStyle = 'width:100%;box-sizing:border-box;padding:10px 12px 10px 12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:10px;color:#e7edf5;font:13px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;outline:none';
    m.innerHTML =
      '<div style="background:#0f1720;border:1px solid rgba(139,92,246,.25);border-radius:20px;width:100%;max-width:520px;max-height:100%;display:flex;flex-direction:column;overflow:hidden">' +
      '<div style="padding:22px 24px 8px"><h3 style="color:#e7edf5;margin:0 0 4px;font-size:18px">🔑 Deposit addresses</h3>' +
      '<p style="color:#8b95a5;font-size:13px;margin:0 0 6px">' + esc(name || email) + ' · ' + esc(email) + '</p>' +
      '<p style="color:#6f7b8c;font-size:12px;margin:0">Fill in only the coins you accept. USDT is shown on ERC-20 (ETH address), TRC-20 (TRX), BEP-20 (BNB, else ETH) and Solana (SOL).</p></div>' +
      '<div id="ncaList" style="padding:6px 24px 4px;overflow-y:auto;flex:1">' +
      ADDR_KEYS.map(function (a) {
        return '<label style="display:block;color:#8b95a5;font-size:11px;text-transform:uppercase;letter-spacing:.4px;margin:12px 0 5px">' + esc(a.l) + '</label>' +
          '<div style="position:relative"><input data-k="' + a.k + '" type="text" autocomplete="off" spellcheck="false" placeholder="' + esc(a.ph) + '" style="' + inStyle + '"><span data-ok="' + a.k + '" style="position:absolute;right:11px;top:50%;transform:translateY(-50%);font-size:14px"></span></div>';
      }).join('') + '</div>' +
      '<div id="adminAddrErr" style="display:none;margin:10px 24px 0;padding:8px 12px;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);border-radius:8px;color:#f87171;font-size:12px"></div>' +
      '<div style="display:flex;gap:8px;padding:16px 24px 22px"><button id="ncaSave" style="flex:1;padding:12px;background:linear-gradient(135deg,#5f2ee5,#8b5cf6);color:#fff;border:none;border-radius:10px;font-weight:700;cursor:pointer;font-size:14px">Save addresses</button>' +
      '<button id="ncaCancel" style="flex:1;padding:12px;background:rgba(255,255,255,.06);color:#9aa6b6;border:none;border-radius:10px;font-weight:600;cursor:pointer;font-size:14px">Cancel</button></div></div>';
    document.body.appendChild(m);
    var err = $('adminAddrErr');
    function showErr(t) { err.textContent = t; err.style.display = t ? 'block' : 'none'; }
    function tick(inp) {
      var v = inp.value.trim(), k = inp.getAttribute('data-k'), def = ADDR_KEYS.filter(function (a) { return a.k === k; })[0], mark = m.querySelector('[data-ok="' + k + '"]');
      if (!mark) return;
      if (!v) { mark.textContent = ''; inp.style.borderColor = ''; return; }
      var ok = def.re.test(v);
      mark.textContent = ok ? '✓' : '✕'; mark.style.color = ok ? '#4ade80' : '#f87171'; inp.style.borderColor = ok ? 'rgba(74,222,128,.45)' : 'rgba(248,113,113,.55)';
    }
    m.addEventListener('input', function (e) { if (e.target && e.target.getAttribute && e.target.getAttribute('data-k')) { tick(e.target); showErr(''); } });
    m.addEventListener('click', function (e) { if (e.target === m || e.target.id === 'ncaCancel') m.remove(); });
    $('ncaSave').onclick = function () {
      var vals = {}, bad = '';
      ADDR_KEYS.forEach(function (a) {
        var inp = m.querySelector('[data-k="' + a.k + '"]'), v = (inp.value || '').trim();
        if (v && !a.re.test(v) && !bad) bad = 'Invalid ' + a.l.split(' · ')[0] + ' address';
        vals[a.k] = v;
      });
      if (bad) return showErr(bad);
      var any = ADDR_KEYS.some(function (a) { return vals[a.k]; });
      if (!any) return showErr('Enter at least one address');
      var tk = token(); if (!tk) return showErr('No session');
      var btn = $('ncaSave'); btn.disabled = true; btn.textContent = 'Saving…';
      var addrs = {}; ADDR_KEYS.forEach(function (a) { if (a.k !== 'btc' && a.k !== 'eth') addrs[a.k] = vals[a.k] || null; });
      fetch(workerUrl() + '?action=setCryptoAddress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tk, email: email, btc: vals.btc || null, eth: vals.eth || null, addrs: addrs }) })
        .then(function (r) { return r.json(); }).then(function (d) {
          if (d && d.ok) {
            /* read it back from the server: if the storage reverted it (R2 not connected), say so instead of silently losing it */
            btn.textContent = 'Verifying…';
            var tries = 0;
            (function verify() {
              fetch(workerUrl() + '?action=getUserState', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tk, email: email }) })
                .then(function (r) { return r.json(); }).then(function (s2) {
                  var ca = (s2 && s2.cryptoAddress) || {}, miss = ADDR_KEYS.filter(function (a) { return vals[a.k] && ca[a.k] !== vals[a.k]; });
                  if (!miss.length) { toast('✓ Deposit addresses saved'); m.remove(); try { if (typeof window.loadAdminUsers === 'function') window.loadAdminUsers(); } catch (e) {} return; }
                  if (++tries < 3) return setTimeout(verify, 1200);
                  showErr('The server did not keep ' + miss.map(function (a) { return a.k.toUpperCase(); }).join(', ') + '. Check that R2 (binding NORDIC_R2) is connected to the worker and that the latest worker.js is deployed, then save again.');
                  btn.disabled = false; btn.textContent = 'Save addresses';
                }).catch(function () { if (++tries < 3) return setTimeout(verify, 1200); toast('✓ Saved (could not verify)'); m.remove(); });
            })();
            if (d.r2 === false) toast('⚠ R2 storage is not connected to the worker — saved values may revert');
          }
          else { showErr((d && d.error) || 'Save failed'); btn.disabled = false; btn.textContent = 'Save addresses'; }
        }).catch(function () { showErr('Connection error'); btn.disabled = false; btn.textContent = 'Save addresses'; });
    };
    fetch(workerUrl() + '?action=getUserState', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token(), email: email }) })
      .then(function (r) { return r.json(); }).then(function (s) {
        var ca = s && s.cryptoAddress; if (!ca || typeof ca !== 'object') return;
        ADDR_KEYS.forEach(function (a) { var inp = m.querySelector('[data-k="' + a.k + '"]'); if (inp && ca[a.k]) { inp.value = ca[a.k]; tick(inp); } });
      }).catch(function () {});
  };
})();
