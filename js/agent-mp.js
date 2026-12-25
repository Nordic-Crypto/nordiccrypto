/* NordicCrypto agent-mp.js v1 — agent desk "Messenger Pro": its own full screen (conversations → chat with request cards → client panel).
   It sits on top of the working desk (agent-desk.js) and reuses its engine: opening a chat, loading the client card,
   approve / reject, add funds, notices. If anything fails the screen removes itself and the old desk is shown again. */
(function () {
  'use strict';
  if (window.__agm) return; window.__agm = 1;
  try { if (sessionStorage.getItem('agm_off') === '1') return; } catch (e) { }
  var S = { list: [], q: '', flt: 'all', cur: '', msgs: [], loc: [], mode: 'reply', cs: null, qAll: [], qBy: {}, sheet: '', tab: 'wallet', v: 'list', pn: false, ready: false };
  var root = null, on = false, dead = false, T = [], sigs = {}, lastIn = 0, lastQ = 0, qBusy = false, inBusy = false, drafts = {}, csFor = '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var N = function () { return window.NCAgd || null; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var coin = function (n) { return (Number(n) || 0).toFixed(6).replace(/0+$/, '').replace(/\.$/, '') || '0'; };
  function ini(n) { var p = String(n || '?').trim().split(/\s+/); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : '')).toUpperCase(); }
  function hue(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function ago(ts) { if (!ts) return ''; var d = (Date.now() - ts) / 1000; if (d < 45) return 'now'; if (d < 3600) return Math.floor(d / 60) + ' min'; if (d < 86400) return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); if (d < 604800) return new Date(ts).toLocaleDateString([], { weekday: 'short' }); return new Date(ts).toLocaleDateString([], { day: '2-digit', month: 'short' }); }
  function hm(ts) { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  function dayLabel(ts) { var d = new Date(ts), t = new Date(), y = new Date(Date.now() - 864e5); return d.toDateString() === t.toDateString() ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday' : d.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' }); }
  function money(u, c) { var r = { USD: 1, EUR: c && c.eurR || 0.92, SEK: c && c.sekR || 10.45 }, cu = (c && c.currency) || 'USD', rate = r[cu] || 1, sym = { USD: '$', EUR: '€', SEK: 'kr ' }[cu] || '$'; return sym + (Number(u || 0) * rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var P = {
    chat: '<path d="M4 5h16v11H9l-5 4z"/>', req: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', scan: '<path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2M7 12h10"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>', mute: '<path d="M6 9a6 6 0 0 1 9-5M18 9c0 4 1 6 2 7H8M4 4l16 16"/>', out: '<path d="M10 5H5v14h5M15 8l4 4-4 4M19 12H9"/>', swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    dn: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', up: '<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>', ok: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    note: '<path d="M7 3h10a2 2 0 0 1 2 2v14l-4-3H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', hist: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4M12 8v4l3 2"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    clip: '<path d="M20 11l-8 8a5 5 0 0 1-7-7l9-9a3 3 0 0 1 4 4l-9 9a1 1 0 0 1-2-2l8-8"/>', send: '<path d="M4 12l16-8-6 17-3-7z"/>', back: '<path d="M15 5l-7 7 7 7"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
    snow: '<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', cls: '<path d="M4 6h16M4 12h16M4 18h10"/>', scr: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', trash: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'
  };
  var ic = function (n, s) { return '<svg width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>'; };
  function toast(m) { try { var t = document.createElement('div'); t.className = 'agm-toast'; t.textContent = m; (root || document.body).appendChild(t); setTimeout(function () { t.remove(); }, 3400); } catch (e) { } }
  function av(name, em, big) { return '<span class="av' + (big ? ' big' : '') + '" style="--h:' + hue(em || name) + '">' + esc(ini(name)) + '</span>'; }
  function me() { return String((N() && N().me && N().me.email) || localStorage.getItem('user_email') || '').toLowerCase(); }

  /* ───────── styles ───────── */
  var CSS =
    '#agm{--bg:#0A0E17;--p1:#0F1624;--p2:#172033;--p3:#1E2940;--ln:rgba(255,255,255,.08);--tx:#EAF0FA;--mu:#8793AB;--ac:#00D4FF;--acx:#04121a;--ok:#22C55E;--wr:#F5A524;--bad:#F43F5E;--vi:#A78BFA;--grd:linear-gradient(135deg,#00D4FF,#A855F7);--grt:linear-gradient(135deg,#0B6F8F,#5B2BC4);--sh:0 18px 50px -20px rgba(0,0,0,.7);position:fixed;inset:0;z-index:100030;display:grid;grid-template-columns:68px 340px minmax(0,1fr) 340px;background:var(--bg);color:var(--tx);font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;font-size:14px;line-height:1.4;-webkit-font-smoothing:antialiased}' +
    'html[data-theme="light"] #agm{--bg:#EEF2F8;--p1:#FFFFFF;--p2:#EEF3FA;--p3:#E3EAF5;--ln:rgba(15,30,70,.1);--tx:#0E1628;--mu:#5E6E88;--ac:#0891B2;--acx:#fff;--ok:#15803D;--wr:#B86A00;--bad:#D92D4A;--vi:#6D4ADB;--grd:linear-gradient(135deg,#0891B2,#7C3AED);--grt:linear-gradient(135deg,#0A6C86,#5B2BC4);--sh:0 18px 40px -22px rgba(20,40,90,.35)}' +
    '#agm *{box-sizing:border-box;letter-spacing:normal;text-transform:none;font-family:inherit;font-style:normal}#agm button{font-family:inherit;color:inherit;cursor:pointer}#agm button:focus-visible,#agm input:focus-visible{outline:2px solid var(--ac);outline-offset:2px}#agm textarea:focus-visible{outline:0}#agm .cp:focus-within{border-color:var(--ac)}' +
    '#ncdTop{z-index:100075!important}' +
    '#agd.agm-h{background:transparent!important;pointer-events:none}#agd.agm-h>.agd-top,#agd.agm-h>.agd-main,#agd.agm-h>.agdk-rail{visibility:hidden}#agd.agm-h>*{pointer-events:auto}#agd.agm-h>.agd-top,#agd.agm-h>.agd-main,#agd.agm-h>.agdk-rail{pointer-events:none}' +
    '#agm .av{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;flex:none;font-weight:800;font-size:14px;color:#fff;background:hsl(var(--h) 55% 42%);position:relative}#agm .av.big{width:46px;height:46px;font-size:16px}' +
    /* rail */
    '#agm .rail{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 0;background:var(--p1);border-right:1px solid var(--ln)}#agm .rail .lg{width:38px;height:38px;border-radius:12px;background:var(--grd);color:#fff;display:grid;place-items:center;font-weight:900;margin-bottom:10px}' +
    '#agm .rail button{position:relative;width:44px;height:44px;border-radius:14px;border:0;background:transparent;color:var(--mu);display:grid;place-items:center}#agm .rail button:hover{background:var(--p2);color:var(--tx)}#agm .rail button.on{background:var(--p3);color:var(--ac)}' +
    '#agm .rail em{position:absolute;top:2px;right:1px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:var(--bad);color:#fff;font:800 10px/17px system-ui;text-align:center;font-style:normal}#agm em[hidden]{display:none}#agm .rail .sp{flex:1}' +
    '#agm .rail .me{width:38px;height:38px;border-radius:50%;background:var(--grd);color:#fff;font-weight:800;font-size:13px;padding:0}' +
    /* list */
    '#agm .lst{display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--p1);border-right:1px solid var(--ln)}#agm .lh{padding:18px 16px 8px;display:flex;align-items:center;gap:10px}#agm .lh h2{margin:0;font-size:20px;font-weight:800;letter-spacing:-.02em;flex:1}' +
    '#agm .lh .mm{display:none;width:38px;height:38px;border-radius:12px;border:1px solid var(--ln);background:var(--p2)}#agm .srch{margin:0 16px 10px;position:relative}#agm .srch svg{position:absolute;left:12px;top:11px;color:var(--mu)}#agm .srch input{width:100%;height:40px;border-radius:12px;border:1px solid var(--ln);background:var(--p2);color:var(--tx);padding:0 12px 0 38px;font:inherit;font-size:14px}' +
    '#agm .fl{display:flex;gap:6px;padding:0 16px 10px;overflow-x:auto;scrollbar-width:none}#agm .fl button{flex:none;height:32px;padding:0 13px;border-radius:99px;border:1px solid var(--ln);background:var(--p2);font-size:12.5px;font-weight:700;color:var(--mu)}#agm .fl button.on{background:var(--grt);color:#fff;border-color:transparent}' +
    '#agm .rows{flex:1;overflow-y:auto;padding:0 10px 12px;min-height:0}#agm .sec{margin:12px 8px 6px;font-size:11px;font-weight:800;letter-spacing:.08em;color:var(--mu);text-transform:uppercase}' +
    '#agm .it{display:flex;gap:11px;width:100%;text-align:left;padding:11px 10px;border-radius:16px;border:1px solid transparent;background:transparent;align-items:flex-start;margin-bottom:2px}#agm .it:hover{background:var(--p2)}#agm .it.on{background:var(--p2);border-color:var(--ln);box-shadow:inset 3px 0 var(--ac)}' +
    '#agm .it .b{flex:1;min-width:0}#agm .it .t{display:flex;gap:8px;align-items:baseline}#agm .it .n{font-weight:700;font-size:14.5px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#agm .it .w{font-size:11.5px;color:var(--mu);flex:none}#agm .it .l{display:flex;gap:8px;align-items:center;margin-top:2px}#agm .it .l span{flex:1;color:var(--mu);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#agm .bd{min-width:20px;height:20px;border-radius:10px;background:var(--grt);color:#fff;font:800 11px/20px system-ui;text-align:center;padding:0 6px;flex:none}#agm .ch{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}#agm .c{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 9px;border-radius:99px;font-size:11px;font-weight:800;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent)}#agm .c:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--c)}' +
    '#agm .empty{margin:40px 20px;text-align:center;color:var(--mu)}#agm .empty b{display:block;color:var(--tx);font-size:16px;margin-bottom:4px}' +
    /* chat */
    '#agm .cht{display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--bg);position:relative}#agm .hd{display:flex;align-items:center;gap:12px;padding:12px 18px;background:var(--p1);border-bottom:1px solid var(--ln)}#agm .hd .bk{display:none;width:38px;height:38px;border-radius:12px;border:0;background:transparent}' +
    '#agm .hd .w{flex:1;min-width:0}#agm .hd h3{margin:0;font-size:16px;font-weight:800;display:flex;gap:6px;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#agm .hd small{display:block;color:var(--mu);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#agm .hb{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px;border-radius:12px;border:1px solid var(--ln);background:var(--p2);font-weight:700;font-size:13px;white-space:nowrap}#agm .hb:hover{border-color:var(--ac)}#agm .hb.i{display:none;width:38px;padding:0;justify-content:center}' +
    '#agm .pin{display:flex;align-items:center;gap:12px;padding:10px 18px;background:color-mix(in srgb,var(--wr) 10%,var(--p1));border-bottom:1px solid var(--ln)}#agm .pin .ico{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 18%,transparent);color:var(--c);flex:none}#agm .pin .tx{flex:1;min-width:0;font-size:13px;color:var(--mu)}#agm .pin .tx b{color:var(--tx);font-size:14px}' +
    '#agm .stm{flex:1;overflow-y:auto;padding:14px 22px;display:flex;flex-direction:column;gap:8px;min-height:0;scroll-behavior:auto}#agm .day{align-self:center;margin:8px 0;padding:3px 12px;border-radius:99px;background:var(--p2);color:var(--mu);font-size:11.5px;font-weight:700}' +
    '#agm .m{max-width:min(620px,82%);padding:10px 14px;border-radius:18px 18px 18px 6px;background:var(--p2);word-wrap:break-word;overflow-wrap:anywhere;white-space:pre-wrap;box-shadow:0 1px 0 var(--ln)}#agm .m.me{align-self:flex-end;border-radius:18px 18px 6px 18px;background:var(--grt);color:#fff;font-weight:500}#agm .m small{display:block;text-align:right;font-size:11px;opacity:.8;margin-top:3px}#agm .m.me small{color:#DCEBFA;opacity:1}' +
    '#agm .m img{max-width:100%;max-height:260px;border-radius:12px;display:block;cursor:zoom-in}#agm .m.auto{opacity:.95}' +
    '#agm .sy{align-self:center;display:inline-flex;align-items:center;gap:8px;max-width:92%;padding:5px 14px 5px 6px;border-radius:99px;background:var(--p2);border:1px solid var(--ln);font-size:12.5px;font-weight:600;color:var(--tx)}#agm .sy i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff;flex:none}#agm .sy span{color:var(--mu);font-weight:600;font-size:11.5px}' +
    '#agm .rq{align-self:flex-start;width:min(470px,92%);border-radius:18px;background:var(--p1);border:1px solid var(--ln);border-left:4px solid var(--c);padding:14px;box-shadow:var(--sh)}#agm .rq .r1{display:flex;gap:10px;align-items:center}#agm .rq .ico{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 18%,transparent);color:var(--c);flex:none}' +
    '#agm .rq .r1 b{font-size:15px;display:block}#agm .rq .r1 small{color:var(--mu);font-size:12px}#agm .rq .r1 div{flex:1;min-width:0}#agm .pl{padding:3px 10px;border-radius:99px;font-size:11.5px;font-weight:800;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent);white-space:nowrap}' +
    '#agm .rq .kv{display:flex;justify-content:space-between;gap:10px;margin-top:10px;font-size:12.5px;color:var(--mu)}#agm .rq .kv b{color:var(--tx)}#agm .pr{display:flex;gap:5px;margin-top:6px}#agm .pr i{flex:1;height:6px;border-radius:3px;background:var(--p3)}#agm .pr i.f{background:var(--c)}' +
    '#agm .rq .ac{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}#agm .bt{height:38px;padding:0 15px;border-radius:12px;border:1px solid var(--ln);background:var(--p2);font-weight:800;font-size:13px;display:inline-flex;align-items:center;gap:7px}#agm .bt.p{background:var(--grt);color:#fff;border-color:transparent}#agm .bt.s{height:32px;padding:0 12px;font-size:12.5px;border-radius:10px}#agm .bt:disabled{opacity:.55;cursor:default}#agm .bt:hover:not(:disabled){filter:brightness(1.08)}' +
    '#agm .nt{align-self:stretch;margin:4px 0;padding:10px 14px;border-radius:14px;border:1.5px dashed color-mix(in srgb,var(--wr) 70%,transparent);background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--wr) 8%,transparent) 0 10px,transparent 10px 20px)}#agm .nt h6{margin:0 0 3px;font-size:11px;letter-spacing:.07em;color:var(--wr);display:flex;gap:6px;align-items:center}#agm .nt div{white-space:pre-wrap;overflow-wrap:anywhere}#agm .nt small{display:flex;justify-content:space-between;gap:8px;color:var(--mu);font-size:11.5px;margin-top:4px}#agm .nt small button{border:0;background:none;color:var(--mu);font-size:11.5px;padding:0}' +
    '#agm .qk{display:flex;gap:7px;padding:6px 18px 0;overflow-x:auto;scrollbar-width:none}#agm .qk button{flex:none;height:32px;padding:0 13px;border-radius:99px;border:1px solid var(--ln);background:var(--p1);font-size:12.5px;font-weight:700;color:var(--mu);display:inline-flex;align-items:center;gap:6px}#agm .qk button:hover{color:var(--tx);border-color:var(--ac)}' +
    '#agm .cp{margin:8px 18px 14px;border-radius:20px;background:var(--p1);border:1px solid var(--ln);padding:8px 10px 8px;box-shadow:var(--sh)}#agm .cp.nt2{border-color:color-mix(in srgb,var(--wr) 60%,transparent);background:color-mix(in srgb,var(--wr) 6%,var(--p1))}' +
    '#agm .tbr{display:flex;gap:4px;padding:0 4px 4px}#agm .tbr button{height:30px;padding:0 12px;border:0;border-radius:99px;background:transparent;color:var(--mu);font-weight:800;font-size:12.5px}#agm .tbr button.on{background:var(--p3);color:var(--tx)}' +
    '#agm .cr{display:flex;gap:8px;align-items:flex-end}#agm .cr textarea{flex:1;min-height:42px;max-height:140px;resize:none;border:0;outline:0;background:transparent;color:var(--tx);font:inherit;font-size:14.5px;padding:10px 6px;line-height:1.4}#agm .cr textarea{border:0!important;box-shadow:none!important;outline:0!important;border-radius:0!important;margin:0!important}#agm .cr textarea::placeholder{color:var(--mu)}' +
    '#agm .ib{width:42px;height:42px;border-radius:13px;border:0;background:transparent;color:var(--mu);display:grid;place-items:center;flex:none}#agm .ib:hover{background:var(--p2);color:var(--tx)}#agm .go{width:44px;height:44px;border-radius:14px;border:0;background:var(--grt);color:#fff;display:grid;place-items:center;flex:none}#agm .go:disabled{opacity:.5}' +
    '#agm .qk{flex-wrap:wrap;overflow:visible}#agm .qk button.p{border-color:color-mix(in srgb,var(--ac) 55%,transparent);color:var(--tx)}#agm .cp{position:relative}#agm .pp{position:absolute;left:0;right:0;bottom:calc(100% + 8px);max-height:min(380px,55vh);overflow-y:auto;border-radius:18px;background:var(--p1);border:1px solid var(--ln);box-shadow:var(--sh);padding:8px;z-index:6}#agm .pp h6{margin:6px 10px 4px;font-size:11px;letter-spacing:.07em;color:var(--mu);text-transform:uppercase}#agm .pp .qi{display:flex;gap:8px;align-items:flex-start;width:100%;text-align:left;border:0;background:transparent;border-radius:12px;padding:9px 10px}#agm .pp .qi:hover{background:var(--p2)}#agm .pp .qi div{flex:1;min-width:0}#agm .pp .qi b{display:block;font-size:13.5px}#agm .pp .qi span{display:block;color:var(--mu);font-size:12.5px;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#agm .pp .qx{flex:none;width:28px;height:28px;border-radius:8px;border:0;background:transparent;color:var(--mu);display:grid;place-items:center}#agm .pp .qx:hover{color:var(--bad);background:var(--p2)}#agm .pp .sv{width:100%;margin-top:6px}' +
    '#agm .cht .none{margin:auto;text-align:center;color:var(--mu);padding:30px}#agm .cht .none b{display:block;font-size:18px;color:var(--tx);margin-bottom:6px}' +
    /* panel */
    '#agm .pnl{display:flex;flex-direction:column;gap:14px;min-width:0;min-height:0;overflow-y:auto;padding:16px;background:var(--p1);border-left:1px solid var(--ln)}#agm .bal{padding:18px;border-radius:22px;background:var(--grt);color:#fff;box-shadow:var(--sh)}#agm .bal small{font-size:11px;font-weight:800;letter-spacing:.08em;color:#CFE9F5}#agm .bal b{display:block;font-size:30px;font-weight:800;letter-spacing:-.01em;margin:4px 0 12px;font-variant-numeric:tabular-nums}' +
    '#agm .bar{display:flex;height:7px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.25)}#agm .bar i{display:block;height:100%}' +
    '#agm .as{border-radius:18px;background:var(--p2);padding:4px 14px}#agm .as div{display:flex;align-items:center;gap:9px;padding:10px 0;font-size:13.5px;border-bottom:1px solid var(--ln)}#agm .as div:last-child{border:0}#agm .as i{width:9px;height:9px;border-radius:50%;background:var(--c);flex:none}#agm .as span{flex:1}#agm .as b{text-align:right}#agm .as b small{display:block;font-weight:500;color:var(--mu);font-size:11.5px}' +
    '#agm .pnl h5{margin:2px 0 -6px;font-size:11px;letter-spacing:.08em;color:var(--mu);font-weight:800;text-transform:uppercase}#agm .tg{display:flex;flex-wrap:wrap;gap:6px}#agm .tg span{display:inline-flex;gap:5px;align-items:center;height:26px;padding:0 10px;border-radius:99px;background:var(--p2);border:1px solid var(--ln);font-size:12px;font-weight:700;color:var(--mu)}#agm .tg span.g{color:var(--ok)}#agm .tg span.w{color:var(--wr)}#agm .tg span.r{color:var(--bad)}' +
    '#agm .or{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:var(--p2);font-size:13.5px;font-weight:700}#agm .or i{color:var(--mu);display:grid}#agm .or span{flex:1}' +
    '#agm .qa{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#agm .qa button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;height:80px;border-radius:16px;border:1px solid var(--ln);background:var(--p2);font-size:11.5px;font-weight:700;color:var(--mu);padding:6px 2px;line-height:1.15;text-align:center}#agm .qa button svg{color:var(--c,var(--ac))}#agm .qa button:hover{border-color:var(--ac);color:var(--tx)}' +
    '#agm .cs{display:flex;gap:10px;align-items:center;padding:11px 12px;border-radius:14px;border:1px solid color-mix(in srgb,var(--c) 45%,transparent);background:color-mix(in srgb,var(--c) 10%,transparent);font-size:12.5px;font-weight:700;color:var(--c)}#agm .cs span{flex:1}#agm .cs small{display:block;font-weight:600;opacity:.85}' +
    /* sheet */
    '#agm .shm{position:absolute;inset:0;z-index:5;background:rgba(3,6,12,.62);backdrop-filter:blur(6px);display:flex;justify-content:flex-end}#agm .sh{width:min(520px,100%);height:100%;background:var(--p1);border-left:1px solid var(--ln);display:flex;flex-direction:column;box-shadow:var(--sh)}#agm .sh header{display:flex;gap:12px;align-items:center;padding:16px 18px;border-bottom:1px solid var(--ln)}#agm .sh header div{flex:1;min-width:0}#agm .sh header b{display:block;font-size:17px}#agm .sh header small{color:var(--mu)}' +
    '#agm .stb{display:flex;gap:4px;padding:10px 14px;border-bottom:1px solid var(--ln);overflow-x:auto}#agm .stb button{height:34px;padding:0 14px;border-radius:99px;border:0;background:transparent;color:var(--mu);font-weight:800;font-size:13px}#agm .stb button.on{background:var(--p3);color:var(--tx)}#agm .sb{flex:1;overflow-y:auto;padding:16px 18px;display:flex;flex-direction:column;gap:12px}' +
    '#agm .kvr{display:flex;align-items:center;gap:10px;padding:11px 14px;border-radius:14px;background:var(--p2);font-size:13.5px}#agm .kvr span{color:var(--mu);flex:none}#agm .kvr code{flex:1;text-align:right;font-size:12.5px;overflow-wrap:anywhere}#agm .kvr b{flex:1;text-align:right}#agm .nta{width:100%;min-height:76px;border-radius:14px;border:1px solid var(--ln);background:var(--p2);color:var(--tx);font:inherit;padding:10px 12px;resize:vertical}' +
    '#agm .agm-toast{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);z-index:20;max-width:min(560px,92%);padding:12px 18px;border-radius:14px;background:var(--p3);color:var(--tx);border:1px solid var(--ac);font-weight:700;font-size:13.5px;box-shadow:var(--sh)}' +
    '#agm .mn{position:absolute;right:12px;top:58px;z-index:8;min-width:210px;padding:8px;border-radius:16px;background:var(--p1);border:1px solid var(--ln);box-shadow:var(--sh);display:none}#agm .mn.on{display:block}#agm .mn button{display:flex;width:100%;align-items:center;gap:10px;height:42px;padding:0 12px;border:0;border-radius:10px;background:transparent;font-weight:700;font-size:14px;text-align:left}#agm .mn button:hover{background:var(--p2)}' +
    '#agm .sk{height:60px;margin:6px 4px;border-radius:16px;background:linear-gradient(90deg,var(--p2),var(--p3),var(--p2));background-size:200% 100%;animation:agmsk 1.3s linear infinite}@keyframes agmsk{to{background-position:-200% 0}}' +
    '@media(prefers-reduced-motion:reduce){#agm .sk{animation:none}}' +
    '@media(max-width:1180px){#agm{grid-template-columns:68px 320px minmax(0,1fr)}#agm .pnl{position:absolute;top:0;right:0;bottom:0;width:min(360px,92%);z-index:4;transform:translateX(105%);transition:transform .22s;box-shadow:var(--sh)}#agm.pn .pnl{transform:none}#agm .hb.i{display:inline-flex}}' +
    '@media(max-width:760px){#agm{grid-template-columns:minmax(0,1fr)}#agm .rail{display:none}#agm .lh .mm{display:grid;place-items:center}#agm[data-v=list] .cht{display:none}#agm[data-v=chat] .lst{display:none}#agm .hd{padding:10px 10px;gap:8px}#agm .hd .bk{display:grid;place-items:center}#agm .hb span{display:none}#agm .hb{width:38px;padding:0;justify-content:center}#agm .stm{padding:12px 12px}#agm .m{max-width:88%}#agm .qk{padding:6px 12px 0}#agm .cp{margin:8px 10px 10px}#agm .pin{padding:9px 12px}#agm .pnl{width:100%;top:auto;height:86%;border-radius:22px 22px 0 0;transform:translateY(105%)}#agm.pn .pnl{transform:none}#agm .sh{width:100%}#agm .agm-toast{bottom:90px}}' +
    '#agm .pnx{display:none}@media(max-width:1180px){#agm.pn:before{content:"";position:absolute;inset:0;z-index:3;background:rgba(3,6,12,.5)}#agm .pnx{display:inline-flex}}' +
    '@media(prefers-reduced-motion:reduce){#agm .pnl{transition:none}}';

  function css() { if ($('#agmCss')) return; var s = document.createElement('style'); s.id = 'agmCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ───────── data helpers ───────── */
  function pend(x) { return x && x.status !== 'completed' && x.status !== 'approved' && x.status !== 'rejected' && x.status !== 'cancelled'; }
  function kd(x) {
    if (x.kind === 'withdrawal') return { l: 'Withdrawal', i: 'up', c: 'var(--vi)', s: x.status === 'hold' ? 'On hold' : 'In review' };
    if (x.kind === 'exchange') return { l: 'Exchange', i: 'swap', c: 'var(--vi)', s: 'In review' };
    return { l: x.kind === 'crypto_deposit' ? 'Deposit' : 'Deposit', i: 'dn', c: 'var(--wr)', s: 'Pending' };
  }
  function amt(x, c) {
    if (x.kind === 'exchange') return coin(x.amount) + ' ' + esc(x.cur || x.src) + ' → ' + esc(x.to || x.tgt);
    if (x.kind === 'crypto_deposit') return coin(x.amount) + ' ' + esc(x.cur);
    if (x.asset && x.assetAmount) return coin(x.assetAmount) + ' ' + esc(x.asset);
    return money(x.amount, c);
  }
  function sub(x, c) { return x.kind === 'crypto_deposit' && x.usd ? '≈ ' + money(x.usd, c) : (x.method ? esc(x.method) : ''); }
  function qFor(em) { return S.qBy[em] || []; }
  function loadIn() {
    var n = N(); if (!n || inBusy || !on) return; inBusy = true;
    n.api('agentInbox').then(function (r) {
      inBusy = false; lastIn = Date.now(); if (!r || !r.ok) { if (r && /session|authenticated|expired|disabled/i.test(String(r.error || ''))) { try { window.__atLogout && window.__atLogout(); } catch (e) { } } return; }
      S.list = r.items || []; S.ready = true; drawList(); drawRail();
    }).catch(function () { inBusy = false; });
  }
  function loadQ(force) {
    var n = N(); if (!n || qBusy || !on) return; if (!force && document.hidden) return; qBusy = true;
    n.api('agentQueue', {}).then(function (r) {
      qBusy = false; lastQ = Date.now(); if (!r || !r.ok) return;
      var by = {}, all = []; (r.items || []).forEach(function (x) { if (pend(x)) { (by[x.email] = by[x.email] || []).push(x); all.push(x); } }); S.qBy = by; S.qAll = all; drawList(); drawRail(); drawChat(); drawPanel();
    }).catch(function () { qBusy = false; });
  }
  function loadCase() {
    var n = N(), em = S.cur; if (!n || !em) { S.cs = null; return; }
    n.api('caseList', { email: em }).then(function (r) { if (em !== S.cur) return; S.cs = r && r.ok ? (r.active || null) : null; csFor = em; drawPanel(); }).catch(function () { });
  }

  /* ───────── rail ───────── */
  function unreadTot() { return S.list.reduce(function (a, x) { return a + (x.unread || 0); }, 0); }
  function drawRail() {
    var r = $('.rail', root); if (!r) return; var u = unreadTot(), q = S.qAll.length;
    var s = [u, q, S.flt, sound() ? 1 : 0].join('|'); if (sigs.rail === s) return; sigs.rail = s;
    r.innerHTML = '<div class="lg">N</div>' +
      '<button type="button" data-r="all" class="' + (S.flt !== 'act' ? 'on' : '') + '" aria-label="Conversations" title="Conversations">' + ic('chat', 21) + '<em' + (u ? '' : ' hidden') + '>' + (u > 99 ? '99+' : u) + '</em></button>' +
      '<button type="button" data-r="act" class="' + (S.flt === 'act' ? 'on' : '') + '" aria-label="Requests" title="Requests that need action">' + ic('req', 21) + '<em style="background:var(--wr)"' + (q ? '' : ' hidden') + '>' + (q > 99 ? '99+' : q) + '</em></button>' +
      '<button type="button" data-r="scan" aria-label="Scanner" title="Blockchain scanner">' + ic('scan', 21) + '</button>' +
      '<button type="button" data-r="snd" aria-label="Sound" title="Sound for new messages">' + ic(sound() ? 'bell' : 'mute', 21) + '</button>' +
      '<div class="sp"></div><button type="button" data-r="cls" aria-label="Classic design" title="Switch to the classic desk">' + ic('cls', 20) + '</button>' +
      '<button type="button" data-r="out" aria-label="Sign out" title="Sign out">' + ic('out', 20) + '</button>' +
      '<button type="button" class="me" data-r="me" title="' + esc(who()) + '" aria-label="You">' + esc(ini(who())) + '</button>';
  }
  function who() { var n = N(); return (n && n.me && (n.me.name || n.me.email)) || 'Agent'; }
  function sound() { try { return localStorage.getItem('agd_sound') !== '0'; } catch (e) { return true; } }
  function rail(act) {
    var n = N();
    if (act === 'all') { S.flt = 'all'; S.v = 'list'; sigs.list = ''; draw(); }
    else if (act === 'act') { S.flt = S.flt === 'act' ? 'all' : 'act'; S.v = 'list'; sigs.list = ''; draw(); }
    else if (act === 'scan') { if (window.NCScanner && window.NCScanner.openOverlay) window.NCScanner.openOverlay(); else toast('Scanner is loading, try again'); }
    else if (act === 'snd') { var b = document.getElementById('agdSnd'); if (b) b.click(); sigs.rail = ''; drawRail(); drawMenu(); }
    else if (act === 'cls') { try { localStorage.setItem('agm_ui', 'classic'); } catch (e) { } off('classic'); }
    else if (act === 'out') { var o = document.getElementById('agdOut'); if (o) o.click(); else if (n) n.api('logout').then(function () { window.__atLogout ? window.__atLogout() : location.replace('index.html'); }); }
  }
  function drawMenu() {
    var m = $('.mn', root); if (!m) return;
    m.innerHTML = '<button type="button" data-r="snd">' + ic(sound() ? 'bell' : 'mute', 18) + ' Sound: ' + (sound() ? 'on' : 'off') + '</button><button type="button" data-r="scan">' + ic('scan', 18) + ' Scanner</button><button type="button" data-r="act">' + ic('req', 18) + ' Requests only</button><button type="button" data-r="cls">' + ic('cls', 18) + ' Classic design</button><button type="button" data-r="out">' + ic('out', 18) + ' Sign out</button>';
  }

  /* ───────── conversations ───────── */
  function needs(x) { return qFor(x.email).length > 0 || (x.lastFrom === 'client' && x.unread > 0); }
  function drawList() {
    var box = $('.rows', root); if (!box) return;
    var q = S.q.toLowerCase(), all = S.list;
    var dep = all.filter(function (x) { return qFor(x.email).some(function (y) { return y.kind !== 'withdrawal' && y.kind !== 'exchange'; }); }).length;
    var wd = all.filter(function (x) { return qFor(x.email).some(function (y) { return y.kind === 'withdrawal' || y.kind === 'exchange'; }); }).length;
    var rows = all.filter(function (x) {
      if (q && (String(x.name || '').toLowerCase().indexOf(q) < 0 && String(x.email || '').toLowerCase().indexOf(q) < 0)) return false;
      var qs = qFor(x.email);
      if (S.flt === 'dep') return qs.some(function (y) { return y.kind !== 'withdrawal' && y.kind !== 'exchange'; });
      if (S.flt === 'wd') return qs.some(function (y) { return y.kind === 'withdrawal' || y.kind === 'exchange'; });
      if (S.flt === 'act') return needs(x);
      if (S.flt === 'unread') return x.unread > 0;
      return true;
    });
    rows.sort(function (a, b) { return (needs(b) ? 1 : 0) - (needs(a) ? 1 : 0) || (b.lastAt || 0) - (a.lastAt || 0); });
    var sig = [S.q, S.flt, S.cur, S.ready, all.length, dep, wd, rows.map(function (x) { return x.email + x.lastAt + x.unread + qFor(x.email).map(function (y) { return y.id + y.status; }).join(','); }).join(';')].join('#');
    var tabs = $('.fl', root); if (tabs) { var ts = [S.flt, all.length, dep, wd, unreadTot()].join('|'); if (tabs.getAttribute('data-s') !== ts) { tabs.setAttribute('data-s', ts); tabs.innerHTML = [['all', 'All', all.length], ['dep', 'Deposits', dep], ['wd', 'Withdrawals', wd], ['unread', 'Unread', all.filter(function (x) { return x.unread > 0; }).length], ['act', 'Needs action', all.filter(needs).length]].map(function (t) { return '<button type="button" data-f="' + t[0] + '" class="' + (S.flt === t[0] ? 'on' : '') + '">' + t[1] + (t[2] ? ' <span style="opacity:.8">' + t[2] + '</span>' : '') + '</button>'; }).join(''); } }
    if (sigs.list === sig) return; sigs.list = sig;
    if (!S.ready) { box.innerHTML = '<div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div>'; return; }
    if (!rows.length) { box.innerHTML = '<div class="empty"><b>' + (q ? 'No matches' : S.flt === 'all' ? 'No conversations yet' : 'Nothing here') + '</b>' + (q ? 'Try another name or e-mail.' : 'New messages and requests will appear here.') + '</div>'; return; }
    var h = '', sect = '';
    rows.forEach(function (x) {
      var nd = needs(x), s = nd ? 'a' : 'o'; if (s !== sect) { sect = s; if (S.flt === 'all' || S.flt === 'unread') h += '<div class="sec">' + (nd ? 'Needs action · ' + rows.filter(needs).length : 'Other') + '</div>'; }
      var qs = qFor(x.email), ch = qs.slice(0, 2).map(function (y) { var k = kd(y); return '<span class="c" style="--c:' + k.c + '">' + k.l + ' · ' + k.s + '</span>'; }).join('') + (qs.length > 2 ? '<span class="c" style="--c:var(--mu)">+' + (qs.length - 2) + '</span>' : '');
      h += '<button type="button" class="it' + (x.email === S.cur ? ' on' : '') + '" data-e="' + esc(x.email) + '">' + av(x.name, x.email) + '<div class="b"><div class="t"><span class="n">' + esc(x.name || x.email) + '</span><span class="w">' + esc(ago(x.lastAt)) + '</span></div><div class="l"><span>' + (x.lastFrom === 'agent' ? 'You: ' : '') + esc(x.lastText || 'No messages yet. Say hello.') + '</span>' + (x.unread ? '<i class="bd">' + x.unread + '</i>' : '') + '</div>' + (ch ? '<div class="ch">' + ch + '</div>' : '') + '</div></button>';
    });
    var keep = box.scrollTop; box.innerHTML = h; box.scrollTop = keep;
  }

  /* ───────── chat ───────── */
  function cardOk() { var n = N(); return n && n.card && !n.card.error && n.card.email === S.cur ? n.card : null; }
  function open(em) {
    var n = N(); if (!n || !em) return;
    drafts[S.cur] = ($('#agmTx', root) || {}).value || ''; S.cur = em; S.msgs = []; S.loc = []; S.cs = null; S.v = 'chat'; S.pn = false; S.mode = 'reply'; sigs.chat = sigs.pnl = sigs.list = ''; sigs.cmp = '';
    try { n.open(em); } catch (e) { fail(e); return; }
    draw(); loadCase(); var tx = $('#agmTx', root); if (tx) { tx.value = drafts[em] || ''; sizeTx(); if (window.innerWidth > 760) setTimeout(function () { tx.focus(); }, 80); }
  }
  function closeChat() { S.cur = ''; S.v = 'list'; S.pn = false; sigs.chat = sigs.pnl = sigs.list = sigs.cmp = ''; draw(); }
  function cur() { var l = S.list.filter(function (x) { return x.email === S.cur; })[0]; return l || { name: S.cur, email: S.cur }; }
  function merged() {
    var n = N(), c = cardOk(), it = [], seen = {};
    var msgs = (n && n.msgs) || []; msgs.forEach(function (m) { it.push({ t: m.ts, k: 'm', m: m }); seen[(m.from === 'admin' ? 'a' : 'c') + m.text] = m.ts; });
    S.loc = S.loc.filter(function (l) { return Date.now() - l.ts < 12000 && !(seen['a' + l.text] && seen['a' + l.text] >= l.ts - 15000); });
    S.loc.forEach(function (l) { it.push({ t: l.ts, k: 'm', m: l, loc: 1 }); });
    if (c) {
      var lim = Date.now() - 10 * 864e5;
      (c.ops || []).forEach(function (x) { var t = x.at || 0; if (pend(x) || t > lim) it.push({ t: t || Date.now(), k: 'o', o: x }); });
      (c.notes || []).forEach(function (x) { it.push({ t: x.ts || 0, k: 'n', n: x }); });
    }
    it.sort(function (a, b) { return a.t - b.t; }); return it;
  }
  function opCard(x, c) {
    var k = kd(x), em = S.cur, p = pend(x);
    if (!p) {
      var ok = x.status === 'completed' || x.status === 'approved', cl = ok ? 'var(--ok)' : 'var(--bad)';
      var nm = (x.kind === 'withdrawal' ? 'Withdrawal' : x.kind === 'exchange' ? 'Exchange' : 'Deposit');
      return '<div class="sy" style="--c:' + cl + '"><i>' + ic(ok ? 'ok' : 'x', 13) + '</i>' + nm + ' ' + amt(x, c).replace(/<[^>]+>/g, '') + ' ' + (x.returned ? 'cancelled · refunded' : ok ? 'completed' : 'rejected') + (x.reason ? ' · ' + esc(x.reason) : '') + ' <span>' + esc(x.at ? hm(x.at) : '') + '</span></div>';
    }
    var q = qFor(em).filter(function (y) { return String(y.id) === String(x.id); })[0] || {};
    var dep = x.kind === 'crypto_deposit', wd = x.kind === 'withdrawal', xr = x.kind === 'exchange';
    var acts = '';
    if (dep || (wd && x.status === 'pending') || xr) acts += '<button type="button" class="bt p" data-op="' + (xr ? 'xa' : dep ? 'approveDep' : 'approveWd') + '" data-id="' + esc(x.id) + '">' + ic('ok', 16) + 'Approve</button>';
    if (dep || wd || xr) acts += '<button type="button" class="bt" data-op="' + (xr ? 'xr' : dep ? 'rejectDep' : 'rejectWd') + '" data-id="' + esc(x.id) + '">' + ic('x', 16) + 'Reject</button>';
    acts += '<button type="button" class="bt" data-ask="' + esc(x.id) + '">' + ic('note', 16) + 'Ask client</button>';
    return '<div class="rq" style="--c:' + k.c + '"><div class="r1"><span class="ico">' + ic(k.i, 19) + '</span><div><b>' + k.l + ' · ' + amt(x, c) + '</b><small>' + sub(x, c) + (x.at ? (sub(x, c) ? ' · ' : '') + esc(ago(x.at)) : '') + '</small></div><span class="pl">' + k.s + '</span></div>' +
      (dep && q.confirmations != null ? '<div class="kv"><span>Network confirmations</span><b>' + esc(q.confirmations) + (q.needed ? ' / ' + esc(q.needed) : '') + '</b></div>' : '') +
      (x.status === 'hold' && x.holdUntil ? '<div class="kv"><span>On hold until</span><b>' + esc(new Date(x.holdUntil).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</b></div>' : '') +
      (x.to && wd ? '<div class="kv"><span>To</span><b>' + esc(String(x.to).length > 26 ? String(x.to).slice(0, 12) + '…' + String(x.to).slice(-8) : x.to) + '</b></div>' : '') +
      '<div class="ac">' + acts + '</div></div>';
  }
  function drawChat() {
    var c = $('.cht', root); if (!c) return;
    if (!S.cur) { if (sigs.chat !== 'none') { sigs.chat = 'none'; c.innerHTML = '<div class="none"><div><b>Select a conversation</b>Pick a client on the left to chat, approve requests and see their account.</div></div>'; } return; }
    var n = N(), cd = cardOk(), it = merged(), q = qFor(S.cur), h0 = cur();
    var sig = [S.cur, q.map(function (y) { return y.id + y.status; }).join(','), it.length, it.length ? (it[it.length - 1].k + it[it.length - 1].t + (it[it.length - 1].m ? (it[it.length - 1].m.read ? 1 : 0) : '')) : '', cd ? cd.name + (cd.ops || []).map(function (o) { return o.id + o.status; }).join(',') : 'x', (cd && cd.notes || []).length, h0.name, S.mode].join('~');
    if (!$('.hd', c)) { sigs.chat = ''; build(); }
    if (sigs.chat === sig) return; sigs.chat = sig;
    var name = (cd && cd.name) || h0.name || S.cur, hd = $('.hd', c);
    hd.innerHTML = '<button type="button" class="bk" data-a="back" aria-label="Back to conversations">' + ic('back', 22) + '</button>' + av(name, S.cur, 1) + '<div class="w"><h3>' + esc(name) + (cd && (cd.verified || /approved|verified/.test(String(cd.kyc || '').toLowerCase())) ? '<span style="color:var(--ok);display:inline-grid" title="Verified">' + ic('shield', 16) + '</span>' : '') + '</h3><small>' + esc(S.cur) + (cd && cd.country ? ' · ' + esc(cd.country) : '') + (cd && cd.joinedAt ? ' · since ' + esc(new Date(cd.joinedAt).toLocaleDateString([], { month: 'short', year: 'numeric' })) : '') + '</small></div>' +
      '<button type="button" class="hb" data-a="share" title="Share screen with the client">' + ic('scr', 17) + '<span>Share screen</span></button><button type="button" class="hb" data-a="view" title="See the app the way the client does">' + ic('eye', 17) + '<span>View as client</span></button><button type="button" class="hb" data-a="open">' + ic('user', 17) + '<span>Open client</span></button><button type="button" class="hb i" data-a="pn" aria-label="Client panel">' + ic('info', 18) + '</button>';
    var pin = $('.pin', c), x = q[0];
    if (x) { var k = kd(x); pin.style.display = ''; pin.style.setProperty('--c', k.c); var dep = x.kind === 'crypto_deposit', wd = x.kind === 'withdrawal', xr = x.kind === 'exchange';
      pin.innerHTML = '<span class="ico">' + ic(k.i, 18) + '</span><div class="tx"><b>' + k.l + ' ' + amt(x, cd) + '</b><br>' + k.s.toLowerCase() + (q.length > 1 ? ' · ' + (q.length - 1) + ' more waiting' : '') + '</div>' +
        ((dep || xr || (wd && x.status === 'pending')) ? '<button type="button" class="bt p s" data-op="' + (xr ? 'xa' : dep ? 'approveDep' : 'approveWd') + '" data-id="' + esc(x.id) + '">Approve</button>' : '') + ((dep || wd || xr) ? '<button type="button" class="bt s" data-op="' + (xr ? 'xr' : dep ? 'rejectDep' : 'rejectWd') + '" data-id="' + esc(x.id) + '">Reject</button>' : '');
    } else { pin.style.display = 'none'; pin.innerHTML = ''; }
    var st = $('.stm', c), near = st.scrollHeight - st.scrollTop - st.clientHeight < 140, first = !st.getAttribute('data-c'); st.setAttribute('data-c', S.cur);
    var h = '', day = '';
    if (!it.length) h = '<div class="none"><div><b>No messages yet</b>Send the first message to start the conversation.</div></div>';
    it.forEach(function (e) {
      if (e.t) { var dl = dayLabel(e.t); if (dl !== day) { day = dl; h += '<div class="day">' + esc(dl) + '</div>'; } }
      if (e.k === 'm') { var m = e.m, mine = m.from === 'admin'; h += '<div class="m' + (mine ? ' me' : '') + (m.auto ? ' auto' : '') + '">' + (m.auto ? '<small style="text-align:left;margin:0 0 3px">Auto-reply</small>' : '') + (m.img ? imgH(m) + (m.text && m.text.indexOf('Photo') < 0 ? '<div>' + esc(m.text) + '</div>' : '') : esc(m.text)) + '<small>' + esc(hm(m.ts)) + (mine ? (e.loc ? ' · …' : m.read ? ' · Seen' : '') : '') + '</small></div>'; }
      else if (e.k === 'o') h += opCard(e.o, cd);
      else if (e.k === 'n') { var nn = e.n; h += '<div class="nt"><h6>' + ic('lock', 12) + ' INTERNAL NOTE · ONLY STAFF SEE THIS</h6><div>' + esc(nn.text) + '</div><small><span>' + esc(nn.byName || nn.by || '') + ' · ' + esc(nn.ts ? dayLabel(nn.ts) + ' ' + hm(nn.ts) : '') + '</span>' + ((String(nn.by || '').toLowerCase() === me() || true) ? '<button type="button" data-delnote="' + esc(nn.id) + '">Delete</button>' : '') + '</small></div>'; }
    });
    st.innerHTML = h; var imgs = st.querySelectorAll('img[data-full]'); [].forEach.call(imgs, function (i) { i.onclick = function () { var w = window.open(); if (w) w.document.write('<img src="' + i.src + '" style="max-width:100%">'); }; });
    if (near || first || S.loc.length) st.scrollTop = st.scrollHeight;
  }
  var imgC = {};
  function imgH(m) {
    var k = m.img; if (imgC[k]) return '<img src="' + imgC[k] + '" alt="Photo" data-full="1">';
    var n = N(), em = S.cur; if (n && !imgC['_' + k]) { imgC['_' + k] = 1; n.api('getChatImage', { email: em, key: k }).then(function (r) { if (r && r.ok && r.dataUrl) { imgC[k] = r.dataUrl; sigs.chat = ''; drawChat(); } }); }
    return '<span style="opacity:.7">Loading photo…</span>';
  }
  var QK = [['Deposit pending', 'Hello! Your deposit is waiting for the final network confirmation. It usually takes a few minutes. I will update you as soon as it is credited.'], ['Withdrawal update', 'Hello! I am checking your withdrawal now. I will come back to you in a few minutes.'], ['Thank you', 'Thank you for your patience. Is there anything else I can help you with?']];
  function build() {
    var c = $('.cht', root);
    c.innerHTML = '<div class="hd"></div><div class="pin" style="display:none"></div><div class="stm" aria-live="polite"></div><div class="qk"></div>' +
      '<div class="cp"><div class="tbr"><button type="button" data-md="reply" class="on">Reply</button><button type="button" data-md="note">Internal note</button></div><div class="cr"><button type="button" class="ib" data-a="att" aria-label="Attach a photo" title="Attach a photo">' + ic('clip', 20) + '</button><textarea id="agmTx" rows="1" placeholder="Write a reply…" aria-label="Message" maxlength="2000"></textarea><button type="button" class="go" data-a="send" aria-label="Send">' + ic('send', 20) + '</button></div></div>';
    sigs.cmp = ''; drawCmp();
  }
  function drawCmp() {
    var cp = $('.cp', root); if (!cp) return; var tx = $('#agmTx', root);
    cp.classList.toggle('nt2', S.mode === 'note'); [].forEach.call(cp.querySelectorAll('[data-md]'), function (b) { b.classList.toggle('on', b.getAttribute('data-md') === S.mode); });
    if (tx) tx.placeholder = S.mode === 'note' ? 'Write a note. Only agents and the owner see it…' : 'Write a reply…';
    var at = $('[data-a=att]', cp); if (at) at.style.visibility = S.mode === 'note' ? 'hidden' : '';
    var qk = $('.qk', root); if (!qk) return;
    var s = S.mode + '|' + S.cur; if (qk.getAttribute('data-s') === s) return; qk.setAttribute('data-s', s);
    var chips = S.mode === 'note' ? '' : '<button type="button" class="p" data-a="qrm">' + ic('bolt', 14) + 'Quick replies</button><button type="button" data-ext="share">' + ic('scr', 14) + 'Share screen</button><button type="button" data-ext="request">' + ic('doc', 14) + 'Request document</button><button type="button" data-ext="send">' + ic('clip', 14) + 'Send document</button><button type="button" data-a="review">' + ic('shield', 14) + 'Account review</button>';
    qk.innerHTML = chips; qk.style.display = chips ? '' : 'none'; closePop();
  }
  function stf(k) { var q = { share: '#agd .nss-bb', request: '#agd .ncd-staff [data-sb="req"]', send: '#agd .ncd-staff label' }[k]; return q ? document.querySelector(q) : null; }
  function stfGo(k) { var b = stf(k); if (b) { try { b.click(); } catch (e) { toast('Not available now'); } } else toast(k === 'share' ? 'Screen sharing is still loading. Try again in a moment.' : 'Still loading. Try again in a moment.'); }
  function stash() { try { return JSON.parse(localStorage.getItem('agm_qr') || '[]'); } catch (e) { return []; } }
  function stashSet(a) { try { localStorage.setItem('agm_qr', JSON.stringify(a.slice(0, 30))); } catch (e) { } }
  function closePop() { var p = $('.pp', root); if (p) p.remove(); }
  function qrPop() {
    var old = $('.pp', root); if (old) { old.remove(); return; }
    var q = qFor(S.cur), mine = stash(), h = '';
    var ctx = [];
    if (q.some(function (y) { return y.kind === 'crypto_deposit' || y.kind === 'deposit'; })) ctx.push(['Deposit is pending', 'Hello! Your deposit is waiting for the final network confirmation. It usually takes a few minutes. I will update you as soon as it is credited.']);
    if (q.some(function (y) { return y.kind === 'withdrawal'; })) ctx.push(['Withdrawal in review', 'Hello! Your withdrawal is being reviewed by our team. I will come back to you as soon as I have an update.']);
    var base = [['Greeting', 'Hello! How can I help you today?'], ['One moment', 'One moment please, I am checking this for you.'], ['Thank you for waiting', 'Thank you for your patience. Is there anything else I can help you with?'], ['Ask for a screenshot', 'Could you send me a screenshot of what you see on your screen?'], ['Ask for transaction details', 'Could you please send me the transaction ID (hash) and the amount, so I can check it for you?'], ['Account review', 'To keep your account safe we need to check a few details. I am sending you a short request now. Your funds are safe.'], ['Closing', 'I am glad I could help. If you need anything else, just write to me here. Have a great day!']];
    function row(t, i, k) { return '<div style="display:flex;align-items:flex-start"><button type="button" class="qi" data-qt="' + k + i + '"><div><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></div></button>' + (k === 'm' ? '<button type="button" class="qx" data-qdel="' + i + '" aria-label="Delete template" title="Delete">' + ic('trash', 15) + '</button>' : '') + '</div>'; }
    if (ctx.length) h += '<h6>For this client</h6>' + ctx.map(function (t, i) { return row(t, i, 'c'); }).join('');
    if (mine.length) h += '<h6>My templates</h6>' + mine.map(function (t, i) { return row(t, i, 'm'); }).join('');
    h += '<h6>Quick replies</h6>' + base.map(function (t, i) { return row(t, i, 'b'); }).join('') + '<button type="button" class="bt s sv" data-a="qsave">' + ic('plus', 15) + 'Save my current text as a template</button>';
    var d = document.createElement('div'); d.className = 'pp'; d.innerHTML = h; d._t = { c: ctx, m: mine, b: base }; $('.cp', root).appendChild(d);
  }
  function sizeTx() { var t = $('#agmTx', root); if (!t) return; t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; }
  function send() {
    var n = N(), tx = $('#agmTx', root), go = $('.go', root); if (!n || !tx || !S.cur) return; var t = tx.value.trim(); if (!t) return; var em = S.cur;
    go.disabled = true;
    if (S.mode === 'note') {
      n.api('addClientNote', { email: em, text: t }).then(function (r) { go.disabled = false; if (r && r.ok) { tx.value = ''; sizeTx(); toast('Note added'); n.reload(); setTimeout(function () { sigs.chat = ''; drawChat(); }, 700); } else toast('✗ ' + ((r && r.error) || 'Could not add the note')); }).catch(function () { go.disabled = false; toast('Connection problem. Try again.'); });
      return;
    }
    var id = 'a' + Date.now() + Math.random().toString(36).slice(2, 7), ts = Date.now();
    n.api('sendChatMessage', { email: em, text: t, clientMsgId: id }).then(function (r) {
      go.disabled = false;
      if (!r || !r.ok) { toast((r && r.needPerm === 'assign') ? 'This client is no longer on your list. Your message was not sent.' : ((r && r.error) || 'Could not send. Try again.')); return; }
      tx.value = ''; sizeTx(); if (em === S.cur) { S.loc.push({ from: 'admin', text: t, ts: ts, id: id }); sigs.chat = ''; drawChat(); } loadIn(); tx.focus();
    }).catch(function () { go.disabled = false; toast('Connection problem. Your message was not sent.'); });
  }
  function act(op, id) {
    var n = N(), em = S.cur; if (!n || !em) return;
    if (op === 'xa' || op === 'xr') { var fake = { disabled: false, getAttribute: function (k) { return { 'data-id': id, 'data-em': em, 'data-xr': op === 'xa' ? 'ap' : 'rj' }[k] || null; } }; try { n.click(fake); } catch (e) { toast('Could not open this request'); } }
    else n.actFor(op, id, em);
    setTimeout(function () { loadQ(true); n.reload(); }, 2200); setTimeout(function () { loadQ(true); n.reload(); }, 5200);
  }

  /* ───────── panel ───────── */
  function drawPanel() {
    var p = $('.pnl', root); if (!p) return; var c = cardOk();
    if (!S.cur) { if (sigs.pnl !== 'none') { sigs.pnl = 'none'; p.innerHTML = '<div class="empty"><b>Client details</b>Open a conversation to see who you are talking to.</div>'; } return; }
    if (!c) { var e = N() && N().card && N().card.error; var s0 = e ? 'err' + e : 'load'; if (sigs.pnl !== s0) { sigs.pnl = s0; p.innerHTML = e ? '<div class="empty"><b>Not available</b>' + esc(e) + '</div>' : '<div class="sk" style="height:120px"></div><div class="sk" style="height:150px"></div><div class="sk"></div>'; } return; }
    var tot = c.totalUsd || 0, pc = function (v) { return tot > 0 ? Math.max(0, v / tot * 100) : 0; }, q = qFor(S.cur);
    var sig = [S.cur, tot, c.cashUsd, c.btc, c.eth, c.cardStatus, c.kyc, q.map(function (y) { return y.id + y.status; }).join(','), S.cs ? S.cs.level + S.cs.status : '-', (c.assets || []).length].join('|'); if (sigs.pnl === sig) return; sigs.pnl = sig;
    var kyc = String(c.kyc || '').toLowerCase(), ver = c.verified || /approved|verified/.test(kyc);
    var h = '<button type="button" class="hb pnx" data-a="pn" style="align-self:flex-end">' + ic('x', 16) + ' Close</button>' +
      '<div class="bal"><small>TOTAL BALANCE</small><b>' + esc(money(tot, c)) + '</b><div class="bar"><i style="width:' + pc(c.cashUsd) + '%;background:#fff"></i><i style="width:' + pc(c.btcUsd) + '%;background:#FFD27A"></i><i style="width:' + pc(c.ethUsd) + '%;background:#C9B6FF"></i><i style="width:' + pc(c.otherUsd) + '%;background:#8FF0C4"></i></div></div>' +
      '<div class="as"><div style="--c:#4ea1ff"><i></i><span>Cash</span><b>' + esc(money(c.cashUsd, c)) + '</b></div><div style="--c:#F5A524"><i></i><span>Bitcoin</span><b>' + esc(coin(c.btc)) + ' BTC<small>≈ ' + esc(money(c.btcUsd, c)) + '</small></b></div><div style="--c:#8B8DF5"><i></i><span>Ethereum</span><b>' + esc(coin(c.eth)) + ' ETH<small>≈ ' + esc(money(c.ethUsd, c)) + '</small></b></div>' +
      (c.assets || []).map(function (a) { return '<div style="--c:' + esc(a.color || '#8793a8') + '"><i></i><span>' + esc(a.name) + '</span><b>' + esc(coin(a.amount)) + ' ' + esc(a.sym) + '<small>≈ ' + esc(money(a.usd, c)) + '</small></b></div>'; }).join('') + '</div>' +
      '<h5>Account</h5><div class="tg">' + (ver ? '<span class="g">' + ic('shield', 13) + 'Verified</span>' : '<span class="w">Not verified</span>') + (c.cardStatus ? '<span class="' + (/frozen/i.test(c.cardStatus) ? 'r' : '') + '">Card ' + esc(c.cardStatus) + '</span>' : '') + (c.accountType ? '<span>' + esc(c.accountType === 'exchange' ? 'Exchange' : c.accountType === 'banking' ? 'Banking' : c.accountType) + '</span>' : '') + '</div>';
    if (S.cs && S.cs.level) { var lv = S.cs.level, cl = lv === 'info' ? 'var(--ac)' : lv === 'limited' ? 'var(--wr)' : 'var(--bad)', nm = { info: 'Documents requested', limited: 'Limited', restricted: 'Restricted', frozen: 'Frozen', closing: 'Closing' }[lv] || lv;
      h += '<div class="cs" style="--c:' + cl + '">' + ic('shield', 20) + '<span>Account review · ' + esc(nm) + '<small>Case #' + esc(S.cs.no || '') + (S.cs.status ? ' · ' + esc(String(S.cs.status).replace(/_/g, ' ')) : '') + '</small></span><button type="button" class="bt s" data-a="review">Open</button></div>'; }
    h += '<h5>Open requests · ' + q.length + '</h5>' + (q.length ? q.slice(0, 5).map(function (y) { var k = kd(y); return '<div class="or" style="--c:' + k.c + '"><i>' + ic(k.i, 17) + '</i><span>' + amt(y, c) + '</span><span class="pl" style="flex:none;--c:' + k.c + '">' + k.s + '</span></div>'; }).join('') : '<div class="or" style="color:var(--mu);font-weight:600">Nothing is waiting</div>') +
      '<h5>Quick actions</h5><div class="qa">' +
      '<button type="button" data-a="fund" style="--c:var(--ok)">' + ic('plus', 21) + 'Add funds</button><button type="button" data-a="share" style="--c:var(--ac)">' + ic('scr', 21) + 'Share screen</button><button type="button" data-a="notice" style="--c:var(--ac)">' + ic('bell', 21) + 'Notice</button><button type="button" data-a="review" style="--c:var(--wr)">' + ic('shield', 21) + 'Review</button>' +
      '<button type="button" data-a="note" style="--c:var(--vi)">' + ic('note', 21) + 'Notes</button><button type="button" data-a="hist" style="--c:var(--ac)">' + ic('hist', 21) + 'History</button><button type="button" data-a="reqdoc" style="--c:var(--wr)">' + ic('doc', 21) + 'Request doc</button><button type="button" data-a="limits" style="--c:var(--bad)">' + ic('lock', 21) + 'Limits</button></div>';
    var keep = p.scrollTop; p.innerHTML = h; p.scrollTop = keep;
  }

  /* ───────── open-client sheet ───────── */
  function sheet(tab) {
    var n = N(), c = cardOk(); if (!c) { toast('Client details are still loading'); return; } S.sheet = tab || 'wallet'; drawSheet();
  }
  function closeSheet() { S.sheet = ''; var m = $('.shm', root); if (m) m.remove(); }
  function drawSheet() {
    var c = cardOk(); if (!S.sheet || !c) { closeSheet(); return; } var old = $('.shm', root), keep = old ? $('.sb', old).scrollTop : 0; if (old) old.remove();
    var tabs = [['wallet', 'Wallet'], ['pay', 'Payment details'], ['act', 'Activity'], ['note', 'Notes' + ((c.notes || []).length ? ' · ' + c.notes.length : '')]], b = '';
    var p = c.payments || {}, short = function (a) { a = String(a || ''); return a.length > 24 ? a.slice(0, 11) + '…' + a.slice(-9) : a; };
    if (S.sheet === 'wallet') b = '<div class="kvr"><span>Cash</span><b>' + esc(money(c.cashUsd, c)) + '</b></div><div class="kvr"><span>Bitcoin</span><b>' + esc(coin(c.btc)) + ' BTC</b></div><div class="kvr"><span>Ethereum</span><b>' + esc(coin(c.eth)) + ' ETH</b></div>' + (c.assets || []).map(function (a) { return '<div class="kvr"><span>' + esc(a.name) + '</span><b>' + esc(coin(a.amount)) + ' ' + esc(a.sym) + '</b></div>'; }).join('') +
      '<div class="kvr"><span>Country</span><b>' + esc(c.country || 'Not provided') + '</b></div><div class="kvr"><span>Account</span><b>' + esc(c.accountNo || '—') + '</b></div><div class="kvr"><span>Currency</span><b>' + esc(c.currency || 'USD') + '</b></div><div class="kvr"><span>Transactions</span><b>' + esc(c.txCount || 0) + '</b></div>';
    else if (S.sheet === 'pay') b = (p.btc ? '<div class="kvr"><span>Bitcoin</span><code title="' + esc(p.btc) + '">' + esc(short(p.btc)) + '</code><button type="button" class="bt s" data-cp="' + esc(p.btc) + '">Copy</button></div>' : '<div class="kvr"><span>Bitcoin</span><b style="color:var(--mu)">Not connected</b></div>') +
      (p.eth ? '<div class="kvr"><span>Ethereum</span><code title="' + esc(p.eth) + '">' + esc(short(p.eth)) + '</code><button type="button" class="bt s" data-cp="' + esc(p.eth) + '">Copy</button></div>' : '<div class="kvr"><span>Ethereum</span><b style="color:var(--mu)">Not connected</b></div>') +
      (p.iban ? '<div class="kvr"><span>IBAN</span><code>' + esc(p.iban) + '</code><button type="button" class="bt s" data-rev="iban">Show</button></div>' : '<div class="kvr"><span>IBAN</span><b style="color:var(--mu)">Not connected</b></div>') +
      (p.dests || []).map(function (d) { return '<div class="kvr"><span>Payout · ' + esc(d.method) + '</span><code>' + esc(d.masked) + '</code><button type="button" class="bt s" data-rev="' + esc(d.id || d.key || '') + '">Show</button></div>'; }).join('') + '<div class="kvr" style="font-size:12px;color:var(--mu)">Full details are logged under your name when shown.</div>';
    else if (S.sheet === 'act') b = (c.ops || []).length ? c.ops.map(function (x) { var k = kd(x), st = pend(x) ? k.s : (x.returned ? 'Refunded' : x.status === 'completed' || x.status === 'approved' ? 'Completed' : 'Rejected'); return '<div class="kvr"><span style="color:' + k.c + '">' + ic(k.i, 17) + '</span><b style="text-align:left">' + k.l + ' · ' + amt(x, c) + '<small style="display:block;color:var(--mu);font-weight:500">' + esc(x.at ? new Date(x.at).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '') + '</small></b><span class="pl" style="--c:' + (pend(x) ? k.c : st === 'Rejected' ? 'var(--bad)' : 'var(--ok)') + '">' + st + '</span></div>'; }).join('') : '<div class="empty"><b>No activity yet</b>No deposits or withdrawals.</div>';
    else b = '<textarea class="nta" id="agmNt" maxlength="600" placeholder="Add a note. Only agents and the owner see it."></textarea><button type="button" class="bt p" data-a="addnote" style="align-self:flex-start">Add note</button>' + ((c.notes || []).slice().reverse().map(function (x) { return '<div class="nt"><div>' + esc(x.text) + '</div><small><span>' + esc(x.byName || x.by || '') + ' · ' + esc(x.ts ? dayLabel(x.ts) + ' ' + hm(x.ts) : '') + '</span><button type="button" data-delnote="' + esc(x.id) + '">Delete</button></small></div>'; }).join(''));
    var m = document.createElement('div'); m.className = 'shm'; m.innerHTML = '<div class="sh" role="dialog" aria-label="Client"><header>' + av(c.name, c.email, 1) + '<div><b>' + esc(c.name) + '</b><small>' + esc(c.email) + '</small></div><button type="button" class="hb" data-a="shx" style="width:38px;padding:0;justify-content:center" aria-label="Close">' + ic('x', 18) + '</button></header><div class="stb">' + tabs.map(function (t) { return '<button type="button" data-st="' + t[0] + '" class="' + (S.sheet === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div class="sb">' + b + '</div></div>';
    root.appendChild(m); $('.sb', m).scrollTop = keep;
  }

  /* ───────── events ───────── */
  function onClick(e) {
    var t = e.target, b;
    if ((b = t.closest('[data-r]'))) { var a = b.getAttribute('data-r'); if (a === 'me') return; var mn = $('.mn', root); if (mn) mn.classList.remove('on'); rail(a); return; }
    if (t.closest('.mm')) { var mn2 = $('.mn', root); drawMenu(); mn2.classList.toggle('on'); e.stopPropagation(); return; }
    if ((b = t.closest('[data-f]'))) { S.flt = b.getAttribute('data-f'); sigs.list = ''; sigs.rail = ''; var tb = $('.fl', root); if (tb) tb.setAttribute('data-s', ''); drawList(); drawRail(); return; }
    if ((b = t.closest('.it[data-e]'))) { open(b.getAttribute('data-e')); return; }
    if ((b = t.closest('[data-op]'))) { if (b.disabled) return; b.disabled = true; setTimeout(function () { b.disabled = false; }, 1800); act(b.getAttribute('data-op'), b.getAttribute('data-id')); return; }
    if ((b = t.closest('[data-ask]'))) { S.mode = 'reply'; var tx = $('#agmTx', root); drawCmp(); if (tx) { if (!tx.value) tx.value = 'Hello! Could you please send me a little more information about this transaction so I can check it for you?'; sizeTx(); tx.focus(); } return; }
    if ((b = t.closest('[data-qt]'))) { var pp = $('.pp', root), key = b.getAttribute('data-qt'), arr = pp && pp._t[{ c: 'c', m: 'm', b: 'b' }[key[0]]], it = arr && arr[+key.slice(1)], tx2 = $('#agmTx', root); closePop(); if (it && tx2) { S.mode = 'reply'; tx2.value = it[1]; sizeTx(); tx2.focus(); } return; }
    if ((b = t.closest('[data-qdel]'))) { var a1 = stash(); a1.splice(+b.getAttribute('data-qdel'), 1); stashSet(a1); closePop(); qrPop(); return; }
    if ((b = t.closest('[data-ext]'))) { stfGo(b.getAttribute('data-ext')); return; }
    if ((b = t.closest('[data-md]'))) { S.mode = b.getAttribute('data-md'); var qq = $('.qk', root); if (qq) qq.setAttribute('data-s', ''); sigs.chat = ''; drawCmp(); drawChat(); var t3 = $('#agmTx', root); if (t3) t3.focus(); return; }
    if ((b = t.closest('[data-delnote]'))) { var nn = N(); if (!nn) return; b.disabled = true; nn.api('deleteClientNote', { email: S.cur, id: b.getAttribute('data-delnote') }).then(function (r) { if (r && r.ok) { toast('Note deleted'); nn.reload(); setTimeout(function () { sigs.chat = ''; drawChat(); if (S.sheet) drawSheet(); }, 700); } else { b.disabled = false; toast('✗ ' + ((r && r.error) || 'Could not delete (you can delete your own notes)')); } }).catch(function () { b.disabled = false; }); return; }
    if ((b = t.closest('[data-st]'))) { S.sheet = b.getAttribute('data-st'); drawSheet(); return; }
    if ((b = t.closest('[data-cp]'))) { try { navigator.clipboard.writeText(b.getAttribute('data-cp')); toast('Copied'); } catch (x) { } return; }
    if ((b = t.closest('[data-rev]'))) {
      var sp = b.previousElementSibling; if (b.getAttribute('data-on')) { sp.textContent = b.getAttribute('data-mask'); b.textContent = 'Show'; b.removeAttribute('data-on'); return; }
      var n3 = N(); b.disabled = true; n3.api('agentReveal', { email: S.cur, what: b.getAttribute('data-rev') }).then(function (r) { b.disabled = false; if (r && r.ok && r.value) { b.setAttribute('data-mask', sp.textContent); sp.textContent = r.value; b.textContent = 'Hide'; b.setAttribute('data-on', '1'); setTimeout(function () { if (b.getAttribute('data-on') && document.body.contains(b)) b.click(); }, 20000); } else toast((r && r.error) || 'Not available'); }).catch(function () { b.disabled = false; }); return;
    }
    if (t.classList && t.classList.contains('shm')) { closeSheet(); return; }
    if ((b = t.closest('[data-a]'))) {
      var a2 = b.getAttribute('data-a'), n2 = N(), cd = cardOk(), nm = (cd && cd.name) || cur().name || '';
      if (a2 === 'back') closeChat();
      else if (a2 === 'send') send();
      else if (a2 === 'att') { var f = document.getElementById('agdPh'); if (f) f.click(); else toast('Not available now'); }
      else if (a2 === 'view') { if (window.NCAgView) window.NCAgView.open(S.cur, nm); else toast('Not available now'); }
      else if (a2 === 'open') sheet('wallet');
      else if (a2 === 'hist') sheet('act');
      else if (a2 === 'shx') closeSheet();
      else if (a2 === 'pn') { S.pn = !S.pn; root.classList.toggle('pn', S.pn); }
      else if (a2 === 'qrm') qrPop();
      else if (a2 === 'qsave') { var tv = ($('#agmTx', root) || {}).value || ''; tv = tv.trim(); if (tv.length < 3) { toast('Type your text in the message box first'); return; } var ar = stash(); ar.unshift([tv.slice(0, 40).replace(/\s+\S*$/, '') || tv.slice(0, 40), tv]); stashSet(ar); closePop(); qrPop(); toast('Template saved'); }
      else if (a2 === 'share') stfGo('share');
      else if (a2 === 'reqdoc') stfGo('request');
      else if (a2 === 'review' || a2 === 'limits') { if (window.NCReview) window.NCReview.open(S.cur, nm, { agent: true }); else toast('Not available now'); }
      else if (a2 === 'fund') { var f2 = document.getElementById('agdAddF'); if (f2) f2.click(); else toast('Client details are still loading'); }
      else if (a2 === 'notice') { var nb = document.getElementById('agdBell') || document.getElementById('agdNs'); if (nb) nb.click(); else toast('Not available now'); }
      else if (a2 === 'note') { S.pn = false; root.classList.remove('pn'); S.mode = 'note'; var qq2 = $('.qk', root); if (qq2) qq2.setAttribute('data-s', ''); sigs.chat = ''; drawCmp(); drawChat(); var t4 = $('#agmTx', root); if (t4) t4.focus(); }
      else if (a2 === 'addnote') { var ta = $('#agmNt', root), v = ta ? ta.value.trim() : ''; if (!v) { toast('Write a note first'); return; } b.disabled = true; n2.api('addClientNote', { email: S.cur, text: v }).then(function (r) { b.disabled = false; if (r && r.ok) { n2.reload(); toast('Note added'); setTimeout(function () { sigs.chat = ''; drawChat(); drawSheet(); }, 700); } else toast('✗ ' + ((r && r.error) || 'Could not add the note')); }).catch(function () { b.disabled = false; }); }
      return;
    }
    if (!t.closest('.pp')) closePop();
    var mn3 = $('.mn', root); if (mn3 && mn3.classList.contains('on') && !t.closest('.mn')) mn3.classList.remove('on');
  }
  function onKey(e) {
    var t = e.target;
    if (t && t.id === 'agmTx' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); return; }
    if (e.key === 'Escape' && $('.pp', root)) { closePop(); e.stopPropagation(); return; }
    if (e.key === 'Escape') { if (S.sheet) { closeSheet(); e.stopPropagation(); } else if (S.pn) { S.pn = false; root.classList.remove('pn'); } else if (S.cur && !document.querySelector('#agd .agd-modal,#agdFm,#agdRm')) closeChat(); }
  }
  function onInput(e) {
    var t = e.target; if (t.id === 'agmTx') { sizeTx(); var n = N(); if (S.mode === 'reply' && n && S.cur && !onInput.tt) { n.api('setTyping', { email: S.cur, typing: true }); onInput.tt = setTimeout(function () { onInput.tt = 0; }, 3500); } }
    else if (t.classList && t.classList.contains('qs')) { S.q = t.value.trim(); sigs.list = ''; drawList(); }
  }

  /* ───────── mount / lifecycle ───────── */
  function draw() {
    if (!root) return; root.setAttribute('data-v', S.v); root.classList.toggle('pn', S.pn);
    var l = $('.lst', root); if (l) { drawList(); }
    drawChat(); drawPanel(); drawRail();
  }
  function mount() {
    css(); root = document.createElement('div'); root.id = 'agm'; root.setAttribute('data-v', 'list');
    root.innerHTML = '<nav class="rail" aria-label="Agent desk"></nav><section class="lst"><div class="lh"><h2>Conversations</h2><button type="button" class="mm" aria-label="Menu">' + ic('cls', 20) + '</button></div><div class="mn"></div><div class="srch">' + ic('search', 17) + '<input class="qs" type="search" placeholder="Search by name or e-mail" aria-label="Search" autocomplete="off"></div><div class="fl"></div><div class="rows" role="list"></div></section><section class="cht"></section><aside class="pnl" aria-label="Client"></aside>';
    document.body.appendChild(root);
    var d = $('#agd'); if (d) d.classList.add('agm-h');
    root.addEventListener('click', function (e) { try { onClick(e); } catch (x) { fail(x); } });
    root.addEventListener('keydown', function (e) { try { onKey(e); } catch (x) { fail(x); } }, true);
    root.addEventListener('input', function (e) { try { onInput(e); } catch (x) { fail(x); } });
    document.addEventListener('click', function (e) { var mn = root && $('.mn', root); if (mn && mn.classList.contains('on') && !e.target.closest('.mn,.mm')) mn.classList.remove('on'); });
    on = true; drawMenu(); draw(); loadIn(); loadQ(true);
    T.push(setInterval(function () { try { if (!on) return; if (!document.hidden) { loadIn(); } drawList(); drawChat(); drawPanel(); drawCmp(); if (S.sheet && !$('.shm', root)) drawSheet(); } catch (x) { fail(x); } }, 1500));
    T.push(setInterval(function () { try { loadQ(false); } catch (x) { } }, 9000));
    T.push(setInterval(function () { try { if (on && S.cur && !document.hidden) loadCase(); } catch (x) { } }, 20000));
    document.addEventListener('visibilitychange', function () { if (!document.hidden && on) { loadIn(); loadQ(true); } });
  }
  function off(why) {
    on = false; T.forEach(clearInterval); T = [];
    if (root) { root.remove(); root = null; }
    var d = $('#agd'); if (d) d.classList.remove('agm-h'); var s = $('#agmCss'); if (s) s.remove();
    if (why === 'classic') { window.__agm = 0; var chip = document.createElement('button'); chip.id = 'agmBack'; chip.type = 'button'; chip.textContent = 'New design'; chip.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:100070;height:40px;padding:0 16px;border-radius:99px;border:1px solid rgba(0,212,255,.6);background:#0F1624;color:#00D4FF;font:700 13px system-ui;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.4)'; chip.onclick = function () { try { localStorage.removeItem('agm_ui'); } catch (e) { } location.reload(); }; document.body.appendChild(chip); }
  }
  function fail(e) {
    if (dead) return; dead = true;
    try { sessionStorage.setItem('agm_off', '1'); } catch (x) { }
    try { console.warn('[agent-mp] disabled:', e && e.message ? e.message : e); } catch (x) { }
    off('fail');
  }
  window.addEventListener('error', function (e) { try { if (on && e && /agent-mp/.test(String(e.filename || ''))) fail(e.error || e.message); } catch (x) { } });
  function boot() {
    var tries = 0, iv = setInterval(function () {
      tries++; try {
        if ($('#agd') && N() && $('#agdList')) {
          clearInterval(iv);
          try { if (localStorage.getItem('agm_ui') === 'classic') { off('classic'); window.__agm = 0; var ch = document.createElement('button'); ch.id = 'agmBack'; ch.type = 'button'; ch.textContent = 'New design'; ch.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:100070;height:40px;padding:0 16px;border-radius:99px;border:1px solid rgba(0,212,255,.6);background:#0F1624;color:#00D4FF;font:700 13px system-ui;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.4)'; ch.onclick = function () { try { localStorage.removeItem('agm_ui'); } catch (e) { } location.reload(); }; document.body.appendChild(ch); return; } } catch (e) { }
          mount();
        } else if (tries > 200) clearInterval(iv);
      } catch (e) { clearInterval(iv); fail(e); }
    }, 400);
  }
  boot();
})();
