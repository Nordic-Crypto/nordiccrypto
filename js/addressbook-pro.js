/* NordicCrypto addressbook-pro.js v2 — "Address book": a screen to see, add, edit and delete saved recipients
   (crypto wallets and bank accounts). It manages the SAME recipients that the Withdraw form already shows as one-tap chips
   (worker actions payeesList / payeeSave / payeeDelete, see client-security.js). The number you can keep depends on your plan. Both themes. */
(function () {
  'use strict';
  if (window.NCAddr) return;
  var WORKER = 'https://nordic-deposit-checker.otis-790.workers.dev';
  function tok() { try { return localStorage.getItem('session_token') || ''; } catch (e) { return ''; } }
  function role() { try { return localStorage.getItem('user_role') || ''; } catch (e) { return ''; } }
  function api(a, b) {
    b = b || {}; b.token = tok();
    return fetch(WORKER + '?action=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'No connection. Check your internet and try again.' }; });
  }
  function T(s) { try { if (window.NCI18N && NCI18N.t) return NCI18N.t(s); } catch (e) {} return s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function toast(m, bad) { try { if (typeof window.toast === 'function') return window.toast(m, bad ? 'error' : undefined); } catch (e) {} }
  function short(a) { a = String(a || ''); return a.length > 18 ? a.slice(0, 8) + '…' + a.slice(-6) : a; }
  function mask(i) { i = String(i || ''); return i.slice(0, 4) + ' •••• ' + i.slice(-4); }
  var NETS = [['ERC20', 'Ethereum (ERC-20)'], ['TRC20', 'Tron (TRC-20)'], ['BEP20', 'BNB Chain (BEP-20)'], ['BTC', 'Bitcoin'], ['SOL', 'Solana'], ['TON', 'TON']];
  var COINS = ['BTC', 'ETH', 'USDT', 'USDC', 'LTC', 'XRP', 'SOL', 'BNB', 'TRX', 'DOGE'];
  var ITEMS = null, MAX = 5, loading = false;

  var CSS =
    '#abOv{position:fixed;inset:0;z-index:99996;display:none;flex-direction:column;background:#070b12;color:#e8eef7;font-family:inherit}#abOv.on{display:flex;animation:abIn .22s ease}@keyframes abIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
    '#abOv .ab-t{display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 18px 10px}#abOv .ab-x{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;font-size:20px;cursor:pointer;flex:none}' +
    '#abOv .ab-h{font-size:1.25rem;font-weight:800}#abOv .ab-s{font-size:.82rem;opacity:.65;margin-top:2px}' +
    '#abOv .ab-bd{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px 18px calc(30px + env(safe-area-inset-bottom));max-width:720px;width:100%;margin:0 auto;box-sizing:border-box}' +
    '#abOv .ab-add{width:100%;min-height:50px;border-radius:14px;border:1px dashed rgba(98,232,194,.55);background:rgba(98,232,194,.08);color:#62e8c2;font:700 .95rem inherit;cursor:pointer;margin:6px 0 14px}' +
    '#abOv .ab-it{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);margin-bottom:10px}' +
    '#abOv .ab-ic{width:42px;height:42px;border-radius:13px;flex:none;display:grid;place-items:center;font-weight:800;font-size:.8rem;background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff}#abOv .ab-ic.b{background:linear-gradient(135deg,#10b981,#0f766e)}' +
    '#abOv .ab-m{flex:1;min-width:0}#abOv .ab-m b{display:block;font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#abOv .ab-m span{display:block;font-size:.78rem;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:ui-monospace,Menlo,monospace}' +
    '#abOv .ab-nw{font-size:.62rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:2px 7px;border-radius:99px;background:rgba(251,191,36,.18);color:#fbbf24;margin-left:6px;vertical-align:middle}' +
    '#abOv .ab-ac{display:flex;gap:6px;flex:none}#abOv .ab-ac button{width:40px;height:40px;border-radius:11px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;cursor:pointer;font-size:15px}' +
    '#abOv .ab-em{text-align:center;padding:44px 12px;opacity:.65;line-height:1.5}' +
    '#abOv .ab-cnt{font-size:.78rem;opacity:.6;margin:2px 0 10px}' +
    '#abFm{position:fixed;inset:0;z-index:99998;display:none;align-items:flex-end;justify-content:center;background:rgba(2,6,12,.7)}#abFm.on{display:flex}' +
    '#abFm .ab-b2{width:100%;max-width:480px;max-height:92vh;overflow:auto;background:#0e1622;color:#e8eef7;border:1px solid rgba(255,255,255,.12);border-radius:24px 24px 0 0;padding:20px 20px calc(22px + env(safe-area-inset-bottom));animation:abIn .22s ease}' +
    '@media(min-width:700px){#abFm{align-items:center}#abFm .ab-b2{border-radius:24px}}' +
    '#abFm h3{margin:0 0 14px;font-size:1.2rem}#abFm label{display:block;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;opacity:.65;margin:12px 0 5px}' +
    '#abFm input,#abFm select{width:100%;box-sizing:border-box;min-height:46px;padding:0 13px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:inherit;font:500 .95rem inherit}' +
    '#abFm .ab-sg{display:flex;gap:8px}#abFm .ab-sg button{flex:1;min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:transparent;color:inherit;font:700 .9rem inherit;cursor:pointer}#abFm .ab-sg button.on{background:#62e8c2;color:#06231b;border-color:#62e8c2}' +
    '#abFm .ab-er{color:#fb7185;font-size:.86rem;margin-top:10px;min-height:1em}#abFm .ab-r{display:flex;gap:10px;margin-top:16px}#abFm .ab-r button{flex:1;min-height:48px;border-radius:14px;border:0;font:800 .95rem inherit;cursor:pointer}#abFm .ab-ok{background:#62e8c2;color:#06231b}#abFm .ab-no{background:rgba(255,255,255,.1);color:inherit}' +
    'html[data-theme="light"] #abOv{background:#f4f7f6;color:#0c111b}html[data-theme="light"] #abOv .ab-x,html[data-theme="light"] #abOv .ab-ac button{border-color:rgba(15,23,42,.16);background:#fff}html[data-theme="light"] #abOv .ab-it{background:#fff;border-color:rgba(15,23,42,.1)}html[data-theme="light"] #abOv .ab-add{color:#0a7a56;border-color:rgba(10,122,86,.5);background:rgba(10,122,86,.07)}' +
    'html[data-theme="light"] #abFm .ab-b2{background:#fff;color:#0c111b;border-color:rgba(15,23,42,.12)}html[data-theme="light"] #abFm input,html[data-theme="light"] #abFm select{background:#f4f7f6;border-color:rgba(15,23,42,.16)}html[data-theme="light"] #abFm .ab-no,html[data-theme="light"] #abFm .ab-sg button{border-color:rgba(15,23,42,.16)}html[data-theme="light"] #abFm .ab-no{background:#eef2f1}' +
    '@media(prefers-reduced-motion:reduce){#abOv.on,#abFm .ab-b2{animation:none}}';
  function css() { if ($('#abCss')) return; var s = document.createElement('style'); s.id = 'abCss'; s.textContent = CSS; document.head.appendChild(s); }

  function load(force) {
    if (loading) return Promise.resolve(); if (ITEMS && !force) return Promise.resolve();
    loading = true;
    return api('payeesList').then(function (r) { loading = false; if (r && r.ok) { ITEMS = r.payees || []; MAX = r.max || MAX; } return r; });
  }

  /* ---------- list screen ---------- */
  function det(it) { return it.details || {}; }
  function row(it) {
    var d = det(it), isNew = Date.now() - (it.at || 0) < 86400000, b = it.method !== 'crypto';
    return '<div class="ab-it" data-id="' + esc(it.id) + '"><div class="ab-ic' + (b ? ' ab-b' : '') + '">' + (b ? 'IBAN' : esc(String(d.coin || 'COIN').slice(0, 4))) + '</div><div class="ab-m"><b>' + esc(it.label) + (isNew ? '<span class="ab-nw">' + esc(T('New')) + '</span>' : '') + '</b><span>' + (b ? esc(mask(d.iban)) : esc(d.network ? d.network + ' · ' : '') + esc(short(d.address))) + '</span></div><div class="ab-ac"><button data-a="edit" aria-label="Edit">✎</button><button data-a="del" aria-label="Delete">🗑</button></div></div>';
  }
  function renderList() {
    var ov = $('#abOv'); if (!ov) return; var bd = ov.querySelector('.ab-bd');
    var items = ITEMS || [];
    bd.innerHTML = '<button class="ab-add" data-a="add">+ ' + esc(T('Add recipient')) + '</button>' +
      (items.length ? '<div class="ab-cnt">' + items.length + ' / ' + MAX + ' ' + esc(T('saved')) + '</div>' + items.map(row).join('') :
        '<div class="ab-em">' + esc(T('No saved recipients yet.')) + '<br>' + esc(T('Save the addresses and bank accounts you pay often, then pick them in one tap when you withdraw.')) + '</div>');
  }
  function build() {
    css(); var ov = $('#abOv'); if (ov) return ov;
    ov = document.createElement('div'); ov.id = 'abOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="ab-t"><button class="ab-x" aria-label="Close">×</button><div><div class="ab-h">' + esc(T('Address book')) + '</div><div class="ab-s">' + esc(T('Your saved recipients')) + '</div></div></div><div class="ab-bd"><div class="ab-em">' + esc(T('Loading…')) + '</div></div>';
    document.body.appendChild(ov);
    ov.querySelector('.ab-x').onclick = close;
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a'), id = (b.closest('.ab-it') || {}).getAttribute ? b.closest('.ab-it').getAttribute('data-id') : '';
      if (a === 'add') form(null); else if (a === 'edit') form((ITEMS || []).filter(function (x) { return x.id === id; })[0]);
      else if (a === 'del') { var it = (ITEMS || []).filter(function (x) { return x.id === id; })[0]; if (it && window.confirm(T('Remove') + ' “' + it.label + '”?')) api('payeeDelete', { id: id }).then(function (r) { if (r.ok) { ITEMS = r.payees; renderList(); toast(T('Removed')); } else toast(r.error, true); }); }
    });
    return ov;
  }
  function open() {
    if (role() === 'admin') return; var ov = build(); ov.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    if (ITEMS) renderList(); load(true).then(function (r) { if (r && !r.ok) { ov.querySelector('.ab-bd').innerHTML = '<div class="ab-em">' + esc(r.error || 'Could not load') + '</div>'; } else renderList(); });
  }
  function close() { var ov = $('#abOv'); if (ov) ov.classList.remove('on'); document.documentElement.style.overflow = ''; }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if ($('#abFm.on')) $('#abFm').classList.remove('on'); else if ($('#abOv.on')) close(); } });

  /* ---------- add / edit form ---------- */
  /* same field names the Withdraw form uses (client-security.js MAP), so a recipient saved here shows up there and the other way round */
  function form(it) {
    css(); var f = $('#abFm'); if (!f) { f = document.createElement('div'); f.id = 'abFm'; document.body.appendChild(f); }
    it = it || {}; var kind = it.method === 'iban' ? 'bank' : (it.method === 'crypto' ? 'crypto' : 'crypto'), D = det(it), L = it.label || '', cache = {};
    function html() {
      var v = function (k) { return esc(cache[k] != null ? cache[k] : (D[k] != null ? D[k] : '')); };
      return '<div class="ab-b2"><h3>' + esc(it.id ? T('Edit recipient') : T('Add recipient')) + '</h3>' +
        '<div class="ab-sg"><button type="button" data-k="crypto"' + (kind === 'crypto' ? ' class="on"' : '') + '>' + esc(T('Crypto')) + '</button><button type="button" data-k="bank"' + (kind === 'bank' ? ' class="on"' : '') + '>' + esc(T('Bank account')) + '</button></div>' +
        '<label>' + esc(T('Name')) + '</label><input id="abL" maxlength="40" placeholder="' + esc(T('e.g. My Ledger, Rent')) + '" value="' + esc(cache.label != null ? cache.label : L) + '">' +
        (kind === 'crypto' ?
          '<label>' + esc(T('Coin')) + '</label><select id="abC">' + COINS.map(function (c) { return '<option' + (((cache.coin || D.coin || 'USDT') === c) ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
          '<label>' + esc(T('Network')) + '</label><select id="abN">' + NETS.map(function (n) { return '<option value="' + n[0] + '"' + (((cache.network || D.network) === n[0]) ? ' selected' : '') + '>' + n[1] + '</option>'; }).join('') + '</select>' +
          '<label>' + esc(T('Wallet address')) + '</label><input id="abA" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + v('address') + '">' +
          '<label>Memo / Tag (' + esc(T('optional')) + ')</label><input id="abM" maxlength="40" value="' + v('memo') + '">' :
          '<label>' + esc(T('Account holder')) + '</label><input id="abH" maxlength="80" value="' + v('name') + '"><label>IBAN</label><input id="abI" autocomplete="off" autocapitalize="characters" value="' + v('iban') + '"><label>BIC / SWIFT (' + esc(T('optional')) + ')</label><input id="abB" maxlength="16" value="' + v('swift') + '">') +
        '<div class="ab-er" id="abE"></div><div class="ab-r"><button class="ab-no" type="button">' + esc(T('Cancel')) + '</button><button class="ab-ok" type="button">' + esc(T('Save')) + '</button></div></div>';
    }
    function snap() { var g = function (id) { var e = $('#' + id, f); return e ? e.value.trim() : null; }, o = {}; o.label = g('abL'); if (kind === 'crypto') { o.coin = g('abC'); o.network = g('abN'); o.address = g('abA'); o.memo = g('abM'); } else { o.name = g('abH'); o.iban = g('abI'); o.swift = g('abB'); } return o; }
    function paint() {
      f.innerHTML = html(); f.classList.add('on');
      f.querySelectorAll('.ab-sg button').forEach(function (b) { b.onclick = function () { var sn = snap(); Object.keys(sn).forEach(function (k) { if (sn[k] != null) cache[k] = sn[k]; }); kind = b.getAttribute('data-k'); paint(); }; });
      f.querySelector('.ab-no').onclick = function () { f.classList.remove('on'); };
      f.onclick = function (e) { if (e.target === f) f.classList.remove('on'); };
      f.querySelector('.ab-ok').onclick = save;
    }
    function save() {
      var sn = snap(), er = $('#abE', f), btn = f.querySelector('.ab-ok'), details = {}, method;
      function bad(m) { er.textContent = m; }
      if (!sn.label) return bad(T('Give this recipient a name.'));
      if (kind === 'crypto') {
        var addr = sn.address || ''; if (addr.length < 14 || /\s/.test(addr)) return bad(T('This address looks too short or has spaces. Check it and try again.'));
        method = 'crypto'; details = { destination: 'external', network: sn.network, coin: sn.coin, address: addr }; if (sn.memo) details.memo = sn.memo;
      } else {
        var iban = (sn.iban || '').replace(/\s+/g, '').toUpperCase(); if (!/^[A-Z]{2}[0-9A-Z]{10,32}$/.test(iban)) return bad(T('This IBAN does not look right. Check it and try again.'));
        if (!sn.name) return bad(T('Enter the account holder name.'));
        method = 'iban'; details = { name: sn.name, iban: iban }; if (sn.swift) details.swift = sn.swift.toUpperCase();
      }
      btn.disabled = true; er.textContent = '';
      api('payeeSave', { id: it.id || undefined, label: sn.label, method: method, details: details }).then(function (r) {
        btn.disabled = false;
        if (r.ok) { ITEMS = r.payees; MAX = r.max || MAX; f.classList.remove('on'); renderList(); toast(T('Saved')); }
        else er.textContent = r.error || 'Could not save';
      });
    }
    paint();
  }

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h12a3 3 0 013 3v13H7a3 3 0 01-3-3z"/><circle cx="11.5" cy="10" r="2.2"/><path d="M7.5 16c.6-1.8 2.2-2.6 4-2.6s3.4.8 4 2.6"/><path d="M19 8h2M19 12h2"/></svg>';
  function addNav() {
    if (role() === 'admin') return; var ul = $('#sideBar .menu'); if (!ul || $('#navAbook')) return;
    var li = document.createElement('li'); li.className = 'mi'; li.id = 'navAbook'; li.title = 'Address book';
    li.innerHTML = ICON + '<span class="tx" data-nci18n="off">' + esc(T('Address book')) + '</span>';
    li.addEventListener('click', function (e) { e.preventDefault(); open(); });
    var ref = $('#navPlans') || ul.querySelector('li[data-p="order"]'); if (ref && ref.nextSibling) ul.insertBefore(li, ref.nextSibling); else ul.appendChild(li);
  }
  function init() {
    addNav();
    if (window.MutationObserver) { var ul = $('#sideBar .menu'); if (ul) new MutationObserver(function () { if (!$('#navAbook')) addNav(); }).observe(ul, { childList: true }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 2500);
  window.NCAddr = { open: open, close: close };
})();
