/* crm-hub.js v1 — "CRM" tab of the admin panel: client 360°.
   Left: clients with search, smart filters, tags, sort and bulk actions. Right: one client with quick actions,
   what is waiting for a decision, a single timeline (client events + staff actions + screen shares) and notes/tags.
   It sits on top of the existing admin: old tabs, drawer, chat, balance and permission rules keep working.
   Needs worker actions crmClients, getClientCard, adminAuditLog (owner), ssAudit, setClientTags, addClientNote, deleteClientNote. */
(function () {
  'use strict';
  if (window.__ncCrm) return; window.__ncCrm = 1;
  var BASE = window.WORKER_LOGIN_URL || window.WORKER_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  var PRESET_TAGS = ['VIP', 'Check source of funds', 'High risk', 'Business', 'Slow to reply', 'Fraud watch'];
  var S = { rows: [], q: '', f: 'all', tag: '', sort: 'seen', sel: '', checked: {}, loaded: false, busy: false, err: '', tab: 'overview', det: null, detFor: '', tl: null, tlFor: '', tlF: 'all', timer: 0, mobileDetail: false };

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function token() { try { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : localStorage.getItem('session_token'); } catch (e) { return localStorage.getItem('session_token'); } }
  function post(action, body) {
    return fetch(BASE + '?action=' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: token() }, body || {})) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Connection error' }; });
  }
  function toast(m, bad) { try { if (typeof window.toast === 'function') window.toast(m, bad); } catch (e) { } }
  function money(n, cur) { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur || 'USD', maximumFractionDigits: 2 }).format(Number(n) || 0); } catch (e) { return '$' + (Number(n) || 0).toFixed(2); } }
  function ago(ts) {
    if (!ts) return 'never';
    var s = Math.max(0, (Date.now() - ts) / 1000);
    if (s < 90) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago';
    if (s < 86400 * 30) return Math.round(s / 86400) + ' d ago'; return new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  function when(ts) { try { return new Date(ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function initials(n, e) { var p = String(n || e || '?').trim().split(/\s+/); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : '')).toUpperCase(); }
  function hue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function online(r) { return r.lastSeenAt && Date.now() - r.lastSeenAt < 5 * 60000; }
  function attn(r) { return (r.pendW || 0) + (r.pendD || 0) + (r.kyc ? 1 : 0) + (r.unread || 0); }

  var IC = {
    chat: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    screen: '<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/></svg>',
    wallet: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1.2"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    csv: '<svg viewBox="0 0 24 24"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    tag: '<svg viewBox="0 0 24 24"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3"/></svg>',
    ref: '<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>'
  };
  function ic(n) { return '<svg class="crm-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + IC[n].replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>'; }

  function css() {
    if ($('#crmCss')) return; var st = document.createElement('style'); st.id = 'crmCss';
    st.textContent =
      '#crmRoot{--b:rgba(255,255,255,.09);--bg2:rgba(255,255,255,.04);--mu:#8b97a8;--tx:#e8eef6;--ac:#62e8c2;--ac2:#45cfa8;color:var(--tx)}' +
      '#crmRoot .crm-i{width:16px;height:16px;flex:none}' +
      '.crm-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}.crm-k{padding:13px 15px;border-radius:16px;background:var(--bg2);border:1px solid var(--b);cursor:default}.crm-k b{display:block;font-size:22px;font-weight:800;line-height:1.1}.crm-k span{font-size:12px;color:var(--mu);font-weight:600}.crm-k.a b{color:#fbbf24}.crm-k.g b{color:var(--ac)}.crm-k[data-kf]{cursor:pointer;transition:transform .15s,border-color .2s}.crm-k[data-kf]:hover{transform:translateY(-2px);border-color:rgba(98,232,194,.5)}' +
      '.crm-wrap{display:grid;grid-template-columns:minmax(330px,420px) 1fr;gap:14px;align-items:start}' +
      '.crm-pane{border-radius:18px;background:var(--bg2);border:1px solid var(--b);overflow:hidden;min-width:0}' +
      '.crm-lh{padding:12px;border-bottom:1px solid var(--b);display:grid;grid-template-columns:minmax(0,1fr);gap:9px}.crm-sr{display:flex;gap:8px}.crm-in{flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:12px;background:rgba(0,0,0,.22);border:1px solid var(--b)}#crmRoot .crm-in input,#crmRoot .crm-in input:focus{flex:1;min-width:0;background:transparent!important;border:0!important;box-shadow:none!important;outline:0;color:inherit;font:inherit;font-size:14px;padding:11px 0!important;height:auto!important;border-radius:0!important}.crm-in:focus-within{border-color:rgba(98,232,194,.6)}' +
      '.crm-sel{flex:none;width:auto!important;max-width:44%;padding:9px 10px;border-radius:12px;background:rgba(0,0,0,.22)!important;border:1px solid var(--b)!important;color:inherit!important;font:inherit;font-size:13px}.crm-sel option{color:#000}' +
      '.crm-ch{display:flex!important;gap:6px!important;flex-wrap:wrap!important;flex-direction:row!important;justify-content:flex-start!important;align-content:flex-start!important;border:0!important;padding:0!important;margin-left:0!important}.crm-c{flex:none!important;appearance:none;cursor:pointer;font:inherit;font-weight:700;font-size:12px;padding:6px 11px;border-radius:99px;border:1px solid var(--b);background:transparent;color:var(--mu);transition:all .15s}.crm-c:hover{color:var(--tx)}.crm-c.on{background:rgba(98,232,194,.16);border-color:rgba(98,232,194,.5);color:#bff7e8}.crm-c i{font-style:normal;opacity:.7;margin-left:4px}' +
      '.crm-bulk{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:9px 12px;background:rgba(98,232,194,.1);border-bottom:1px solid rgba(98,232,194,.3);font-size:13px;font-weight:700;animation:crmUp .2s ease both}' +
      '.crm-list{max-height:calc(100vh - 360px);min-height:300px;overflow:auto}.crm-r{display:flex;gap:11px;align-items:center;padding:11px 12px;border-bottom:1px solid var(--b);cursor:pointer;transition:background .15s;position:relative}.crm-r:hover{background:rgba(255,255,255,.04)}.crm-r.on{background:rgba(98,232,194,.1);box-shadow:inset 3px 0 0 var(--ac)}' +
      '.crm-ck{width:17px;height:17px;accent-color:#45cfa8;flex:none;cursor:pointer}.crm-av{flex:none;width:40px;height:40px;border-radius:13px;display:grid;place-items:center;font-weight:800;font-size:14px;color:#fff;position:relative}.crm-av u{position:absolute;right:-2px;bottom:-2px;width:11px;height:11px;border-radius:50%;background:#62e8c2;border:2px solid #10161d;text-decoration:none}' +
      '.crm-rm{flex:1;min-width:0}.crm-rn{display:flex;gap:6px;align-items:center;font-weight:700;font-size:14px}.crm-rn span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.crm-re{font-size:12px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.crm-rt{display:flex;gap:5px;flex-wrap:wrap;margin-top:4px}' +
      '.crm-rr{flex:none;text-align:right;font-size:12px;color:var(--mu)}.crm-rr b{display:block;font-size:13.5px;color:var(--tx)}' +
      '.crm-tg{display:inline-block;font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:99px;background:rgba(139,123,255,.18);color:#cfc6ff}.crm-tg.v{background:rgba(98,232,194,.16);color:#8ff0d6}.crm-tg.r{background:rgba(239,68,68,.16);color:#fca5a5}.crm-tg.w{background:rgba(251,191,36,.16);color:#fcd34d}' +
      '.crm-more{display:block;width:100%;padding:12px;background:none;border:0;color:var(--ac);font:inherit;font-weight:700;cursor:pointer}' +
      '.crm-d{padding:0}.crm-dh{display:flex;gap:14px;align-items:center;padding:18px;border-bottom:1px solid var(--b);flex-wrap:wrap;background:radial-gradient(120% 140% at 0 0,rgba(98,232,194,.1),transparent 60%)}.crm-dh .crm-av{width:58px;height:58px;border-radius:18px;font-size:19px}.crm-dh h3{margin:0;font-size:19px;font-weight:800}.crm-dh .s{font-size:13px;color:var(--mu);word-break:break-all}' +
      '.crm-act{display:flex;gap:8px;flex-wrap:wrap;padding:12px 18px;border-bottom:1px solid var(--b)}.crm-lh .crm-b{flex:none;padding:9px 11px}.crm-b{flex:none!important;appearance:none;cursor:pointer;font:inherit;font-weight:700;font-size:13px;padding:9px 13px;border-radius:12px;border:1px solid var(--b);background:rgba(255,255,255,.05);color:inherit;display:inline-flex;align-items:center;gap:7px;transition:all .15s}.crm-b:hover{background:rgba(255,255,255,.1)}.crm-b.p{background:linear-gradient(135deg,#a6fbe2,#45cfa8);border:0;color:#03251b}.crm-b.p:hover{filter:brightness(1.05)}.crm-b:disabled{opacity:.55;cursor:default}' +
      '.crm-tabs{display:flex;gap:4px;padding:10px 18px 0;border-bottom:1px solid var(--b)}.crm-t{appearance:none;cursor:pointer;font:inherit;font-weight:700;font-size:13.5px;padding:10px 14px;border:0;background:none;color:var(--mu);border-bottom:2px solid transparent;margin-bottom:-1px}.crm-t.on{color:var(--tx);border-bottom-color:var(--ac)}' +
      '.crm-db{padding:18px;animation:crmUp .25s ease both}.crm-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:16px}.crm-s{padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid var(--b)}.crm-s span{display:block;font-size:11.5px;color:var(--mu);font-weight:700;text-transform:uppercase;letter-spacing:.4px}.crm-s b{display:block;font-size:16px;margin-top:3px;word-break:break-word}' +
      '.crm-h4{margin:18px 0 8px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:var(--mu)}.crm-wt{display:grid;gap:8px}.crm-w{display:flex;gap:11px;align-items:center;padding:11px 13px;border-radius:13px;background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.3);cursor:pointer;font-weight:700;font-size:13.5px}.crm-w:hover{background:rgba(251,191,36,.14)}.crm-w small{display:block;font-weight:500;color:var(--mu);font-size:12px}.crm-w .go{margin-left:auto;color:#fcd34d}.crm-ok{padding:13px;border-radius:13px;background:rgba(98,232,194,.08);border:1px solid rgba(98,232,194,.25);color:#9ff0d9;font-weight:700;font-size:13.5px}' +
      '.crm-fl{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.crm-ev{display:flex;gap:12px;padding:9px 0;position:relative;animation:crmUp .25s ease both}.crm-ev:not(:last-child):before{content:"";position:absolute;left:13px;top:34px;bottom:-9px;width:2px;background:var(--b)}.crm-ei{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.07);color:var(--mu)}.crm-ei.c{background:rgba(96,165,250,.16);color:#93c5fd}.crm-ei.s{background:rgba(139,123,255,.18);color:#c4b5fd}.crm-ei.v{background:rgba(98,232,194,.16);color:#8ff0d6}.crm-ei.ok{background:rgba(98,232,194,.16);color:#8ff0d6}.crm-ei.bad{background:rgba(239,68,68,.16);color:#fca5a5}.crm-ei .crm-i{width:14px;height:14px}.crm-et{font-size:13.5px;line-height:1.4}.crm-et small{display:block;color:var(--mu);font-size:12px;margin-top:1px}' +
      '.crm-nt{padding:11px 13px;border-radius:13px;background:rgba(255,255,255,.04);border-left:3px solid #8b7bff;margin-bottom:8px;font-size:13.5px;white-space:pre-wrap;word-break:break-word;position:relative}.crm-nt small{display:block;color:var(--mu);font-size:12px;margin-top:5px}.crm-nt button{position:absolute;right:8px;top:8px;background:none;border:0;color:var(--mu);cursor:pointer;font-size:16px}.crm-na{display:flex;gap:8px;margin-top:8px}#crmRoot .crm-na textarea{flex:1;min-height:46px;resize:vertical;padding:10px 12px;border-radius:12px;border:1px solid var(--b)!important;background:rgba(0,0,0,.22)!important;color:inherit!important;font:inherit;font-size:13.5px;outline:0}.crm-na textarea:focus{border-color:rgba(98,232,194,.6)}' +
      '.crm-tgl{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px}.crm-tgl .crm-tg{padding:4px 6px 4px 11px;font-size:12px}.crm-tgl .crm-tg button{background:none;border:0;color:inherit;cursor:pointer;opacity:.7;margin-left:4px;font-size:14px}.crm-emp{padding:44px 20px;text-align:center;color:var(--mu);font-size:14px}.crm-emp b{display:block;font-size:16px;color:var(--tx);margin-bottom:5px}' +
      '.crm-sk{height:62px;margin:8px 12px;border-radius:14px;background:linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.09),rgba(255,255,255,.04));background-size:200% 100%;animation:crmSk 1.3s infinite}' +
      '.crm-back{display:none}' +
      '@keyframes crmUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes crmSk{0%{background-position:200% 0}100%{background-position:-200% 0}}' +
      '@media (max-width:980px){.crm-g{grid-template-columns:repeat(2,minmax(0,1fr))}.crm-wrap{grid-template-columns:1fr}.crm-wrap.det .crm-lp{display:none}.crm-wrap:not(.det) .crm-dp{display:none}.crm-back{display:inline-flex}.crm-list{max-height:none}}' +
      'html[data-theme="light"] #crmRoot{--b:rgba(15,40,60,.12);--bg2:#fff;--mu:#5d6f82;--tx:#14202c}html[data-theme="light"] .crm-in,html[data-theme="light"] .crm-sel,html[data-theme="light"] .crm-na textarea{background:#f3f6f9!important}html[data-theme="light"] #crmRoot .crm-in input{color:#14202c!important;background:transparent!important}html[data-theme="light"] .crm-r:hover{background:#f5f8fb}html[data-theme="light"] .crm-r.on{background:#e6f8f1}html[data-theme="light"] .crm-c.on{color:#0b7a55;background:#dff6ec}html[data-theme="light"] .crm-b{background:#f3f6f9}html[data-theme="light"] .crm-b.p{background:linear-gradient(135deg,#a6fbe2,#45cfa8)}html[data-theme="light"] .crm-s,html[data-theme="light"] .crm-nt{background:#f6f9fb}html[data-theme="light"] .crm-av u{border-color:#fff}html[data-theme="light"] .crm-w{background:#fff6dc}html[data-theme="light"] .crm-ok{background:#e6f8f1;color:#0b7a55}html[data-theme="light"] .crm-tg{color:#5b45e0}html[data-theme="light"] .crm-tg.v{color:#0b7a55}html[data-theme="light"] .crm-tg.r{color:#c0292e}html[data-theme="light"] .crm-tg.w{color:#8a5600}';
    document.head.appendChild(st);
  }

  /* ---------- mount ---------- */
  function mount() {
    var side = $('#adminPanel .admin-sidebar'), main = $('#adminPanel .admin-content');
    if (!side || !main) return false;
    if (!$('[data-section="crm"]')) {
      css();
      var nav = document.createElement('div'); nav.className = 'admin-nav-item'; nav.setAttribute('data-tab', 'crm');
      nav.setAttribute('onclick', "showAdminTab('crm')"); nav.innerHTML = '<span>🧭</span> CRM';
      var ref = side.querySelector('[data-tab="taskQueue"]') || side.querySelector('[data-tab="clients"]'); side.insertBefore(nav, ref || null);
      var sec = document.createElement('div'); sec.className = 'admin-section'; sec.setAttribute('data-section', 'crm');
      sec.innerHTML = '<div id="crmRoot"></div>'; main.appendChild(sec);
      $('#crmRoot').addEventListener('click', onClick);
      $('#crmRoot').addEventListener('input', onInput);
      $('#crmRoot').addEventListener('change', onChange);
      draw();
    }
    return true;
  }
  var wasActive = false;
  function tick() {
    mount();
    var act = !!$('[data-section="crm"].active');
    if (act && !wasActive) { load(); clearInterval(S.timer); S.timer = setInterval(function () { if ($('[data-section="crm"].active') && !document.hidden) load(true); }, 20000); }
    if (!act && wasActive) clearInterval(S.timer);
    wasActive = act;
  }

  /* ---------- data ---------- */
  function load(silent) {
    if (S.busy) return; S.busy = true; if (!silent && !S.loaded) draw();
    return post('crmClients').then(function (r) {
      S.busy = false;
      if (r && r.ok) { S.rows = r.clients || []; S.loaded = true; S.err = ''; } else { S.err = (r && r.error) || 'Could not load clients'; S.loaded = true; }
      drawKeep();
    });
  }
  function byEmail(e) { for (var i = 0; i < S.rows.length; i++) if (S.rows[i].email === e) return S.rows[i]; return null; }
  function filtered() {
    var q = S.q.trim().toLowerCase(), now = Date.now();
    var rows = S.rows.filter(function (r) {
      if (q && (r.email + ' ' + r.name + ' ' + r.country + ' ' + r.tags.join(' ')).toLowerCase().indexOf(q) < 0) return false;
      if (S.tag && r.tags.indexOf(S.tag) < 0) return false;
      switch (S.f) {
        case 'attn': return attn(r) > 0;
        case 'unread': return r.unread > 0;
        case 'kyc': return r.kyc;
        case 'money': return r.pendW + r.pendD > 0;
        case 'new': return now - r.createdAt < 7 * 864e5;
        case 'zero': return !(r.balance > 0);
        case 'unver': return !r.verified;
        case 'online': return online(r);
        case 'vip': return r.tags.some(function (t) { return /vip/i.test(t); });
      }
      return true;
    });
    rows.sort(function (a, b) {
      if (S.sort === 'new') return b.createdAt - a.createdAt;
      if (S.sort === 'bal') return b.balance - a.balance;
      if (S.sort === 'name') return String(a.name || a.email).localeCompare(String(b.name || b.email));
      if (S.sort === 'attn') return attn(b) - attn(a) || (b.lastSeenAt || 0) - (a.lastSeenAt || 0);
      return (b.lastSeenAt || 0) - (a.lastSeenAt || 0) || b.createdAt - a.createdAt;
    });
    return rows;
  }
  function counts() {
    var now = Date.now(), c = { all: S.rows.length, attn: 0, unread: 0, kyc: 0, money: 0, new: 0, zero: 0, unver: 0, online: 0, vip: 0 };
    S.rows.forEach(function (r) { if (attn(r)) c.attn++; if (r.unread) c.unread++; if (r.kyc) c.kyc++; if (r.pendW + r.pendD) c.money++; if (now - r.createdAt < 7 * 864e5) c.new++; if (!(r.balance > 0)) c.zero++; if (!r.verified) c.unver++; if (online(r)) c.online++; if (r.tags.some(function (t) { return /vip/i.test(t); })) c.vip++; });
    return c;
  }
  function loadDetail(email) {
    S.det = null; S.detFor = email; S.tl = null; S.tlFor = email;
    var out = { card: null, staff: [], shares: [] }, left = 3;
    function done() { if (--left > 0) return; if (S.sel !== email) return; S.tl = out; if (S.tab === 'timeline') { var d = $('#crmDB'); if (d) d.innerHTML = timelineHtml(); } }
    post('getClientCard', { email: email }).then(function (r) { if (S.sel !== email) return; S.det = r && r.ok ? r : { fail: (r && r.error) || 'Could not load' }; out.card = (r && r.ok) ? r : null; if (S.tab === 'notes') rerenderNotes(); done(); });
    post('adminAuditLog', { target: email, limit: 60 }).then(function (r) { out.staff = (r && r.ok) ? r : { items: [], labels: {} }; done(); });
    post('ssAudit', { email: email }).then(function (r) { out.shares = (r && r.ok) ? (r.entries || []) : []; done(); });
  }

  /* ---------- draw ---------- */
  function draw() {
    var root = $('#crmRoot'); if (!root) return;
    if (!S.loaded) { root.innerHTML = '<div class="crm-kpis"></div><div class="crm-pane"><div class="crm-sk"></div><div class="crm-sk"></div><div class="crm-sk"></div></div>'; return; }
    var c = counts();
    var kp = '<div class="crm-kpis">' +
      '<div class="crm-k" data-kf="all"><b>' + c.all + '</b><span>Clients</span></div>' +
      '<div class="crm-k g" data-kf="new"><b>' + c.new + '</b><span>New this week</span></div>' +
      '<div class="crm-k a" data-kf="attn"><b>' + c.attn + '</b><span>Need attention</span></div>' +
      '<div class="crm-k" data-kf="online"><b>' + c.online + '</b><span>Online now</span></div>' +
      '<div class="crm-k" data-kf="vip"><b>' + c.vip + '</b><span>VIP</span></div></div>';
    root.innerHTML = kp + '<div class="crm-wrap' + (S.mobileDetail && S.sel ? ' det' : '') + '"><div class="crm-pane crm-lp" id="crmLP"></div><div class="crm-pane crm-dp crm-d" id="crmDP"></div></div>';
    drawList(); drawDetail();
  }
  function drawKeep() { // refresh without losing typing focus
    var root = $('#crmRoot'); if (!root) return;
    if (!$('#crmLP')) return draw();
    var c = counts(), ks = root.querySelectorAll('.crm-k b'); if (ks.length >= 5) { ks[0].textContent = c.all; ks[1].textContent = c.new; ks[2].textContent = c.attn; ks[3].textContent = c.online; ks[4].textContent = c.vip; }
    drawList(true); if (S.sel && !S.det) drawDetail(); else if (S.sel) drawDetailHead();
  }
  function chip(f, label, n) { return '<button type="button" class="crm-c' + (S.f === f && !S.tag ? ' on' : '') + '" data-f="' + f + '">' + label + (n != null ? '<i>' + n + '</i>' : '') + '</button>'; }
  function drawList(keepInput) {
    var lp = $('#crmLP'); if (!lp) return; var c = counts(), rows = filtered();
    var tagCount = {}; S.rows.forEach(function (r) { r.tags.forEach(function (t) { tagCount[t] = (tagCount[t] || 0) + 1; }); });
    var tags = Object.keys(tagCount).sort(function (a, b) { return tagCount[b] - tagCount[a]; }).slice(0, 6);
    var nChecked = Object.keys(S.checked).length;
    var head = '<div class="crm-lh"><div class="crm-sr"><label class="crm-in">' + ic('search') + '<input id="crmQ" placeholder="Search name, e-mail, country, tag…" value="' + esc(S.q) + '" autocomplete="off"></label>' +
      '<select class="crm-sel" id="crmSort" aria-label="Sort"><option value="seen"' + (S.sort === 'seen' ? ' selected' : '') + '>Last seen</option><option value="attn"' + (S.sort === 'attn' ? ' selected' : '') + '>Needs attention</option><option value="new"' + (S.sort === 'new' ? ' selected' : '') + '>Newest</option><option value="bal"' + (S.sort === 'bal' ? ' selected' : '') + '>Balance</option><option value="name"' + (S.sort === 'name' ? ' selected' : '') + '>Name</option></select>' +
      '<button type="button" class="crm-b" data-a="refresh" title="Refresh">' + ic('ref') + '</button></div>' +
      '<div class="crm-ch">' + chip('all', 'All', c.all) + chip('attn', 'Needs attention', c.attn) + chip('unread', 'Unread chat', c.unread) + chip('kyc', 'KYC pending', c.kyc) + chip('money', 'Money pending', c.money) + chip('new', 'New', c.new) + chip('unver', 'Unverified', c.unver) + chip('zero', 'Zero balance', c.zero) +
      tags.map(function (t) { return '<button type="button" class="crm-c' + (S.tag === t ? ' on' : '') + '" data-tag="' + esc(t) + '">' + ic('tag') + ' ' + esc(t) + '<i>' + tagCount[t] + '</i></button>'; }).join('') + '</div></div>';
    var bulk = nChecked ? '<div class="crm-bulk"><span>' + nChecked + ' selected</span><button type="button" class="crm-b" data-a="bulktag">' + ic('tag') + ' Add tag</button><button type="button" class="crm-b" data-a="bulkcsv">' + ic('csv') + ' Export CSV</button><button type="button" class="crm-b" data-a="bulkclear">Clear</button></div>' : '';
    var list;
    if (S.err && !S.rows.length) list = '<div class="crm-emp"><b>Could not load clients</b>' + esc(S.err) + '<br><br><button type="button" class="crm-b p" data-a="refresh">Try again</button></div>';
    else if (!rows.length) list = '<div class="crm-emp"><b>' + (S.rows.length ? 'No clients match' : 'No clients yet') + '</b>' + (S.rows.length ? 'Try another filter or clear the search.' : 'New registrations will appear here.') + '</div>';
    else list = rows.slice(0, S.show || 60).map(rowHtml).join('') + (rows.length > (S.show || 60) ? '<button type="button" class="crm-more" data-a="more">Show more (' + (rows.length - (S.show || 60)) + ')</button>' : '');
    var hadFocus = document.activeElement && document.activeElement.id === 'crmQ'; var pos = hadFocus ? document.activeElement.selectionStart : 0;
    lp.innerHTML = head + bulk + '<div class="crm-list">' + list + '</div>';
    if (hadFocus) { var q = $('#crmQ'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (e) { } } }
  }
  function tagCls(t) { return /vip/i.test(t) ? 'v' : /risk|fraud|watch/i.test(t) ? 'r' : /check|slow/i.test(t) ? 'w' : ''; }
  function rowHtml(r) {
    var h = hue(r.email), a = attn(r);
    return '<div class="crm-r' + (S.sel === r.email ? ' on' : '') + '" data-sel="' + esc(r.email) + '"><input type="checkbox" class="crm-ck" data-ck="' + esc(r.email) + '"' + (S.checked[r.email] ? ' checked' : '') + ' aria-label="Select">' +
      '<div class="crm-av" style="background:linear-gradient(135deg,hsl(' + h + ',60%,45%),hsl(' + ((h + 40) % 360) + ',60%,35%))">' + esc(initials(r.name, r.email)) + (online(r) ? '<u></u>' : '') + '</div>' +
      '<div class="crm-rm"><div class="crm-rn"><span>' + esc(r.name || r.email) + '</span></div><div class="crm-re">' + esc(r.email) + '</div>' +
      ((r.tags.length || a) ? '<div class="crm-rt">' + (r.unread ? '<span class="crm-tg w">' + r.unread + ' unread</span>' : '') + (r.pendW ? '<span class="crm-tg w">withdrawal</span>' : '') + (r.pendD ? '<span class="crm-tg w">deposit</span>' : '') + (r.kyc ? '<span class="crm-tg w">KYC</span>' : '') + r.tags.slice(0, 3).map(function (t) { return '<span class="crm-tg ' + tagCls(t) + '">' + esc(t) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="crm-rr"><b>' + esc(money(r.balance, r.currency)) + '</b>' + (online(r) ? 'online' : esc(ago(r.lastSeenAt))) + '</div></div>';
  }
  function drawDetailHead() { var d = $('#crmDP'); if (!d || !S.sel) return; var r = byEmail(S.sel); if (!r) return; var hd = $('#crmDH'); if (hd) hd.outerHTML = headHtml(r); }
  function headHtml(r) {
    var h = hue(r.email);
    return '<div class="crm-dh" id="crmDH"><button type="button" class="crm-b crm-back" data-a="back">' + ic('back') + ' Clients</button><div class="crm-av" style="background:linear-gradient(135deg,hsl(' + h + ',60%,45%),hsl(' + ((h + 40) % 360) + ',60%,35%))">' + esc(initials(r.name, r.email)) + (online(r) ? '<u></u>' : '') + '</div>' +
      '<div style="min-width:0;flex:1"><h3>' + esc(r.name || r.email) + '</h3><div class="s">' + esc(r.email) + '</div><div class="crm-rt" style="margin-top:6px">' + (r.verified ? '<span class="crm-tg v">Verified</span>' : '<span class="crm-tg w">Unverified</span>') + (r.accountType ? '<span class="crm-tg">' + esc(String(r.accountType)) + '</span>' : '') + (online(r) ? '<span class="crm-tg v">Online</span>' : '') + (r.disabled ? '<span class="crm-tg r">Disabled</span>' : '') + r.tags.map(function (t) { return '<span class="crm-tg ' + tagCls(t) + '">' + esc(t) + '</span>'; }).join('') + '</div></div></div>';
  }
  function drawDetail() {
    var d = $('#crmDP'); if (!d) return;
    if (!S.sel) { d.innerHTML = '<div class="crm-emp"><b>Select a client</b>See the full picture: balance, what is waiting, timeline, notes and quick actions.</div>'; return; }
    var r = byEmail(S.sel); if (!r) { d.innerHTML = '<div class="crm-emp"><b>Client not found</b>It may have been deactivated.</div>'; return; }
    var e = esc(r.email), canShare = !!(window.NordicShare && window.NordicShare.request);
    var acts = '<div class="crm-act"><button type="button" class="crm-b p" data-a="chat">' + ic('chat') + ' Open chat' + (r.unread ? ' (' + r.unread + ')' : '') + '</button>' +
      (canShare ? '<button type="button" class="crm-b" data-a="share">' + ic('screen') + ' Share screen</button>' : '') +
      '<button type="button" class="crm-b" data-act="add" data-e="' + e + '">' + ic('wallet') + ' Add balance</button>' +
      '<button type="button" class="crm-b" data-act="view" data-e="' + e + '">' + ic('eye') + ' View as client</button>' +
      '<button type="button" class="crm-b" data-open="' + e + '">' + ic('user') + ' Full profile</button>' +
      '<button type="button" class="crm-b" data-a="copy">' + ic('copy') + ' Copy e-mail</button></div>';
    var tabs = '<div class="crm-tabs">' + ['overview:Overview', 'timeline:Timeline', 'notes:Notes & tags'].map(function (t) { var p = t.split(':'); return '<button type="button" class="crm-t' + (S.tab === p[0] ? ' on' : '') + '" data-tab="' + p[0] + '">' + p[1] + (p[0] === 'notes' && r.notes ? ' (' + r.notes + ')' : '') + '</button>'; }).join('') + '</div>';
    d.innerHTML = headHtml(r) + acts + tabs + '<div class="crm-db" id="crmDB">' + bodyHtml(r) + '</div>';
  }
  function bodyHtml(r) {
    if (S.tab === 'overview') {
      var wt = [];
      if (r.unread) wt.push(['chat', r.unread + ' unread message' + (r.unread > 1 ? 's' : ''), 'The client is waiting for an answer', 'chat']);
      if (r.pendW) wt.push(['wd', r.pendW + ' withdrawal' + (r.pendW > 1 ? 's' : '') + ' to review', 'Approve or reject the payout', 'withdrawals']);
      if (r.pendD) wt.push(['dp', r.pendD + ' deposit' + (r.pendD > 1 ? 's' : '') + ' to check', 'Verify and credit the funds', 'deposits']);
      if (r.kyc) wt.push(['kyc', 'Identity check pending', 'Review the documents', 'verifications']);
      return '<div class="crm-g"><div class="crm-s"><span>Balance</span><b>' + esc(money(r.balance, r.currency)) + '</b></div><div class="crm-s"><span>Last seen</span><b>' + (online(r) ? 'Online now' : esc(ago(r.lastSeenAt))) + '</b></div><div class="crm-s"><span>Client since</span><b>' + (r.createdAt ? esc(new Date(r.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })) : '—') + '</b></div><div class="crm-s"><span>Country</span><b>' + esc(r.country || 'Unknown') + '</b></div><div class="crm-s"><span>Transactions</span><b>' + (r.txCount || 0) + '</b></div><div class="crm-s"><span>Notes</span><b>' + (r.notes || 0) + '</b></div></div>' +
        '<div class="crm-h4">Waiting for you</div>' + (wt.length ? '<div class="crm-wt">' + wt.map(function (w) { return '<div class="crm-w" data-w="' + w[3] + '"><div>' + esc(w[1]) + '<small>' + esc(w[2]) + '</small></div><span class="go">Open →</span></div>'; }).join('') + '</div>' : '<div class="crm-ok">Nothing is waiting — this client is all clear.</div>');
    }
    if (S.tab === 'timeline') return timelineHtml();
    return notesHtml();
  }
  function timelineHtml() {
    var fl = '<div class="crm-fl">' + [['all', 'All'], ['client', 'Client'], ['staff', 'Staff actions'], ['share', 'Screen shares']].map(function (f) { return '<button type="button" class="crm-c' + (S.tlF === f[0] ? ' on' : '') + '" data-tlf="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>';
    if (!S.tl) return fl + '<div class="crm-sk" style="margin:8px 0"></div><div class="crm-sk" style="margin:8px 0"></div>';
    var ev = [], t = S.tl, labels = (t.staff && t.staff.labels) || {};
    var staffTs = [];
    ((t.staff && t.staff.items) || []).forEach(function (i) { if (/^(getUserState|login|logout)$/.test(i.action)) return; staffTs.push(i.ts); ev.push({ ts: i.ts, k: 'staff', c: i.ok ? 's' : 'bad', t: i.summary || labels[i.action] || i.action, by: i.actor }); });
    ((t.card && t.card.activity) || []).forEach(function (e) {
      if (e.by && staffTs.some(function (x) { return Math.abs(x - e.ts) < 3000; })) return; /* already shown as a staff action */
      ev.push({ ts: e.ts, k: e.by ? 'staff' : 'client', c: e.k === 'ok' ? 'ok' : e.k === 'bad' ? 'bad' : (e.by ? 's' : 'c'), t: e.t, by: e.by });
    });
    var groups = {}; (t.shares || []).forEach(function (e) { var k = e.sid || ('x' + e.ts); (groups[k] = groups[k] || []).push(e); });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k].sort(function (a, b) { return a.ts - b.ts; }), has = function (x) { return g.some(function (e) { return e.event === x; }); }, end = g.filter(function (e) { return e.event === 'ended'; })[0], req = g.filter(function (e) { return e.event === 'requested'; })[0] || g[0];
      var o = has('accepted') ? 'Screen shared' + (end && end.durationMs ? ' for ' + Math.max(1, Math.round(end.durationMs / 1000)) + ' s' : '') : has('declined') ? 'Screen share declined by client' : has('unsupported') ? 'Screen share not supported on the client device' : has('cancelled') ? 'Screen share request cancelled' : 'Screen share requested';
      var sh = g.filter(function (e) { return e.event === 'screenshot'; }).length, hn = g.filter(function (e) { return e.event === 'hint'; }).length;
      ev.push({ ts: req.ts, k: 'share', c: 'v', t: o + (sh ? ' · ' + sh + ' screenshot' + (sh > 1 ? 's' : '') : '') + (hn ? ' · ' + hn + ' hint' + (hn > 1 ? 's' : '') : '') + (req.reason ? ' · “' + req.reason + '”' : ''), by: req.agentName || req.agent });
    });
    ev = ev.filter(function (e) { return e.ts && (S.tlF === 'all' || e.k === S.tlF); }).sort(function (a, b) { return b.ts - a.ts; });
    var ico = { client: 'user', staff: 'eye', share: 'screen' };
    return fl + (ev.length ? ev.slice(0, 80).map(function (e) { return '<div class="crm-ev"><div class="crm-ei ' + e.c + '">' + ic(ico[e.k] || 'user') + '</div><div class="crm-et">' + esc(e.t) + '<small>' + (e.by ? esc(e.by) + ' · ' : '') + esc(when(e.ts)) + '</small></div></div>'; }).join('') : '<div class="crm-emp"><b>Nothing here yet</b>Events will appear as the client and your team act.</div>');
  }
  function notesHtml() {
    var c = S.det; if (!c) return '<div class="crm-sk" style="margin:8px 0"></div>'; if (c.fail) return '<div class="crm-emp">' + esc(c.fail) + '</div>';
    var tags = c.tags || [], notes = c.notes || [];
    return '<div class="crm-h4" style="margin-top:0">Tags</div><div class="crm-tgl">' + tags.map(function (t, i) { return '<span class="crm-tg ' + tagCls(t) + '">' + esc(t) + '<button type="button" data-a="deltag" data-i="' + i + '" aria-label="Remove">×</button></span>'; }).join('') + '</div>' +
      '<div class="crm-ch" style="margin-bottom:6px">' + PRESET_TAGS.filter(function (p) { return tags.indexOf(p) < 0; }).map(function (p) { return '<button type="button" class="crm-c" data-a="addtag" data-t="' + esc(p) + '">+ ' + esc(p) + '</button>'; }).join('') + '</div>' +
      '<div class="crm-na"><label class="crm-in" style="flex:1">' + ic('tag') + '<input id="crmTagIn" maxlength="24" placeholder="Custom tag, press Enter"></label></div>' +
      '<div class="crm-h4">Internal notes <span style="text-transform:none;letter-spacing:0;font-weight:500">· the client never sees these</span></div>' +
      (notes.length ? notes.map(function (n) { return '<div class="crm-nt">' + esc(n.text) + '<small>' + esc(n.byName || n.by) + ' · ' + esc(when(n.ts)) + '</small><button type="button" data-a="delnote" data-id="' + esc(n.id) + '" title="Delete">×</button></div>'; }).join('') : '<div class="crm-ok" style="background:none;border-style:dashed;color:var(--mu);font-weight:500">No notes yet.</div>') +
      '<div class="crm-na"><textarea id="crmNote" maxlength="600" placeholder="Write a note for your team…"></textarea><button type="button" class="crm-b p" data-a="addnote" style="align-self:flex-start">Save</button></div>';
  }

  /* ---------- events ---------- */
  function select(email) {
    S.sel = email; S.tab = 'overview'; S.tlF = 'all'; S.mobileDetail = true; S.det = null; S.tl = null;
    drawList(true); var wrap = $('.crm-wrap'); if (wrap) wrap.classList.add('det'); drawDetail(); loadDetail(email);
  }
  function csv(rows) {
    var h = ['Name', 'E-mail', 'Country', 'Balance', 'Currency', 'Verified', 'Tags', 'Last seen', 'Client since'];
    var cell = function (v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = [h].concat(rows.map(function (r) { return [r.name, r.email, r.country, r.balance, r.currency, r.verified ? 'yes' : 'no', r.tags.join(' | '), r.lastSeenAt ? new Date(r.lastSeenAt).toISOString() : '', r.createdAt ? new Date(r.createdAt).toISOString() : '']; }));
    var b = new Blob(['﻿' + lines.map(function (l) { return l.map(cell).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'clients-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function setTags(email, tags) { return post('setClientTags', { email: email, tags: tags }).then(function (r) { if (!r.ok) { toast(r.error || 'Failed', true); return null; } var row = byEmail(email); if (row) row.tags = r.tags; if (S.det && S.sel === email) S.det.tags = r.tags; return r; }); }
  function onClick(e) {
    var t = e.target; if (!t.closest) return;
    var ck = t.closest('[data-ck]'); if (ck) { e.stopPropagation(); var em = ck.getAttribute('data-ck'); if (ck.checked) S.checked[em] = 1; else delete S.checked[em]; drawList(true); return; }
    var kf = t.closest('[data-kf]'); if (kf) { S.f = kf.getAttribute('data-kf'); S.tag = ''; S.show = 0; drawList(); return; }
    var f = t.closest('[data-f]'); if (f) { S.f = f.getAttribute('data-f'); S.tag = ''; S.show = 0; drawList(); return; }
    var tg = t.closest('[data-tag]'); if (tg) { var v = tg.getAttribute('data-tag'); S.tag = S.tag === v ? '' : v; S.show = 0; drawList(); return; }
    var tab = t.closest('[data-tab]'); if (tab && tab.classList.contains('crm-t')) { S.tab = tab.getAttribute('data-tab'); var d = $('#crmDB'); var r0 = byEmail(S.sel); document.querySelectorAll('.crm-t').forEach(function (x) { x.classList.toggle('on', x === tab); }); if (d && r0) { d.innerHTML = bodyHtml(r0); d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; } return; }
    var tlf = t.closest('[data-tlf]'); if (tlf) { S.tlF = tlf.getAttribute('data-tlf'); var d2 = $('#crmDB'); if (d2) d2.innerHTML = timelineHtml(); return; }
    var w = t.closest('[data-w]'); if (w) { var k = w.getAttribute('data-w'); if (k === 'chat') { if (typeof window.openAdminChat === 'function') window.openAdminChat(S.sel); } else if (typeof window.showAdminTab === 'function') window.showAdminTab(k); return; }
    var row = t.closest('[data-sel]'); if (row && !t.closest('button')) { select(row.getAttribute('data-sel')); return; }
    var a = t.closest('[data-a]'); if (!a) return; var act = a.getAttribute('data-a'), em2 = S.sel;
    if (act === 'refresh') { load(); return; }
    if (act === 'more') { S.show = (S.show || 60) + 60; drawList(true); return; }
    if (act === 'back') { S.mobileDetail = false; var wr = $('.crm-wrap'); if (wr) wr.classList.remove('det'); return; }
    if (act === 'bulkclear') { S.checked = {}; drawList(true); return; }
    if (act === 'bulkcsv') { csv(S.rows.filter(function (r) { return S.checked[r.email]; })); return; }
    if (act === 'bulktag') {
      var name = (window.prompt('Tag to add to the selected clients (max 24 characters):', 'VIP') || '').trim().slice(0, 24); if (!name) return;
      var list = Object.keys(S.checked), ok = 0;
      Promise.all(list.map(function (em) { var r = byEmail(em); var tags = (r ? r.tags.slice() : []); if (tags.indexOf(name) < 0) tags.push(name); return setTags(em, tags).then(function (x) { if (x) ok++; }); })).then(function () { toast(ok + ' client' + (ok === 1 ? '' : 's') + ' tagged'); S.checked = {}; drawList(true); drawDetail(); });
      return;
    }
    if (!em2) return;
    if (act === 'chat') { if (typeof window.openAdminChat === 'function') window.openAdminChat(em2); return; }
    if (act === 'share') { if (window.NordicShare && window.NordicShare.request) window.NordicShare.request(em2); return; }
    if (act === 'copy') { try { navigator.clipboard.writeText(em2); toast('Copied'); } catch (x) { } return; }
    if (act === 'addtag') { var c = S.det; if (!c) return; var tags2 = (c.tags || []).slice(); var tt = a.getAttribute('data-t'); if (tags2.indexOf(tt) < 0) tags2.push(tt); setTags(em2, tags2).then(function () { rerenderNotes(); drawList(true); drawDetailHead(); }); return; }
    if (act === 'deltag') { var c2 = S.det; if (!c2) return; var tags3 = (c2.tags || []).slice(); tags3.splice(+a.getAttribute('data-i'), 1); setTags(em2, tags3).then(function () { rerenderNotes(); drawList(true); drawDetailHead(); }); return; }
    if (act === 'addnote') { var tx = $('#crmNote'), val = tx ? tx.value.trim() : ''; if (!val) { if (tx) tx.focus(); return; } a.disabled = true;
      post('addClientNote', { email: em2, text: val }).then(function (r) { a.disabled = false; if (!r.ok) { toast(r.error || 'Failed', true); return; } S.det.notes = r.notes; var row = byEmail(em2); if (row) row.notes = r.notes.length; rerenderNotes(); toast('Note saved'); }); return; }
    if (act === 'delnote') { post('deleteClientNote', { email: em2, id: a.getAttribute('data-id') }).then(function (r) { if (!r.ok) { toast(r.error || 'Failed', true); return; } S.det.notes = r.notes || []; var row = byEmail(em2); if (row) row.notes = S.det.notes.length; rerenderNotes(); }); return; }
  }
  function rerenderNotes() { if (S.tab !== 'notes') return; var d = $('#crmDB'); if (d) { d.innerHTML = notesHtml(); } }
  function onInput(e) {
    if (e.target.id === 'crmQ') { S.q = e.target.value; S.show = 0; clearTimeout(S._qt); S._qt = setTimeout(function () { drawList(true); }, 120); }
  }
  function onChange(e) { if (e.target.id === 'crmSort') { S.sort = e.target.value; drawList(); } }
  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'crmTagIn' && e.key === 'Enter') { e.preventDefault(); var v = e.target.value.trim(); if (!v || !S.det) return; var tags = (S.det.tags || []).slice(); if (tags.indexOf(v) < 0) tags.push(v); setTags(S.sel, tags).then(function () { rerenderNotes(); drawList(true); drawDetailHead(); }); }
  });

  /* open a client from anywhere: window.NCCrm.open(email) */
  window.NCCrm = { open: function (email) { if (typeof window.showAdminTab === 'function') window.showAdminTab('crm'); var go = function () { if (byEmail(email)) select(email); }; if (S.loaded) go(); else load().then(go); }, reload: function () { load(); } };

  setInterval(tick, 500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
})();
