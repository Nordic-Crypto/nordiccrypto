/* NordicCrypto — notice-pop.js v1
   Red "important notice" pop-up. The text, the moment and the colour are chosen in the admin panel (client drawer →
   "Send notice"). The client opens it, reads it and presses "I have read this" or "Reply in chat".
   Worker: noticeMine / noticeAck. Clients only; never shown to admins or in "view as client". */
(function () {
  'use strict';
  if (window.__ncNotice) return; window.__ncNotice = 1;
  var BASE = window.WORKER_LOGIN_URL || window.WORKER_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  var LG = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de'];
  var T = {
    badge: ['Important notice', 'Vigtig meddelelse', 'Tärkeä ilmoitus', 'Aviso importante', 'Viktig melding', 'Viktigt meddelande', 'Avis important', 'Wichtige Mitteilung'],
    read: ['I have read this', 'Jeg har læst dette', 'Olen lukenut tämän', 'Lo he leído', 'Jeg har lest dette', 'Jag har läst detta', "J'ai lu ce message", 'Ich habe das gelesen'],
    reply: ['Reply in chat', 'Svar i chatten', 'Vastaa chatissa', 'Responder en el chat', 'Svar i chatten', 'Svara i chatten', 'Répondre dans le chat', 'Im Chat antworten'],
    later: ['Remind me later', 'Påmind mig senere', 'Muistuta myöhemmin', 'Recordármelo luego', 'Påminn meg senere', 'Påminn mig senare', 'Me le rappeler plus tard', 'Später erinnern'],
    of: ['of', 'af', '/', 'de', 'av', 'av', 'sur', 'von'],
    pill: ['Important notice', 'Vigtig meddelelse', 'Tärkeä ilmoitus', 'Aviso importante', 'Viktig melding', 'Viktigt meddelande', 'Avis important', 'Wichtige Mitteilung'],
    err: ['Connection problem. Please try again.', 'Forbindelsesfejl. Prøv igen.', 'Yhteysongelma. Yritä uudelleen.', 'Problema de conexión. Inténtalo de nuevo.', 'Tilkoblingsfeil. Prøv igjen.', 'Anslutningsproblem. Försök igen.', 'Problème de connexion. Réessayez.', 'Verbindungsproblem. Bitte erneut versuchen.'],
    today: ['Today', 'I dag', 'Tänään', 'Hoy', 'I dag', 'Idag', "Aujourd'hui", 'Heute']
  };
  function lang() { var l = 'en'; try { l = (window.NCI18N && window.NCI18N.lang) || localStorage.getItem('nc_lang') || localStorage.getItem('lang') || 'en'; } catch (e) { } l = String(l).toLowerCase().slice(0, 2); return LG.indexOf(l) < 0 ? 'en' : l; }
  function t(k) { var a = T[k] || [k]; return a[LG.indexOf(lang())] || a[0]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function token() { try { return localStorage.getItem('session_token') || ''; } catch (e) { return ''; } }
  function isAdm() { try { return !!window.adminViewingEmail || (typeof window.isAdmin === 'function' && window.isAdmin()); } catch (e) { return false; } }
  function post(action, body) {
    return fetch(BASE + '?action=' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: token() }, body || {})) })
      .then(function (r) { return r.json(); });
  }

  var queue = [], cur = null, snooze = {}, busy = false, lastFocus = null;
  try { snooze = JSON.parse(sessionStorage.getItem('ncNoticeSnooze') || '{}') || {}; } catch (e) { snooze = {}; }
  function saveSnooze() { try { sessionStorage.setItem('ncNoticeSnooze', JSON.stringify(snooze)); } catch (e) { } }

  function css() {
    if ($('ncNoticeCss')) return; var s = document.createElement('style'); s.id = 'ncNoticeCss';
    s.textContent =
      '#ncNotice{position:fixed;inset:0;z-index:100060;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(10,3,5,.74);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px)}' +
      '#ncNotice.on{display:flex;animation:ncnF .25s ease}' +
      '@keyframes ncnF{from{opacity:0}to{opacity:1}}@keyframes ncnU{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}' +
      '@keyframes ncnR{0%{transform:scale(.8);opacity:.7}100%{transform:scale(2.1);opacity:0}}@keyframes ncnB{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}75%{transform:rotate(0)}}' +
      '.ncn .cn-nn{--a:#ff4d5e;--a2:#b3122a;--glow:rgba(255,77,94,.38);width:100%;max-width:560px;max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:linear-gradient(180deg,#1b0d11,#120a0d 60%);border:1px solid rgba(255,90,105,.42);box-shadow:0 0 0 1px rgba(0,0,0,.4),0 30px 90px rgba(0,0,0,.65),0 0 70px var(--glow);color:#f6eef0;animation:ncnU .38s cubic-bezier(.2,.9,.3,1)}' +
      '.ncn .cn-nn.amber{--a:#ffb020;--a2:#c46b00;--glow:rgba(255,176,32,.3);border-color:rgba(255,176,32,.4)}' +
      '.ncn .cn-nn.blue{--a:#4da3ff;--a2:#1b5fd1;--glow:rgba(77,163,255,.3);border-color:rgba(77,163,255,.4)}' +
      '.ncn .cn-nh{position:relative;display:flex;align-items:center;gap:14px;padding:18px 20px;background:linear-gradient(135deg,var(--a2),var(--a));color:#fff;overflow:hidden}' +
      '.ncn .cn-nh:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.07) 0 14px,transparent 14px 28px);pointer-events:none}' +
      '.ncn .cn-ni{position:relative;flex:0 0 auto;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;z-index:1}' +
      '.ncn .cn-ni:before{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(255,255,255,.7);animation:ncnR 1.8s ease-out infinite}' +
      '.ncn .cn-ni svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transform-origin:50% 12%;animation:ncnB 1.6s ease .5s 2}' +
      '.ncn .cn-nk{position:relative;z-index:1;min-width:0;flex:1}' +
      '.ncn .cn-nb{font-size:11.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.95}' +
      '.ncn .cn-nw{font-size:12.5px;opacity:.85;margin-top:2px}' +
      '.ncn .cn-nc{position:relative;z-index:1;flex:0 0 auto;font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px;background:rgba(0,0,0,.28)}' +
      '.ncn .cn-nt{padding:20px 22px 6px;font-size:21px;line-height:1.25;font-weight:800;letter-spacing:-.01em;overflow-wrap:anywhere}' +
      '.ncn .cn-ns{padding:8px 22px 6px;overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1;min-height:60px;scrollbar-width:thin}' +
      '.ncn .cn-ns p{margin:0 0 10px;font-size:15px;line-height:1.55;color:#e9dde0;overflow-wrap:anywhere}' +
      '.ncn .cn-ns .cn-sp{height:6px}' +
      '.ncn .cn-ns .cn-st{display:flex;gap:11px;align-items:flex-start;margin:0 0 10px;padding:11px 13px;border-radius:13px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);font-size:14.5px;line-height:1.5;color:#f1e6e9;overflow-wrap:anywhere}' +
      '.ncn .cn-ns .cn-st b{flex:0 0 auto;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12.5px;background:var(--a);color:#fff;margin-top:1px}' +
      '.ncn .cn-ns .cn-cl{display:flex;gap:10px;align-items:flex-start;margin:4px 0 12px;padding:12px 14px;border-radius:13px;background:rgba(255,77,94,.11);border:1px solid rgba(255,77,94,.35);font-size:14.5px;line-height:1.5;font-weight:600;color:#fff;overflow-wrap:anywhere}' +
      '.ncn .cn-nn.amber .cn-cl{background:rgba(255,176,32,.11);border-color:rgba(255,176,32,.38)}.ncn .cn-nn.blue .cn-cl{background:rgba(77,163,255,.11);border-color:rgba(77,163,255,.38)}' +
      '.ncn .cn-nf{display:flex;flex-direction:column;gap:9px;padding:14px 22px calc(18px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(255,255,255,.08);background:rgba(0,0,0,.18)}' +
      '.ncn .cn-nr{display:flex;gap:10px;flex-wrap:wrap}' +
      '.ncn button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '.ncn .cn-bp{flex:1 1 180px;min-height:50px;padding:0 18px;border:0;border-radius:14px;font-size:15.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,var(--a2),var(--a));box-shadow:0 8px 24px var(--glow);transition:transform .12s,filter .12s}' +
      '.ncn .cn-bp:hover{filter:brightness(1.1)}.ncn .cn-bp:active{transform:scale(.98)}' +
      '.ncn .cn-bs{flex:1 1 150px;min-height:50px;padding:0 16px;border-radius:14px;font-size:14.5px;font-weight:700;color:#f6eef0;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.18)}' +
      '.ncn .cn-bs:hover{background:rgba(255,255,255,.11)}' +
      '.ncn .cn-bl{align-self:center;border:0;background:none;color:#b9a9ad;font-size:13px;padding:6px 10px;text-decoration:underline;text-underline-offset:3px}' +
      '.ncn .cn-er{color:#ffb4bd;font-size:13px;text-align:center;min-height:0}' +
      '.ncn button:disabled{opacity:.6;cursor:default}' +
      '.ncn button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '#ncNoticePill{position:fixed;left:16px;bottom:18px;z-index:100030;display:none;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border:0;border-radius:99px;font:700 13.5px/1 inherit;color:#fff;background:linear-gradient(135deg,#b3122a,#ff4d5e);box-shadow:0 10px 28px rgba(255,77,94,.45);cursor:pointer;animation:ncnPulse 2.2s ease-in-out infinite}' +
      '#ncNoticePill.on{display:inline-flex}#ncNoticePill svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
      '@keyframes ncnPulse{0%,100%{box-shadow:0 10px 28px rgba(255,77,94,.45)}50%{box-shadow:0 10px 36px rgba(255,77,94,.85)}}' +
      '@media (max-width:900px){#ncNoticePill{bottom:calc(86px + env(safe-area-inset-bottom,0px));left:12px}}' +
      '@media (max-width:520px){#ncNotice{padding:0;align-items:flex-end}.ncn .cn-nn{max-width:none;border-radius:22px 22px 0 0;max-height:94vh;max-height:94dvh;border-bottom:0}.ncn .cn-nt{font-size:19px;padding:16px 18px 4px}.ncn .cn-ns{padding:8px 18px 4px}.ncn .cn-nh{padding:15px 16px}.ncn .cn-nf{padding:12px 18px calc(16px + env(safe-area-inset-bottom,0px))}.ncn .cn-nr{flex-direction:column}.ncn .cn-bp,.ncn .cn-bs{flex:0 0 auto;width:100%}}' +
      '@media (prefers-reduced-motion:reduce){#ncNotice *,#ncNotice,#ncNoticePill{animation:none!important}}' +
      'html[data-theme="light"] #ncNotice{background:rgba(40,12,16,.5)}' +
      'html[data-theme="light"] .ncn .cn-nn{background:#fff;color:#2a1519;box-shadow:0 30px 90px rgba(90,10,25,.35),0 0 60px var(--glow)}' +
      'html[data-theme="light"] .ncn .cn-ns p{color:#43262c}html[data-theme="light"] .ncn .cn-ns .cn-st{background:#fbf3f4;border-color:#f0d9dc;color:#3a1d23}' +
      'html[data-theme="light"] .ncn .cn-ns .cn-cl{color:#5a0f1b;background:#fff0f1;border-color:#f3b4bb}html[data-theme="light"] .ncn .cn-nn.amber .cn-cl{color:#5a3300;background:#fff6e5;border-color:#f3d08a}html[data-theme="light"] .ncn .cn-nn.blue .cn-cl{color:#0c3a73;background:#eaf3ff;border-color:#a9cbf5}' +
      'html[data-theme="light"] .ncn .cn-nf{background:#faf5f5;border-top-color:#eddcde}html[data-theme="light"] .ncn .cn-bs{color:#3a1d23;background:#fff;border-color:#e0c3c7}html[data-theme="light"] .ncn .cn-bs:hover{background:#fbf0f1}' +
      'html[data-theme="light"] .ncn .cn-bl{color:#7c5a60}html[data-theme="light"] .ncn .cn-er{color:#b3122a}';
    document.head.appendChild(s);
  }

  var BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';

  /* plain text → readable blocks: numbered points (1️⃣ / 1.), call-outs (⏳ ⚠️ ❗) and paragraphs */
  function renderBody(txt) {
    var out = [];
    String(txt || '').split('\n').forEach(function (raw) {
      var line = raw.replace(/\s+$/, '');
      if (!line.trim()) { out.push('<div class="cn-sp"></div>'); return; }
      var m = line.match(/^\s*(\d{1,2})️?⃣\s*(.*)$/) || line.match(/^\s*(\d{1,2})[.)]\s+(.*)$/);
      if (m) { out.push('<div class="cn-st"><b>' + esc(m[1]) + '</b><span>' + esc(m[2]) + '</span></div>'); return; }
      if (/^\s*(⏳|⚠|❗|‼|⏰|🕒|🚨)/.test(line)) { out.push('<div class="cn-cl"><span>' + esc(line.trim()) + '</span></div>'); return; }
      out.push('<p>' + esc(line) + '</p>');
    });
    return out.join('');
  }
  function stamp(ts) {
    try {
      var d = new Date(ts), n = new Date(), hm = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (d.toDateString() === n.toDateString()) return t('today') + ', ' + hm;
      return d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ', ' + hm;
    } catch (e) { return ''; }
  }

  function build(n, total) {
    var tone = (n.tone === 'amber' || n.tone === 'blue') ? n.tone : '';
    var more = total > 1 ? '<span class="cn-nc">1 ' + esc(t('of')) + ' ' + total + '</span>' : '';
    return '<div class="cn-nn ' + tone + '">' +
      '<div class="cn-nh"><div class="cn-ni">' + BELL + '</div><div class="cn-nk"><div class="cn-nb">' + esc(t('badge')) + '</div><div class="cn-nw">Nordic Crypto · ' + esc(stamp(n.at || Date.now())) + '</div></div>' + more + '</div>' +
      '<div class="cn-nt" id="ncnT">' + esc(n.title) + '</div>' +
      '<div class="cn-ns" tabindex="0">' + renderBody(n.body) + '</div>' +
      '<div class="cn-nf"><div class="cn-er" id="ncnE" role="alert"></div><div class="cn-nr">' +
      '<button type="button" class="cn-bp" data-nn="ack" id="ncnOk">' + esc(t('read')) + '</button>' +
      (n.chat ? '<button type="button" class="cn-bs" data-nn="reply">' + esc(t('reply')) + '</button>' : '') +
      '</div>' + (n.force ? '' : '<button type="button" class="cn-bl" data-nn="later">' + esc(t('later')) + '</button>') + '</div></div>';
  }
  window.ncNoticeUI = { css: css, build: function (n) { return build(n, 1).replace(' id="ncnT"', '').replace(' id="ncnE"', '').replace(' id="ncnOk"', ''); } };

  function ensure() {
    css();
    if ($('ncNotice')) return;
    var w = document.createElement('div'); w.id = 'ncNotice'; w.className = 'ncn'; w.setAttribute('role', 'alertdialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'ncnT');
    document.body.appendChild(w);
    w.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-nn]'); if (!b) return;
      var a = b.getAttribute('data-nn');
      if (a === 'ack') done('ack'); else if (a === 'reply') done('reply'); else if (a === 'later') later();
    });
    var p = document.createElement('button'); p.id = 'ncNoticePill'; p.type = 'button';
    p.addEventListener('click', function () { show(); });
    document.body.appendChild(p);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && cur && $('ncNotice').classList.contains('on') && !cur.force) { e.stopPropagation(); later(); }
      if (e.key === 'Tab' && cur && $('ncNotice').classList.contains('on')) {
        var f = $('ncNotice').querySelectorAll('button:not(:disabled)'); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }, true);
  }

  function pending() { var now = Date.now(); return queue.filter(function (n) { return !(snooze[n.id] && snooze[n.id] > now); }); }

  function paintPill() {
    var p = $('ncNoticePill'); if (!p) return;
    var open = $('ncNotice') && $('ncNotice').classList.contains('on');
    var n = queue.length;
    if (n && !open) { p.innerHTML = BELL + '<span>' + esc(t('pill')) + (n > 1 ? ' (' + n + ')' : '') + '</span>'; p.classList.add('on'); } else p.classList.remove('on');
  }

  function show() {
    if (!queue.length || isAdm()) { hide(); return; }
    ensure();
    var n = queue[0]; cur = n;
    var w = $('ncNotice');
    w.innerHTML = build(n, queue.length);
    if (!w.classList.contains('on')) {
      lastFocus = document.activeElement;
      w.classList.add('on'); document.documentElement.style.overflow = 'hidden';
      try { if (navigator.vibrate) navigator.vibrate([70, 50, 70]); } catch (e) { }
    }
    paintPill();
    setTimeout(function () { var b = $('ncnOk'); if (b) b.focus(); }, 60);
  }
  function hide() {
    var w = $('ncNotice'); if (w) { w.classList.remove('on'); w.innerHTML = ''; }
    document.documentElement.style.overflow = '';
    cur = null; paintPill();
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) { }
  }
  function later() {
    if (!cur) return;
    snooze[cur.id] = Date.now() + 10 * 60000; saveSnooze();
    hide();
  }
  function done(kind) {
    if (!cur || busy) return;
    var n = cur, btns = $('ncNotice').querySelectorAll('button'), er = $('ncnE');
    busy = true; btns.forEach(function (b) { b.disabled = true; }); if (er) er.textContent = '';
    post('noticeAck', { id: n.id, kind: kind }).then(function (d) {
      busy = false;
      if (!d || d.ok === false) throw new Error('x');
      queue = queue.filter(function (x) { return x.id !== n.id; });
      delete snooze[n.id]; saveSnooze();
      hide();
      if (kind === 'reply') openChat();
      if (queue.length) setTimeout(show, 350);
    }).catch(function () {
      busy = false; btns.forEach(function (b) { b.disabled = false; });
      var e2 = $('ncnE'); if (e2) e2.textContent = t('err');
    });
  }
  function openChat() {
    try { var p = $('chatPanel'); if (typeof window.toggleChat === 'function' && (!p || p.style.display !== 'flex')) window.toggleChat(); } catch (e) { }
  }

  function merge(list) {
    var ids = {}; list.forEach(function (n) { ids[n.id] = 1; });
    queue = list.slice(0, 5);
    Object.keys(snooze).forEach(function (k) { if (!ids[k]) delete snooze[k]; });
    var open = $('ncNotice') && $('ncNotice').classList.contains('on');
    if (open && cur && !ids[cur.id]) { hide(); } /* withdrawn by the admin while it was open */
    var due = pending();
    if (!open && due.length) { queue = due.concat(queue.filter(function (n) { return due.indexOf(n) < 0; })); show(); }
    else if (!open) { cur = null; ensure(); paintPill(); }
  }
  var polling = false;
  function poll() {
    if (polling || !token() || isAdm() || document.hidden) return;
    polling = true;
    post('noticeMine').then(function (d) { if (d && d.ok && Array.isArray(d.notices)) merge(d.notices); }).catch(function () { }).then(function () { polling = false; });
  }
  function start() {
    setTimeout(poll, 1800);
    setInterval(poll, 45000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(poll, 300); });
    window.addEventListener('focus', function () { setTimeout(poll, 300); });
    setInterval(function () { if (!cur && queue.length && !($('ncNotice') && $('ncNotice').classList.contains('on'))) { var d = pending(); if (d.length) show(); } }, 20000);
  }
  window.ncNoticePoll = poll;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
