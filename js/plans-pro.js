/* NordicCrypto plans-pro.js v1 — card plans (subscriptions) in the style of Revolut.
   Standard / Plus / Premium / Metal. The fee is taken from the USD balance by the server (worker actions planInfo / planChange / planCancel).
   Opens from: sidebar "Plans", the phone "More" sheet, the "Upgrade Plan" button, and window.NCPlans.open(). Works in both themes. */
(function () {
  'use strict';
  if (window.NCPlans) return;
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
  function money(n) { return '$' + (Number(n) || 0).toFixed(2); }
  function dt(ts) { try { return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function toast(m, bad) { try { if (typeof window.toast === 'function') return window.toast(m, bad ? 'error' : undefined); } catch (e) {} }

  var LOOK = {
    standard: { g: 'linear-gradient(135deg,#334155,#0f172a 70%)', ac: '#94a3b8', tag: '' },
    plus: { g: 'linear-gradient(135deg,#0891b2,#1e3a8a 75%)', ac: '#22d3ee', tag: '' },
    premium: { g: 'linear-gradient(135deg,#7c3aed,#1e1b4b 75%)', ac: '#a78bfa', tag: 'Popular' },
    metal: { g: 'linear-gradient(135deg,#d4d4d8,#52525b 45%,#18181b 90%)', ac: '#e4e4e7', tag: 'Best' }
  };
  var CSS =
    '#plOv{position:fixed;inset:0;z-index:99996;display:none;flex-direction:column;background:radial-gradient(900px 500px at 20% -10%,rgba(98,232,194,.12),transparent 60%),#070b12;color:#e8eef7;font-family:inherit;overflow:hidden}' +
    '#plOv.on{display:flex;animation:plIn .25s ease}@keyframes plIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '#plOv .pl-top{display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 18px 10px}' +
    '#plOv .pl-x{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;font-size:20px;cursor:pointer;flex:none}' +
    '#plOv .pl-h{font-size:1.25rem;font-weight:800;letter-spacing:-.01em}#plOv .pl-sub{font-size:.82rem;opacity:.65;margin-top:2px}' +
    '#plOv .pl-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px 0 calc(28px + env(safe-area-inset-bottom))}' +
    '#plOv .pl-row{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:8px 18px 18px;scrollbar-width:none}#plOv .pl-row::-webkit-scrollbar{display:none}' +
    '#plOv .pl-c{flex:0 0 min(82vw,330px);scroll-snap-align:center;border-radius:24px;padding:18px;position:relative;color:#fff;background:var(--g);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:12px;overflow:hidden}' +
    '#plOv .pl-c.cur{outline:2px solid var(--ac);outline-offset:2px}' +
    '#plOv .pl-c:after{content:"";position:absolute;top:-40%;bottom:-40%;width:38%;left:-70%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.18),transparent);transform:skewX(-12deg);animation:plSh 5s ease-in-out infinite}@keyframes plSh{0%,60%{left:-70%}100%{left:150%}}' +
    '#plOv .pl-tag{position:absolute;top:14px;right:14px;font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:4px 9px;border-radius:99px;background:rgba(255,255,255,.18)}' +
    '#plOv .pl-art{width:84px;aspect-ratio:1.586;border-radius:10px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);position:relative}#plOv .pl-art:before{content:"";position:absolute;left:9px;top:11px;width:16px;height:12px;border-radius:3px;background:linear-gradient(135deg,#f3d27a,#b8892f)}#plOv .pl-art:after{content:"N";position:absolute;right:9px;bottom:6px;font-weight:900;font-size:.8rem;opacity:.85}' +
    '#plOv .pl-n{font-size:1.5rem;font-weight:800;letter-spacing:-.02em}#plOv .pl-p{font-size:1.05rem;font-weight:700}#plOv .pl-p small{font-weight:500;opacity:.75;font-size:.8rem}' +
    '#plOv .pl-ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;font-size:.86rem;line-height:1.3}#plOv .pl-ul li{display:flex;gap:9px;align-items:flex-start}#plOv .pl-ul li:before{content:"";flex:none;width:16px;height:16px;margin-top:1px;border-radius:50%;background:var(--ac) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 16\'%3E%3Cpath d=\'M4.2 8.4l2.4 2.4 5-5.2\' fill=\'none\' stroke=\'%23081018\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") center/100% no-repeat}' +
    '#plOv .pl-b{margin-top:auto;align-self:stretch;width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:14px;font:800 .95rem inherit;cursor:pointer;background:#fff;color:#0b1220;min-height:48px}#plOv .pl-b:disabled{opacity:.55;cursor:default}#plOv .pl-b.ghost{background:rgba(255,255,255,.16);color:#fff}' +
    '#plOv .pl-box{margin:4px 18px 14px;padding:16px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);max-width:760px}' +
    '#plOv .pl-box h4{margin:0 0 8px;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;opacity:.6}' +
    '#plOv .pl-line{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid rgba(255,255,255,.07);font-size:.9rem}#plOv .pl-line:first-of-type{border-top:0}#plOv .pl-line span:last-child{text-align:right;font-weight:600}' +
    '#plOv .pl-lk{background:none;border:0;color:#62e8c2;font:600 .88rem inherit;cursor:pointer;padding:8px 0}' +
    '#plCf{position:fixed;inset:0;z-index:99998;display:none;align-items:flex-end;justify-content:center;background:rgba(2,6,12,.7);padding:0}#plCf.on{display:flex}' +
    '#plCf .pc-b{width:100%;max-width:460px;background:#0e1622;color:#e8eef7;border:1px solid rgba(255,255,255,.12);border-radius:24px 24px 0 0;padding:20px 20px calc(22px + env(safe-area-inset-bottom));animation:plIn .22s ease}' +
    '@media(min-width:700px){#plCf{align-items:center}#plCf .pc-b{border-radius:24px}}' +
    '#plCf h3{margin:0 0 6px;font-size:1.2rem}#plCf p{margin:0 0 14px;font-size:.9rem;opacity:.8;line-height:1.45}#plCf .pc-r{display:flex;gap:10px}#plCf button{flex:1;min-height:48px;border-radius:14px;border:0;font:800 .95rem inherit;cursor:pointer}#plCf .pc-ok{background:#62e8c2;color:#06231b}#plCf .pc-no{background:rgba(255,255,255,.1);color:inherit}' +
    '@media(min-width:900px){#plOv .pl-row{flex-wrap:wrap;justify-content:center;overflow:visible;max-width:1240px;margin:0 auto}#plOv .pl-c{flex:1 1 250px;max-width:290px}#plOv .pl-box{margin-left:auto;margin-right:auto}}' +
    'html[data-theme="light"] #plOv{background:radial-gradient(900px 500px at 20% -10%,rgba(10,122,86,.1),transparent 60%),#f4f7f6;color:#0c111b}' +
    'html[data-theme="light"] #plOv .pl-x{border-color:rgba(15,23,42,.16);background:#fff}html[data-theme="light"] #plOv .pl-box{background:#fff;border-color:rgba(15,23,42,.1)}html[data-theme="light"] #plOv .pl-line{border-color:rgba(15,23,42,.08)}html[data-theme="light"] #plOv .pl-lk{color:#0a7a56}' +
    'html[data-theme="light"] #plCf .pc-b{background:#fff;color:#0c111b;border-color:rgba(15,23,42,.12)}html[data-theme="light"] #plCf .pc-no{background:#eef2f1}' +
    '@media(prefers-reduced-motion:reduce){#plOv .pl-c:after{animation:none}#plOv.on,#plCf .pc-b{animation:none}}';
  function css() { if ($('#plCss')) return; var s = document.createElement('style'); s.id = 'plCss'; s.textContent = CSS; document.head.appendChild(s); }

  var DATA = null, busy = false;

  function perkText(p) { return T(p); }
  function render() {
    var ov = $('#plOv'); if (!ov || !DATA) return;
    var cur = DATA.plan, cat = DATA.catalog, order = cat.map(function (c) { return c.id; });
    var curI = order.indexOf(cur.id);
    var cards = cat.map(function (c, i) {
      var L = LOOK[c.id] || LOOK.standard, isCur = c.id === cur.id, isPend = cur.pending === c.id;
      var label, dis = false, cls = '';
      if (isCur) { label = isPend ? T('Cancel the switch') : T('Your plan'); dis = !isPend; cls = 'ghost'; if (isPend) dis = false; }
      else if (i > curI) { label = c.price ? T('Upgrade for') + ' ' + money(c.price) : T('Choose'); }
      else { label = isPend ? T('Switch scheduled') : T('Switch at renewal'); dis = isPend; cls = 'ghost'; }
      return '<div class="pl-c' + (isCur ? ' cur' : '') + '" style="--g:' + L.g + ';--ac:' + L.ac + '" data-id="' + c.id + '">' +
        (L.tag && !isCur ? '<span class="pl-tag">' + esc(T(L.tag)) + '</span>' : (isCur ? '<span class="pl-tag">' + esc(T('Current')) + '</span>' : '')) +
        '<div class="pl-art"></div><div><div class="pl-n">' + esc(c.name) + '</div><div class="pl-p">' + (c.price ? money(c.price) + ' <small>/ ' + esc(T('month')) + '</small>' : esc(T('Free'))) + '</div></div>' +
        '<ul class="pl-ul">' + c.perks.map(function (p) { return '<li>' + esc(perkText(p)) + '</li>'; }).join('') + '</ul>' +
        '<button class="pl-b ' + cls + '" data-act="' + (isCur && isPend ? 'unpend' : (i > curI ? 'up' : 'down')) + '" data-id="' + c.id + '"' + (dis ? ' disabled' : '') + '>' + esc(label) + '</button></div>';
    }).join('');
    var lines = '';
    if (cur.id !== 'standard') {
      lines += '<div class="pl-line"><span>' + esc(T('Plan')) + '</span><span>' + esc(cur.name) + ' · ' + money(cur.price) + ' / ' + esc(T('month')) + '</span></div>';
      lines += '<div class="pl-line"><span>' + esc(cur.autoRenew ? T('Renews on') : T('Ends on')) + '</span><span>' + esc(dt(cur.renewAt)) + '</span></div>';
      if (cur.pending) lines += '<div class="pl-line"><span>' + esc(T('Next plan')) + '</span><span>' + esc(cur.pending.charAt(0).toUpperCase() + cur.pending.slice(1)) + '</span></div>';
    } else lines += '<div class="pl-line"><span>' + esc(T('Plan')) + '</span><span>Standard · ' + esc(T('Free')) + '</span></div>';
    lines += '<div class="pl-line"><span>' + esc(T('Paid from your USD balance')) + '</span><span>' + money(DATA.usd) + '</span></div>';
    var manage = cur.id !== 'standard' ? '<button class="pl-lk" data-act="auto">' + esc(cur.autoRenew ? T('Cancel subscription') : T('Turn renewal back on')) + '</button>' : '';
    var hist = (cur.history || []).filter(function (h) { return h.fee > 0; }).slice(0, 5).map(function (h) { return '<div class="pl-line"><span>' + esc(dt(h.ts)) + ' · ' + esc(h.to.charAt(0).toUpperCase() + h.to.slice(1)) + '</span><span>−' + money(h.fee) + '</span></div>'; }).join('');
    ov.querySelector('.pl-body').innerHTML =
      '<div class="pl-row">' + cards + '</div>' +
      '<div class="pl-box"><h4>' + esc(T('Your subscription')) + '</h4>' + lines + manage + '</div>' +
      (hist ? '<div class="pl-box"><h4>' + esc(T('Payments')) + '</h4>' + hist + '</div>' : '') +
      '<div class="pl-box" style="opacity:.75;font-size:.8rem;line-height:1.5">' + esc(T('The monthly fee is taken from your USD balance. Upgrading credits the unused part of your current plan. Downgrading or cancelling takes effect at the end of the paid month, nothing is charged again.')) + '</div>';
    var cur$ = ov.querySelector('.pl-c.cur'); if (cur$ && cur$.scrollIntoView) { try { cur$.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }
  }

  function confirmBox(title, text, okLabel) {
    return new Promise(function (res) {
      var c = $('#plCf'); if (!c) { c = document.createElement('div'); c.id = 'plCf'; document.body.appendChild(c); }
      c.innerHTML = '<div class="pc-b"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p><div class="pc-r"><button class="pc-no">' + esc(T('Not now')) + '</button><button class="pc-ok">' + esc(okLabel) + '</button></div></div>';
      c.classList.add('on');
      function done(v) { c.classList.remove('on'); res(v); }
      c.querySelector('.pc-ok').onclick = function () { done(true); };
      c.querySelector('.pc-no').onclick = function () { done(false); };
      c.onclick = function (e) { if (e.target === c) done(false); };
    });
  }

  function refresh(quiet) {
    return api('planInfo').then(function (r) {
      if (r && r.ok) { DATA = r; try { window.__ncPlan = r.plan; document.dispatchEvent(new CustomEvent('nc:plan', { detail: r.plan })); } catch (e) {} render(); }
      else if (!quiet) toast(r && r.error || 'Could not load plans', true);
      return r;
    });
  }
  function act(a, id) {
    if (busy) return; busy = true;
    var p;
    if (a === 'up') {
      var c = DATA.catalog.filter(function (x) { return x.id === id; })[0];
      p = confirmBox(T('Upgrade to') + ' ' + c.name + '?', c.price ? T('You will pay up to') + ' ' + money(c.price) + ' ' + T('now from your USD balance. The unused part of your current plan is credited. It then renews every month until you cancel.') : T('Switch to the free plan?'), c.price ? T('Pay and upgrade') : T('Confirm')).then(function (ok) { return ok ? api('planChange', { plan: id }) : null; });
    } else if (a === 'down') {
      var c2 = DATA.catalog.filter(function (x) { return x.id === id; })[0];
      p = confirmBox(T('Switch to') + ' ' + c2.name + '?', T('Your current plan stays active until') + ' ' + dt(DATA.plan.renewAt) + '. ' + T('Then you move to') + ' ' + c2.name + '. ' + T('Nothing is refunded.'), T('Confirm')).then(function (ok) { return ok ? api('planChange', { plan: id }) : null; });
    } else if (a === 'unpend') { p = api('planChange', { plan: DATA.plan.id }); }
    else if (a === 'auto') {
      var on = !DATA.plan.autoRenew;
      p = (on ? Promise.resolve(true) : confirmBox(T('Cancel subscription?'), T('You keep your plan until') + ' ' + dt(DATA.plan.renewAt) + ', ' + T('then you move to Standard. You will not be charged again.'), T('Cancel subscription'))).then(function (ok) { return ok ? api('planCancel', { on: on }) : null; });
    }
    (p || Promise.resolve(null)).then(function (r) {
      busy = false;
      if (!r) return;
      if (r.ok) { DATA = r; render(); toast(a === 'up' ? T('Plan upgraded') : T('Saved')); try { window.__ncPlan = r.plan; document.dispatchEvent(new CustomEvent('nc:plan', { detail: r.plan })); if (typeof window.refreshBalanceFromServer === 'function') window.refreshBalanceFromServer(); } catch (e) {} }
      else toast(r.error || 'Something went wrong', true);
    });
  }

  function build() {
    css(); var ov = $('#plOv'); if (ov) return ov;
    ov = document.createElement('div'); ov.id = 'plOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Plans');
    ov.innerHTML = '<div class="pl-top"><button class="pl-x" aria-label="Close">×</button><div><div class="pl-h">' + esc(T('Choose your plan')) + '</div><div class="pl-sub">' + esc(T('Pay monthly, change or cancel any time')) + '</div></div></div><div class="pl-body"><div style="padding:40px;text-align:center;opacity:.6">' + esc(T('Loading…')) + '</div></div>';
    document.body.appendChild(ov);
    ov.querySelector('.pl-x').onclick = close;
    ov.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b && !b.disabled) act(b.getAttribute('data-act'), b.getAttribute('data-id')); });
    return ov;
  }
  function open() {
    if (role() === 'admin') return;
    var ov = build(); ov.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    if (DATA) render(); refresh();
  }
  function close() { var ov = $('#plOv'); if (ov) ov.classList.remove('on'); document.documentElement.style.overflow = ''; }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#plOv.on') && !$('#plCf.on')) close(); });

  /* ---- entry points ---- */
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
  function addNav() {
    if (role() === 'admin') return;
    var ul = $('#sideBar .menu'); if (!ul || $('#navPlans')) return;
    var li = document.createElement('li'); li.className = 'mi'; li.id = 'navPlans'; li.title = 'Plans';
    li.innerHTML = ICON + '<span class="tx" data-nci18n="off">' + esc(T('Plans')) + '</span>';
    li.addEventListener('click', function (e) { e.preventDefault(); open(); });
    var ref = ul.querySelector('li[data-p="order"]'); if (ref && ref.nextSibling) ul.insertBefore(li, ref.nextSibling); else ul.appendChild(li);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.bd-prem-btn'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); open();
  }, true);
  function init() {
    addNav();
    if (window.MutationObserver) { var ul = $('#sideBar .menu'); if (ul) new MutationObserver(function () { if (!$('#navPlans')) addNav(); }).observe(ul, { childList: true }); }
    if (tok() && role() !== 'admin') setTimeout(function () { refresh(true); }, 5000);   /* also lets the server take a renewal that is due */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 2500);
  window.NCPlans = { open: open, close: close, refresh: refresh };
})();
