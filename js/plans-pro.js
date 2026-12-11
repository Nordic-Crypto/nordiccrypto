/* NordicCrypto plans-pro.js v2 — card plans (subscriptions), luxury edition.
   Standard / Plus / Premium / Metal. One big card at a time: swipe or tap the tabs, the card tilts and shines, the page colour and the
   button follow the plan. After an upgrade a full-screen "welcome" plays. The fee is taken from the USD balance by the server
   (worker actions planInfo / planChange / planCancel). Opens from the sidebar "Plans", the phone "More" sheet, the "Upgrade Plan"
   button, or window.NCPlans.open(). Both themes. Respects "reduce motion". */
(function () {
  'use strict';
  if (window.NCPlans) return;
  var WORKER = 'https://nordic-deposit-checker.otis-790.workers.dev';
  function tok() { try { return localStorage.getItem('session_token') || ''; } catch (e) { return ''; } }
  function role() { try { return localStorage.getItem('user_role') || ''; } catch (e) { return ''; } }
  function uname() { try { return (localStorage.getItem('user_name') || '').trim(); } catch (e) { return ''; } }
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
  function reduced() { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
  function buzz(p) { try { if (navigator.vibrate && !reduced()) navigator.vibrate(p); } catch (e) {} }

  /* colours per plan: c = main, c2 = deep, tx = text on the button, g = glow */
  var LOOK = {
    standard: { c: '#94a3b8', c2: '#334155', g: 'rgba(148,163,184,.30)', btn: 'linear-gradient(135deg,#cbd5e1,#94a3b8)', tx: '#0b1220', tag: '' },
    plus: { c: '#22d3ee', c2: '#1d4ed8', g: 'rgba(34,211,238,.34)', btn: 'linear-gradient(135deg,#67e8f9,#0ea5e9)', tx: '#04202b', tag: '' },
    premium: { c: '#a78bfa', c2: '#5b21b6', g: 'rgba(167,139,250,.40)', btn: 'linear-gradient(135deg,#c4b5fd,#7c3aed)', tx: '#12062e', tag: 'Recommended' },
    metal: { c: '#f1cf84', c2: '#8a6a1f', g: 'rgba(241,207,132,.38)', btn: 'linear-gradient(135deg,#fde9a8,#e0b24a 55%,#b9892a)', tx: '#2a1c04', tag: 'Best experience' }
  };
  var ORDER = ['standard', 'plus', 'premium', 'metal'];

  /* ---------- card art ---------- */
  var CHIP = '<svg viewBox="0 0 48 36" class="pa-chip"><defs><linearGradient id="chg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e2a1"/><stop offset=".55" stop-color="#d4a843"/><stop offset="1" stop-color="#a97c24"/></linearGradient></defs><rect width="48" height="36" rx="7" fill="url(#chg)"/><path d="M0 12h48M0 24h48M16 0v36M32 0v36" stroke="rgba(60,40,5,.45)" stroke-width="1.2" fill="none"/><rect x="16" y="12" width="16" height="12" fill="rgba(255,255,255,.18)"/></svg>';
  var NFC = '<svg viewBox="0 0 24 24" class="pa-nfc" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8.5 8.5a5 5 0 010 7M12 6a8.5 8.5 0 010 12M15.5 3.5a12 12 0 010 17"/></svg>';
  function art(id, big) {
    var nm = uname().toUpperCase().slice(0, 22) || 'NORDIC MEMBER';
    var names = { standard: 'STANDARD', plus: 'PLUS', premium: 'PREMIUM', metal: 'METAL' };
    return '<div class="pa pa-' + id + (big ? ' big' : '') + '"><i class="pa-sheen"></i><i class="pa-grain"></i>' +
      '<div class="pa-top"><span class="pa-logo"><b>N</b>NORDIC CRYPTO</span><span class="pa-tier">' + names[id] + '</span></div>' +
      '<div class="pa-mid">' + CHIP + NFC + '</div>' +
      '<div class="pa-num">••••&nbsp;&nbsp;••••&nbsp;&nbsp;••••&nbsp;&nbsp;' + (id === 'metal' ? '0001' : id === 'premium' ? '2026' : id === 'plus' ? '1212' : '4821') + '</div>' +
      '<div class="pa-bot"><span>' + esc(nm) + '</span><span class="pa-v">VISA</span></div></div>';
  }

  var CSS =
    '#plOv{--c:#94a3b8;--c2:#334155;--g:rgba(148,163,184,.3);position:fixed;inset:0;z-index:99996;display:none;flex-direction:column;color:#eef2f8;font-family:inherit;overflow:hidden;background:#06080e}' +
    '#plOv:before{content:"";position:absolute;inset:-20%;background:radial-gradient(600px 420px at 50% 28%,var(--g),transparent 70%),radial-gradient(900px 600px at 80% 110%,rgba(255,255,255,.04),transparent 60%);transition:background .6s ease;pointer-events:none}' +
    '#plOv.on{display:flex;animation:plIn .3s ease}@keyframes plIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}' +
    '#plOv>*{position:relative}' +
    '#plOv .pl-top{display:flex;align-items:center;gap:12px;padding:calc(12px + env(safe-area-inset-top)) 16px 4px}' +
    '#plOv .pl-x{width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:inherit;font-size:20px;cursor:pointer;flex:none}' +
    '#plOv .pl-h{font-size:1.1rem;font-weight:800;letter-spacing:.01em}#plOv .pl-sub{font-size:.78rem;opacity:.62;margin-top:1px}' +
    '#plOv .pl-tabs{display:flex;gap:6px;margin:10px 16px 0;padding:4px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);max-width:440px;align-self:center;width:calc(100% - 32px);box-sizing:border-box}' +
    '#plOv .pl-tab{flex:1;min-height:40px;border:0;border-radius:12px;background:transparent;color:inherit;opacity:.65;font:700 .84rem inherit;cursor:pointer;position:relative;transition:all .25s}' +
    '#plOv .pl-tab.on{opacity:1;background:var(--btn);color:var(--tx);box-shadow:0 6px 18px var(--g)}#plOv .pl-tab i{position:absolute;top:5px;right:7px;width:6px;height:6px;border-radius:50%;background:#34d399}' +
    '#plOv .pl-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding-bottom:calc(120px + env(safe-area-inset-bottom));touch-action:pan-y}' +
    '#plOv .pl-stage{max-width:520px;margin:0 auto;padding:18px 20px 0;text-align:center}' +
    '#plOv .pl-rib{display:inline-block;min-height:26px;margin-bottom:10px;padding:5px 14px;border-radius:99px;font-size:.7rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;background:rgba(255,255,255,.08);border:1px solid var(--c);color:var(--c)}' +
    '#plOv .pl-3d{perspective:900px;width:min(330px,80vw);margin:0 auto 22px}#plOv .pl-tilt{transform-style:preserve-3d;transition:transform .25s ease-out;will-change:transform;animation:plFloat 6s ease-in-out infinite}@keyframes plFloat{50%{transform:translateY(-7px)}}' +
    '#plOv .pl-tilt.sw{animation:plSwap .5s cubic-bezier(.2,.9,.25,1.05)}@keyframes plSwap{from{opacity:0;transform:translateX(var(--sx,40px)) rotateY(var(--sr,-18deg)) scale(.92)}to{opacity:1;transform:none}}' +
    '#plOv .pl-n{font-size:2rem;font-weight:800;letter-spacing:-.02em;margin:0}' +
    '#plOv .pl-pr{margin:6px 0 2px;font-size:2.3rem;font-weight:800;letter-spacing:-.03em;color:var(--c)}#plOv .pl-pr small{font-size:.95rem;font-weight:600;opacity:.75;color:inherit}' +
    '#plOv .pl-day{font-size:.82rem;opacity:.62;margin-bottom:18px}' +
    '#plOv .pl-ul{list-style:none;margin:0 auto;padding:16px 18px;max-width:400px;display:flex;flex-direction:column;gap:13px;text-align:left;border-radius:20px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);backdrop-filter:none;-webkit-backdrop-filter:none}' +
    '#plOv .pl-ul li{display:flex;gap:12px;align-items:center;font-size:.93rem;line-height:1.3;animation:plLi .45s ease both}@keyframes plLi{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}' +
    '#plOv .pl-ul li i{flex:none;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(135deg,var(--c),var(--c2));color:#fff}#plOv .pl-ul li i svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '#plOv .pl-bar{position:absolute;left:0;right:0;bottom:0;padding:14px 16px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(to top,#06080e 55%,rgba(6,8,14,0));z-index:2}' +
    '#plOv .pl-bar .in{max-width:440px;margin:0 auto}' +
    '#plOv .pl-cta{position:relative;overflow:hidden;width:100%;min-height:56px;border:0;border-radius:18px;background:var(--btn);color:var(--tx);font:800 1.02rem inherit;letter-spacing:.01em;cursor:pointer;box-shadow:0 12px 34px var(--g),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .15s}#plOv .pl-cta:active{transform:scale(.98)}' +
    '#plOv .pl-cta:disabled{opacity:.5;box-shadow:none;cursor:default}' +
    '#plOv .pl-cta:not(:disabled):after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-18deg);animation:plBtn 3.2s ease-in-out infinite}@keyframes plBtn{0%,55%{left:-60%}100%{left:140%}}' +
    '#plOv .pl-note{margin-top:8px;text-align:center;font-size:.74rem;opacity:.58}' +
    '#plOv .pl-box{max-width:520px;margin:22px auto 0;padding:16px;border-radius:20px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);box-sizing:border-box;width:calc(100% - 40px)}' +
    '#plOv .pl-box h4{margin:0 0 8px;font-size:.74rem;letter-spacing:.1em;text-transform:uppercase;opacity:.6}' +
    '#plOv .pl-line{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid rgba(255,255,255,.07);font-size:.9rem}#plOv .pl-line:first-of-type{border-top:0}#plOv .pl-line span:last-child{text-align:right;font-weight:600}' +
    '#plOv .pl-lk{background:none;border:0;color:var(--c);font:700 .88rem inherit;cursor:pointer;padding:8px 0}' +
    '#plOv .pl-cmp{width:100%;border-collapse:collapse;font-size:.8rem}#plOv .pl-cmp th,#plOv .pl-cmp td{padding:9px 4px;text-align:center;border-top:1px solid rgba(255,255,255,.07)}#plOv .pl-cmp th:first-child,#plOv .pl-cmp td:first-child{text-align:left;opacity:.7;padding-left:0}#plOv .pl-cmp thead th{border-top:0;font-size:.74rem;letter-spacing:.04em;text-transform:uppercase}#plOv .pl-cmp .hl{background:rgba(255,255,255,.06);font-weight:700}' +
    '#plOv .pl-dots{display:flex;gap:7px;justify-content:center;margin:0 0 14px}#plOv .pl-dots i{width:7px;height:7px;border-radius:99px;background:rgba(255,255,255,.25);transition:all .3s}#plOv .pl-dots i.on{width:22px;background:var(--c)}' +
    /* card art */
    '.pa{position:relative;aspect-ratio:1.586;border-radius:20px;padding:5.5% 6%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;color:#fff;overflow:hidden;text-align:left;box-shadow:0 26px 50px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.12) inset}' +
    '.pa i.pa-sheen{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.28) 48%,transparent 66%);transform:translateX(-120%);animation:paSh 5s ease-in-out infinite;pointer-events:none}@keyframes paSh{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}' +
    '.pa i.pa-grain{position:absolute;inset:0;opacity:.5;pointer-events:none;mix-blend-mode:overlay}' +
    '.pa-top{display:flex;justify-content:space-between;align-items:center;font-size:.62rem;letter-spacing:.2em;font-weight:800}.pa-logo{display:flex;align-items:center;gap:7px}.pa-logo b{width:20px;height:20px;border-radius:7px;display:grid;place-items:center;background:rgba(255,255,255,.2);font-size:.75rem;letter-spacing:0}' +
    '.pa-tier{opacity:.9}.pa-mid{display:flex;align-items:center;justify-content:space-between}.pa-chip{width:15%;min-width:38px}.pa-nfc{width:9%;min-width:24px;opacity:.85}' +
    '.pa-num{font:600 .95rem ui-monospace,Menlo,Consolas,monospace;letter-spacing:.1em;opacity:.95;text-shadow:0 1px 2px rgba(0,0,0,.4)}' +
    '.pa-bot{display:flex;justify-content:space-between;align-items:flex-end;font-size:.66rem;letter-spacing:.14em;font-weight:700}.pa-v{font-style:italic;font-size:1.05rem;font-weight:900;letter-spacing:.02em}' +
    '.pa-standard{background:radial-gradient(120% 90% at 0 0,#475569,#1e293b 55%,#0b1018)}.pa-standard .pa-grain{background-image:radial-gradient(rgba(255,255,255,.18) 1px,transparent 1px);background-size:5px 5px}' +
    '.pa-plus{background:radial-gradient(120% 100% at 0 0,#22d3ee,#1d4ed8 52%,#0b1b4d);box-shadow:0 26px 54px rgba(14,116,144,.45),0 0 0 1px rgba(255,255,255,.2) inset}.pa-plus .pa-grain{background:linear-gradient(135deg,rgba(255,255,255,.35),transparent 40%)}' +
    '.pa-premium{background:radial-gradient(120% 100% at 0 0,#a78bfa,#6d28d9 45%,#1a0b46 85%);box-shadow:0 26px 58px rgba(109,40,217,.5),0 0 0 1px rgba(255,255,255,.22) inset}.pa-premium .pa-grain{background:conic-gradient(from 210deg at 70% 30%,rgba(255,0,170,.25),rgba(0,200,255,.25),rgba(255,230,0,.2),rgba(255,0,170,.25));opacity:.55}' +
    '.pa-metal{color:#f1d58f;background:linear-gradient(135deg,#2a2a30 0%,#0d0d10 45%,#1c1c21 100%);box-shadow:0 30px 64px rgba(0,0,0,.7),0 0 38px rgba(241,207,132,.22),0 0 0 1.5px rgba(241,207,132,.65) inset}' +
    '.pa-metal .pa-grain{background:repeating-linear-gradient(90deg,rgba(255,255,255,.06) 0 1px,transparent 1px 3px);opacity:.8}.pa-metal .pa-logo b{background:linear-gradient(135deg,#fde9a8,#b9892a);color:#2a1c04}.pa-metal .pa-num{text-shadow:0 1px 0 rgba(0,0,0,.6),0 0 12px rgba(241,207,132,.25)}' +
    '.pa-metal i.pa-sheen{background:linear-gradient(115deg,transparent 30%,rgba(255,235,170,.38) 48%,transparent 66%)}' +
    /* confirm sheet */
    '#plCf{position:fixed;inset:0;z-index:99998;display:none;align-items:flex-end;justify-content:center;background:rgba(2,6,12,.72);backdrop-filter:none;-webkit-backdrop-filter:none}#plCf.on{display:flex}' +
    '#plCf .pc-b{width:100%;max-width:460px;background:#0e1622;color:#e8eef7;border:1px solid rgba(255,255,255,.12);border-radius:26px 26px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));animation:plIn .22s ease}' +
    '@media(min-width:700px){#plCf{align-items:center}#plCf .pc-b{border-radius:26px}}' +
    '#plCf h3{margin:0 0 6px;font-size:1.2rem}#plCf p{margin:0 0 16px;font-size:.9rem;opacity:.8;line-height:1.45}#plCf .pc-r{display:flex;gap:10px}#plCf button{flex:1;min-height:50px;border-radius:15px;border:0;font:800 .95rem inherit;cursor:pointer}#plCf .pc-ok{background:linear-gradient(135deg,#7ff0d0,#34d3a8);color:#06231b}#plCf .pc-no{background:rgba(255,255,255,.1);color:inherit}' +
    /* welcome screen */
    '#plWin{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:#05070c;color:#fff;text-align:center;overflow:hidden;opacity:0;animation:wIn .5s ease forwards}@keyframes wIn{to{opacity:1}}' +
    '#plWin:before{content:"";position:absolute;inset:-30%;background:radial-gradient(closest-side,var(--g),transparent 70%);opacity:.9}' +
    '#plWin>*{position:relative}' +
    '#plWin .w-card{width:min(320px,78vw);margin-bottom:26px;animation:wFly 1.2s cubic-bezier(.2,.9,.25,1.05) .15s both}@keyframes wFly{from{opacity:0;transform:translateY(80px) rotateX(55deg) rotateY(-25deg) scale(.7)}60%{transform:translateY(-8px) rotateX(0) rotateY(0) scale(1.04)}to{opacity:1;transform:none}}' +
    '#plWin .w-k{font-size:.78rem;letter-spacing:.28em;text-transform:uppercase;color:var(--c);opacity:0;animation:wUp .6s ease 1s forwards}#plWin h2{margin:6px 0 4px;font-size:2.3rem;letter-spacing:-.02em;opacity:0;animation:wUp .6s ease 1.15s forwards}#plWin p{margin:0 0 18px;opacity:0;color:#b8c1d1;font-size:.95rem;animation:wUp .6s ease 1.3s forwards}' +
    '@keyframes wUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '#plWin ul{list-style:none;margin:0 0 22px;padding:0;display:flex;flex-direction:column;gap:8px;font-size:.9rem;text-align:left}#plWin li{opacity:0;animation:wUp .5s ease forwards;display:flex;gap:10px;align-items:center}#plWin li:before{content:"✓";flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:.72rem;font-weight:900;background:var(--c);color:#111}' +
    '#plWin button{min-height:54px;padding:0 44px;border:0;border-radius:17px;font:800 1rem inherit;cursor:pointer;background:var(--btn);color:var(--tx);box-shadow:0 12px 34px var(--g);opacity:0;animation:wUp .5s ease 2.3s forwards}' +
    '#plWin .sp{position:absolute;width:7px;height:7px;border-radius:50%;background:var(--c);left:50%;top:38%;opacity:0;animation:wSp 2.4s cubic-bezier(.12,.7,.3,1) forwards}@keyframes wSp{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.2)}}' +
    '#plOv .pl-3d .pa{box-shadow:0 0 0 1px rgba(255,255,255,.14) inset}#plOv .pl-3d{position:relative}#plOv .pl-3d:after{content:"";position:absolute;left:8%;right:8%;bottom:-14px;height:26px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.5),transparent);z-index:-1;pointer-events:none}#plOv .pl-3d .pa-metal{box-shadow:0 0 0 1.5px rgba(241,207,132,.65) inset}' +
    'html.pl-open #holSnow,html.pl-open .hol-garland{display:none!important}' +
    '@media(min-width:900px){#plOv .pl-stage{max-width:560px}}' +
    /* light theme: warm champagne page, the cards stay as they are */
    'html[data-theme="light"] #plOv{background:#f7f3ea;color:#1c1a14}html[data-theme="light"] #plOv:before{background:radial-gradient(600px 420px at 50% 28%,var(--g),transparent 70%)}' +
    'html[data-theme="light"] #plOv .pl-x{border-color:rgba(60,45,10,.2);background:#fff}html[data-theme="light"] #plOv .pl-tabs{background:rgba(60,45,10,.06);border-color:rgba(60,45,10,.1)}' +
    'html[data-theme="light"] #plOv .pl-ul,html[data-theme="light"] #plOv .pl-box{background:rgba(255,255,255,.78);border-color:rgba(60,45,10,.12)}html[data-theme="light"] #plOv .pl-line{border-color:rgba(60,45,10,.1)}html[data-theme="light"] #plOv .pl-cmp th,html[data-theme="light"] #plOv .pl-cmp td{border-color:rgba(60,45,10,.1)}html[data-theme="light"] #plOv .pl-cmp .hl{background:rgba(60,45,10,.06)}' +
    'html[data-theme="light"] #plOv .pl-bar{background:linear-gradient(to top,#f7f3ea 55%,rgba(247,243,234,0))}html[data-theme="light"] #plOv .pl-pr,html[data-theme="light"] #plOv .pl-lk,html[data-theme="light"] #plOv .pl-rib{color:var(--c2)}html[data-theme="light"] #plOv .pl-rib{background:#fff;border-color:var(--c2)}html[data-theme="light"] #plOv .pl-dots i{background:rgba(60,45,10,.2)}' +
    'html[data-theme="light"] #plCf .pc-b{background:#fff;color:#1c1a14;border-color:rgba(60,45,10,.12)}html[data-theme="light"] #plCf .pc-no{background:#f1ede2}' +
    '@media(prefers-reduced-motion:reduce){#plOv .pl-tilt,#plOv .pl-cta:after,.pa i.pa-sheen,#plWin:before{animation:none!important}#plOv.on,#plWin .w-card,#plWin *{animation-duration:.01s!important;animation-delay:0s!important}}';
  function css() { if ($('#plCss')) return; var s = document.createElement('style'); s.id = 'plCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* perk -> little icon */
  var IC = {
    card: '<path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M3 10h18M7 15h3"/>',
    book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><circle cx="12" cy="10" r="2"/><path d="M8.5 16c.6-1.6 2-2.2 3.5-2.2s2.9.6 3.5 2.2"/>',
    chat: '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8h14v-8M8 8a2.5 2.5 0 110-5c2 0 4 2 4 5 0 0 2-5 4-5a2.5 2.5 0 110 5"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 1.9 0 2.6 5.2 1.2 5.2 3.9 0 1.2-1.1 2-2.7 2-1.2 0-2.2-.5-2.7-1.4M12 6.5V8m0 8v1.5"/>',
    all: '<path d="M5 12l4.5 4.5L19 7"/>'
  };
  function icOf(p) { p = String(p).toLowerCase(); return /everything/.test(p) ? 'all' : /card design|virtual card|metal card/.test(p) ? 'card' : /recipient/.test(p) ? 'book' : /support|replies/.test(p) ? 'chat' : /early|feature/.test(p) ? 'bolt' : /cashback/.test(p) ? 'coin' : /free physical/.test(p) ? 'gift' : 'star'; }
  function supportOf(c) { var s = c.perks.join(' '); return /Dedicated/.test(s) ? 'Dedicated' : /Priority/.test(s) ? 'Priority' : /Faster/.test(s) ? 'Faster' : 'Standard'; }
  function recOf(c) { var m = c.perks.join(' ').match(/up to (\d+)/); return m ? m[1] : '—'; }

  var DATA = null, busy = false, FOCUS = null;

  function applyLook(ov, id) {
    var L = LOOK[id] || LOOK.standard;
    ov.style.setProperty('--c', L.c); ov.style.setProperty('--c2', L.c2); ov.style.setProperty('--g', L.g); ov.style.setProperty('--btn', L.btn); ov.style.setProperty('--tx', L.tx);
  }
  function ctaFor(c, cur) {
    var curI = ORDER.indexOf(cur.id), i = ORDER.indexOf(c.id), isPend = cur.pending === c.id;
    if (c.id === cur.id) return cur.pending ? { t: T('Cancel the switch'), act: 'unpend', dis: false } : { t: T('Your plan'), act: '', dis: true };
    if (i > curI) return { t: T('Upgrade to') + ' ' + c.name + (c.price ? ' · ' + money(c.price) + ' / ' + T('month') : ''), act: 'up', dis: false };
    return { t: isPend ? T('Switch scheduled') : T('Switch at renewal'), act: 'down', dis: isPend };
  }
  function render(dir) {
    var ov = $('#plOv'); if (!ov || !DATA) return;
    var cur = DATA.plan, cat = DATA.catalog;
    if (FOCUS == null) { var ci = ORDER.indexOf(cur.id); FOCUS = ci < 2 ? 2 : 3; }
    var c = cat[FOCUS] || cat[0], L = LOOK[c.id];
    applyLook(ov, c.id);
    /* tabs */
    ov.querySelector('.pl-tabs').innerHTML = cat.map(function (x, i) { return '<button type="button" class="pl-tab' + (i === FOCUS ? ' on' : '') + '" data-i="' + i + '">' + esc(x.name) + (x.id === cur.id ? '<i title="' + esc(T('Current')) + '"></i>' : '') + '</button>'; }).join('');
    var cta = ctaFor(c, cur);
    var rib = x_rib(c, cur);
    var day = c.price ? '≈ ' + money(c.price / 30) + ' ' + T('a day') : T('Free forever');
    var perks = c.perks.map(function (p, k) { return '<li style="animation-delay:' + (k * 70 + 120) + 'ms"><i><svg viewBox="0 0 24 24">' + IC[icOf(p)] + '</svg></i><span>' + esc(T(p)) + '</span></li>'; }).join('');
    var lines = '';
    if (cur.id !== 'standard') {
      lines += '<div class="pl-line"><span>' + esc(T('Plan')) + '</span><span>' + esc(cur.name) + ' · ' + money(cur.price) + ' / ' + esc(T('month')) + '</span></div>';
      lines += '<div class="pl-line"><span>' + esc(cur.autoRenew ? T('Renews on') : T('Ends on')) + '</span><span>' + esc(dt(cur.renewAt)) + '</span></div>';
      if (cur.pending) lines += '<div class="pl-line"><span>' + esc(T('Next plan')) + '</span><span>' + esc(cur.pending.charAt(0).toUpperCase() + cur.pending.slice(1)) + '</span></div>';
    } else lines += '<div class="pl-line"><span>' + esc(T('Plan')) + '</span><span>Standard · ' + esc(T('Free')) + '</span></div>';
    lines += '<div class="pl-line"><span>' + esc(T('Paid from your USD balance')) + '</span><span>' + money(DATA.usd) + '</span></div>';
    var manage = cur.id !== 'standard' ? '<button class="pl-lk" data-act="auto">' + esc(cur.autoRenew ? T('Cancel subscription') : T('Turn renewal back on')) + '</button>' : '';
    var hist = (cur.history || []).filter(function (h) { return h.fee > 0; }).slice(0, 5).map(function (h) { return '<div class="pl-line"><span>' + esc(dt(h.ts)) + ' · ' + esc(h.to.charAt(0).toUpperCase() + h.to.slice(1)) + '</span><span>−' + money(h.fee) + '</span></div>'; }).join('');
    var cmp = '<table class="pl-cmp"><thead><tr><th></th>' + cat.map(function (x, i) { return '<th class="' + (i === FOCUS ? 'hl' : '') + '">' + esc(x.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      row(T('Price'), cat.map(function (x) { return x.price ? money(x.price) : T('Free'); })) +
      row(T('Card'), cat.map(function (x) { return x.card.replace(' card', ''); })) +
      row(T('Saved recipients'), cat.map(recOf)) +
      row(T('Support'), cat.map(function (x) { return T(supportOf(x)); })) + '</tbody></table>';
    function row(l, vals) { return '<tr><td>' + esc(l) + '</td>' + vals.map(function (v, i) { return '<td class="' + (i === FOCUS ? 'hl' : '') + '">' + esc(v) + '</td>'; }).join('') + '</tr>'; }
    ov.querySelector('.pl-body').innerHTML =
      '<div class="pl-stage" data-stage><div class="pl-rib">' + esc(rib) + '</div>' +
      '<div class="pl-3d"><div class="pl-tilt' + (dir ? ' sw' : '') + '" style="' + (dir ? '--sx:' + (dir * 46) + 'px;--sr:' + (dir * -18) + 'deg' : '') + '">' + art(c.id, true) + '</div></div>' +
      '<div class="pl-dots">' + cat.map(function (x, i) { return '<i class="' + (i === FOCUS ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<h2 class="pl-n">' + esc(c.name) + '</h2><div class="pl-pr">' + (c.price ? money(c.price) + ' <small>/ ' + esc(T('month')) + '</small>' : esc(T('Free'))) + '</div><div class="pl-day">' + esc(day) + '</div>' +
      '<ul class="pl-ul">' + perks + '</ul></div>' +
      '<div class="pl-box"><h4>' + esc(T('Compare plans')) + '</h4>' + cmp + '</div>' +
      '<div class="pl-box"><h4>' + esc(T('Your subscription')) + '</h4>' + lines + manage + '</div>' +
      (hist ? '<div class="pl-box"><h4>' + esc(T('Payments')) + '</h4>' + hist + '</div>' : '') +
      '<div class="pl-box" style="opacity:.75;font-size:.8rem;line-height:1.5">' + esc(T('The monthly fee is taken from your USD balance. Upgrading credits the unused part of your current plan. Downgrading or cancelling takes effect at the end of the paid month, nothing is charged again.')) + '</div>';
    ov.querySelector('.pl-bar').innerHTML = '<div class="in"><button class="pl-cta" type="button" data-act="' + cta.act + '" data-id="' + c.id + '"' + (cta.dis ? ' disabled' : '') + '>' + esc(cta.t) + '</button><div class="pl-note">' + esc(T('Pay monthly, change or cancel any time')) + '</div></div>';
    bindTilt(ov);
  }
  function x_rib(c, cur) { if (c.id === cur.id) return T('Current'); var t = LOOK[c.id].tag; return t ? T(t) : (ORDER.indexOf(c.id) > ORDER.indexOf(cur.id) ? T('Upgrade') : T('Plan')); }

  /* the card follows the finger / pointer */
  function bindTilt(ov) {
    var w = $('.pl-3d', ov), t = $('.pl-tilt', ov); if (!w || !t || reduced()) return;
    function mv(x, y) { var r = w.getBoundingClientRect(), dx = (x - r.left) / r.width - .5, dy = (y - r.top) / r.height - .5; t.style.animation = 'none'; t.style.transform = 'rotateY(' + (dx * 22).toFixed(1) + 'deg) rotateX(' + (-dy * 18).toFixed(1) + 'deg)'; }
    function rs() { t.style.transform = ''; t.style.animation = ''; }
    w.onpointermove = function (e) { if (e.pointerType === 'touch') return; mv(e.clientX, e.clientY); }; w.onpointerleave = rs;
    w.ontouchmove = function (e) { var q = e.touches[0]; if (q) mv(q.clientX, q.clientY); }; w.ontouchend = rs;
  }

  function go(i, dir) {
    var n = ORDER.length; i = Math.max(0, Math.min(n - 1, i)); if (i === FOCUS) return;
    dir = dir || (i > FOCUS ? 1 : -1); FOCUS = i; buzz(8); render(dir);
    var b = $('#plOv .pl-body'); if (b) b.scrollTop = Math.min(b.scrollTop, 0);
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

  /* full-screen welcome after an upgrade */
  function welcome(id, name, perks) {
    var old = $('#plWin'); if (old) old.remove();
    var L = LOOK[id] || LOOK.standard, w = document.createElement('div'); w.id = 'plWin';
    w.style.cssText = '--c:' + L.c + ';--g:' + L.g + ';--btn:' + L.btn + ';--tx:' + L.tx;
    var sp = ''; if (!reduced()) for (var i = 0; i < 16; i++) { var a = Math.random() * 6.283, d = 120 + Math.random() * 190; sp += '<i class="sp" style="--x:' + Math.round(Math.cos(a) * d) + 'px;--y:' + Math.round(Math.sin(a) * d - 40) + 'px;animation-delay:' + (0.9 + Math.random() * 0.5).toFixed(2) + 's;width:' + (4 + Math.random() * 6).toFixed(1) + 'px;height:' + (4 + Math.random() * 6).toFixed(1) + 'px"></i>'; }
    w.innerHTML = sp + '<div class="w-card" style="perspective:900px">' + art(id, true) + '</div><div class="w-k">' + esc(T('Welcome to')) + '</div><h2>' + esc(name) + '</h2><p>' + esc(T('Your plan is active.')) + '</p>' +
      '<ul>' + perks.slice(0, 4).map(function (p, k) { return '<li style="animation-delay:' + (1.5 + k * 0.18).toFixed(2) + 's">' + esc(T(p)) + '</li>'; }).join('') + '</ul><button type="button">' + esc(T('Continue')) + '</button>';
    document.body.appendChild(w); buzz([30, 50, 30, 50, 90]); setTimeout(function () { if (w.parentNode) w.remove(); }, 20000);
    w.querySelector('button').onclick = function () { w.style.transition = 'opacity .3s'; w.style.opacity = '0'; setTimeout(function () { w.remove(); }, 320); };
  }

  function refresh(quiet) {
    return api('planInfo').then(function (r) {
      if (r && r.ok) { DATA = r; try { window.__ncPlan = r.plan; document.dispatchEvent(new CustomEvent('nc:plan', { detail: r.plan })); } catch (e) {} render(); }
      else if (!quiet) toast(r && r.error || 'Could not load plans', true);
      return r;
    });
  }
  function act(a, id) {
    if (busy || !DATA) return; busy = true;
    var p, c = DATA.catalog.filter(function (x) { return x.id === id; })[0] || DATA.catalog[0];
    if (a === 'up') {
      p = confirmBox(T('Upgrade to') + ' ' + c.name + '?', c.price ? T('You will pay up to') + ' ' + money(c.price) + ' ' + T('now from your USD balance. The unused part of your current plan is credited. It then renews every month until you cancel.') : T('Switch to the free plan?'), c.price ? T('Pay and upgrade') : T('Confirm')).then(function (ok) { return ok ? api('planChange', { plan: id }) : null; });
    } else if (a === 'down') {
      p = confirmBox(T('Switch to') + ' ' + c.name + '?', T('Your current plan stays active until') + ' ' + dt(DATA.plan.renewAt) + '. ' + T('Then you move to') + ' ' + c.name + '. ' + T('Nothing is refunded.'), T('Confirm')).then(function (ok) { return ok ? api('planChange', { plan: id }) : null; });
    } else if (a === 'unpend') { p = api('planChange', { plan: DATA.plan.id }); }
    else if (a === 'auto') {
      var on = !DATA.plan.autoRenew;
      p = (on ? Promise.resolve(true) : confirmBox(T('Cancel subscription?'), T('You keep your plan until') + ' ' + dt(DATA.plan.renewAt) + ', ' + T('then you move to Standard. You will not be charged again.'), T('Cancel subscription'))).then(function (ok) { return ok ? api('planCancel', { on: on }) : null; });
    }
    (p || Promise.resolve(null)).then(function (r) {
      busy = false;
      if (!r) return;
      if (r.ok) {
        DATA = r; render();
        try { window.__ncPlan = r.plan; document.dispatchEvent(new CustomEvent('nc:plan', { detail: r.plan })); } catch (e) {}
        setTimeout(sync, 900);
        if (a === 'up' && r.plan.id === id) welcome(id, c.name, c.perks); else toast(T('Saved'));
      } else toast(r.error || 'Something went wrong', true);
    });
  }


  /* pull the fresh balance + purchase history into the open app, without waiting for the 20 s throttled refresh */
  function sync() {
    api('getUserState').then(function (d) {
      if (!d || d.ok === false) return;
      try {
        if (typeof st !== 'undefined' && st) {
          if (typeof d.usd === 'number') st.usd = d.usd;
          if (d.txs) st.txs = d.txs; if (d.notifications) st.notifications = d.notifications;
          if (d.card !== undefined) st.card = d.card; if (d.plan) st.plan = d.plan;
          if (typeof render === 'function') render();
        }
      } catch (e) {}
    });
  }
  /* "Your plan" row in Settings → Profile */
  function badge() {
    var host = $('#settingsRole'); if (!host) return;
    var row = $('#plSetRow');
    if (!row) { row = document.createElement('div'); row.id = 'plSetRow'; row.style.cssText = 'margin-top:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px'; host.parentNode.appendChild(row); }
    var p = DATA && DATA.plan; if (!p) { row.innerHTML = ''; return; }
    var L = LOOK[p.id] || LOOK.standard;
    row.innerHTML = '<span style="padding:4px 12px;border-radius:999px;font-weight:800;background:' + L.btn + ';color:' + L.tx + '">' + esc(p.name) + '</span><span style="opacity:.7">' + (p.price ? esc(T('Renews on')) + ' ' + esc(dt(p.renewAt)) : esc(T('Free forever'))) + '</span><a href="#" id="plSetGo" style="margin-left:auto;font-weight:700;color:inherit;text-decoration:underline">' + esc(T('Upgrade')) + '</a>';
    var g = $('#plSetGo'); if (g) g.onclick = function (e) { e.preventDefault(); open(); };
  }
  document.addEventListener('nc:plan', function () { try { badge(); } catch (e) {} });

  function build() {
    css(); var ov = $('#plOv'); if (ov) return ov;
    ov = document.createElement('div'); ov.id = 'plOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Plans');
    applyLook(ov, 'premium');
    ov.innerHTML = '<div class="pl-top"><button class="pl-x" aria-label="Close">×</button><div><div class="pl-h">' + esc(T('Choose your plan')) + '</div><div class="pl-sub">' + esc(T('Pay monthly, change or cancel any time')) + '</div></div></div><div class="pl-tabs"></div><div class="pl-body"><div style="padding:60px 20px;text-align:center;opacity:.6">' + esc(T('Loading…')) + '</div></div><div class="pl-bar"></div>';
    document.body.appendChild(ov);
    ov.querySelector('.pl-x').onclick = close;
    ov.addEventListener('click', function (e) {
      var t = e.target.closest('.pl-tab'); if (t) { go(Number(t.getAttribute('data-i'))); return; }
      var b = e.target.closest('[data-act]'); if (b && !b.disabled) { var a = b.getAttribute('data-act'); if (a) act(a, b.getAttribute('data-id')); }
    });
    /* swipe left / right on the card area */
    var x0 = null, y0 = 0;
    ov.addEventListener('touchstart', function (e) { var s = e.target.closest('[data-stage]'); if (!s) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    ov.addEventListener('touchend', function (e) { if (x0 == null) return; var q = e.changedTouches[0], dx = q.clientX - x0, dy = q.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(FOCUS + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }, { passive: true });
    return ov;
  }
  function open() {
    if (role() === 'admin') return;
    var ov = build(); ov.classList.add('on'); document.documentElement.style.overflow = 'hidden'; document.documentElement.classList.add('pl-open');
    if (DATA) render(); refresh();
  }
  function close() { var ov = $('#plOv'); if (ov) ov.classList.remove('on'); document.documentElement.style.overflow = ''; document.documentElement.classList.remove('pl-open'); }
  document.addEventListener('keydown', function (e) {
    if (!$('#plOv.on') || $('#plCf.on') || $('#plWin')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(FOCUS + 1, 1); else if (e.key === 'ArrowLeft') go(FOCUS - 1, -1);
  });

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
    if (tok() && role() !== 'admin') setTimeout(function () { refresh(true).then(function () { try { badge(); } catch (e) {} }); }, 5000);   /* also lets the server take a renewal that is due */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 2500);
  window.NCPlans = { open: open, close: close, refresh: refresh };
})();
