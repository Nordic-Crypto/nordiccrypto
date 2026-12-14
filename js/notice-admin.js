/* NordicCrypto — notice-admin.js v1
   Admin side of the red notice pop-up. In every client drawer: "Notice pop-up" → write a new text each time, pick the colour,
   send now or on a date, see whether the client has opened / read it, withdraw it. Needs worker actions noticeSend / noticeList /
   noticeCancel and js/notice-pop.js (for the live preview). Load after admin-notes.js. */
(function () {
  'use strict';
  if (window.__ncaNotice) return; window.__ncaNotice = 1;
  var BASE = window.WORKER_LOGIN_URL || window.WORKER_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  var onSent = null, dueDays = 0, cur = '', curName = '', list = null, busy = false, timer = 0, tone = 'red', when = 'now';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function token() { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : localStorage.getItem('session_token'); }
  function post(action, body) {
    return fetch(BASE + '?action=' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: token() }, body || {})) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Connection error' }; });
  }
  function toast(m, w) { try { if (typeof window.toast === 'function') window.toast(m, w); } catch (e) { } }
  function fmt(ts) { try { return new Date(ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

  /* ready-made starting points: pick one, then change the text however this client needs */
  var TPL = [
    { n: 'AML review – 3 questions (Swedish)', t: 'Granskning av konto – åtgärd krävs', c: 'red',
      b: 'Hej {name},\nvi har noterat transaktioner på sistone som avviker från ditt vanliga mönster. För att säkerställa att du fortsatt har full tillgång till ditt konto behöver vi be dig om följande:\n\n1️⃣ Syftet med de 3 transaktioner som gjorts under de senaste 2 dagarna, samt vilken relation du har till mottagarna\n2️⃣ Underlag (t.ex. kvitton, fakturor eller avtal)\n3️⃣ Varifrån pengarna kommer (om relevant)\n\n⏳ Vänligen svara inom 5 dagar via chatten.\n\nOm vi inte får in tillräcklig information kan vi komma att tillfälligt begränsa ditt konto. Detta är en rutinmässig kontroll enligt regelverket mot penningtvätt (AML) – det är alltså inte en anklagelse.' },
    { n: 'AML review – 3 questions (English)', t: 'Account review – action required', c: 'red',
      b: 'Hi {name},\nwe have noticed recent transactions that differ from your usual pattern. To make sure you keep full access to your account, we need to ask you for the following:\n\n1️⃣ The purpose of the 3 transactions made in the last 2 days, and your relationship to the recipients\n2️⃣ Supporting documents (for example receipts, invoices or contracts)\n3️⃣ Where the money comes from (if relevant)\n\n⏳ Please reply within 5 days via the chat.\n\nIf we do not receive enough information, we may temporarily restrict your account. This is a routine check under anti-money-laundering (AML) rules. It is not an accusation.' },
    { n: 'Source of funds request (English)', t: 'Source of funds – please confirm', c: 'red',
      b: 'Hi {name},\nas part of our regular compliance checks we need to confirm where the funds on your account come from.\n\n1️⃣ A short description of the source of the funds\n2️⃣ A document that supports it (payslip, sale contract, bank statement or similar)\n\n⏳ Please send this in the chat within 3 days.\n\nThank you for helping us keep your account safe.' },
    { n: 'Document request (English)', t: 'We need a document from you', c: 'amber',
      b: 'Hi {name},\nto finish processing your request we need one more document from you.\n\n1️⃣ A clear photo or scan of the document\n2️⃣ All four corners visible, nothing cut off\n\nPlease upload it in the support chat. It usually takes us less than a day to review.' },
    { n: 'Temporary restriction warning (English)', t: 'Your account may be limited', c: 'red',
      b: 'Hi {name},\nwe are still waiting for the information we asked you for earlier.\n\n⚠️ If we do not hear from you within 48 hours, your account will be limited until the review is finished. Your funds stay safe and nothing is lost.\n\nPlease reply in the chat as soon as you can.' },
    { n: 'Good news / information (English)', t: 'An update about your account', c: 'blue',
      b: 'Hi {name},\nyour account review is complete. Everything is in order and no further action is needed from you.\n\nThank you for your patience.' }
  ];
  function userTpl() { try { var a = JSON.parse(localStorage.getItem('ncNoticeTpl') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveUserTpl(a) { try { localStorage.setItem('ncNoticeTpl', JSON.stringify(a.slice(0, 30))); } catch (e) { } }

  function css() {
    if ($('ncaCss')) return; var s = document.createElement('style'); s.id = 'ncaCss';
    s.textContent =
      '#ncaBox .nrow{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;padding:11px 12px;border-radius:12px;background:rgba(127,127,127,.08);border-left:3px solid #8793a8;margin-bottom:8px}' +
      '#ncaBox .nrow.red{border-left-color:#ff4d5e}#ncaBox .nrow.amber{border-left-color:#ffb020}#ncaBox .nrow.blue{border-left-color:#4da3ff}' +
      '#ncaBox .nrow b{display:block;font-size:13.5px;word-break:break-word}#ncaBox .nrow small{display:block;color:var(--ap-mute,#8793a8);font-size:12px;margin-top:3px}' +
      '#ncaBox .chip{display:inline-block;font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:99px;margin-top:5px;background:rgba(127,127,127,.18)}' +
      '#ncaBox .chip.wait{background:rgba(255,176,32,.18);color:#e29a00}#ncaBox .chip.seen{background:rgba(77,163,255,.18);color:#3b8fe8}#ncaBox .chip.ok{background:rgba(16,185,129,.18);color:#0f9d6e}#ncaBox .chip.done{background:rgba(16,185,129,.28);color:#0f9d6e}#ncaBox .chip.over{background:rgba(255,77,94,.2);color:#ff4d5e;margin-left:6px}#ncaBox .chip.due{background:rgba(255,176,32,.16);color:#e29a00;margin-left:6px}#ncaBox .chip.seen{margin-left:6px}#ncaBox .ra{flex-wrap:wrap;justify-content:flex-end}#ncaBox .ra button.ok{background:linear-gradient(135deg,#0f8a5f,#22c55e);border-color:transparent;color:#fff}#ncaBox .nrow{flex-wrap:wrap}#ncaBox .nrow.done{border-left-color:#22c55e;opacity:.92}' +
      '#ncaBox .chip.sch{background:rgba(139,92,246,.2);color:#8b5cf6}' +
      '#ncaBox .ra{display:flex;gap:6px;flex-shrink:0}#ncaBox .ra button{font:600 12px/1 inherit;padding:7px 10px;border-radius:9px;border:1px solid var(--ap-line2,#2a3446);background:var(--ap-s2,#151a25);color:var(--ap-ink,#e8edf5);cursor:pointer}' +
      '#ncaBox .ra button:hover{border-color:#ff4d5e}#ncaBox .ld{color:var(--ap-mute,#8793a8);font-size:13px;padding:6px 0}' +
      '#ncaBox .newb{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;border-radius:12px;border:0;cursor:pointer;font:700 14px/1 inherit;color:#fff;background:linear-gradient(135deg,#b3122a,#ff4d5e);box-shadow:0 8px 22px rgba(255,77,94,.28);margin-bottom:12px}' +
      '#ncaBox .newb:hover{filter:brightness(1.08)}' +
      '#ncaMask{position:fixed;inset:0;z-index:100070;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,6,12,.72);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}' +
      '#ncaMask{--ap-bg:#0a0d14;--ap-s1:#10141d;--ap-s2:#151a25;--ap-line:#1f2633;--ap-line2:#2a3446;--ap-ink:#e8edf5;--ap-mute:#8793a8}#ncaMask.lt{--ap-bg:#f3f5f9;--ap-s1:#ffffff;--ap-s2:#f6f8fb;--ap-line:#e2e7ef;--ap-line2:#cfd7e4;--ap-ink:#0f172a;--ap-mute:#64748b}' +
      '#ncaMask .md{width:100%;max-width:1060px;max-height:calc(100dvh - 32px);display:flex;flex-direction:column;border-radius:18px;background:var(--ap-s1,#10141d);color:var(--ap-ink,#e8edf5);border:1px solid var(--ap-line2,#2a3446);box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden}' +
      '#ncaMask .mh{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 20px;border-bottom:1px solid var(--ap-line,#1f2633)}' +
      '#ncaMask .mh h3{margin:0;font-size:16px}#ncaMask .mh p{margin:2px 0 0;font-size:12.5px;color:var(--ap-mute,#8793a8)}' +
      '#ncaMask .mx{width:36px;height:36px;border-radius:10px;border:1px solid var(--ap-line2,#2a3446);background:transparent;color:inherit;font-size:20px;cursor:pointer;line-height:1}' +
      '#ncaMask .mb{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;padding:18px 20px;overflow:auto;flex:1}' +
      '#ncaMask label{display:block;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ap-mute,#8793a8);margin:0 0 6px}' +
      '#ncaMask .fld{margin-bottom:14px}' +
      '#ncaMask input[type=text],#ncaMask textarea,#ncaMask select,#ncaMask input[type=datetime-local]{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:11px;border:1px solid var(--ap-line2,#2a3446);background:var(--ap-bg,#0a0d14);color:var(--ap-ink,#e8edf5);font:15px/1.45 inherit;font-family:inherit}' +
      '#ncaMask textarea{min-height:230px;resize:vertical}#ncaMask input:focus,#ncaMask textarea:focus,#ncaMask select:focus{outline:2px solid #ff4d5e;outline-offset:0;border-color:transparent}' +
      '#ncaMask .hint{font-size:12px;color:var(--ap-mute,#8793a8);margin-top:5px;display:flex;justify-content:space-between;gap:10px}' +
      '#ncaMask .seg{display:flex;gap:8px;flex-wrap:wrap}#ncaMask .seg button{flex:1 1 90px;height:42px;border-radius:11px;border:1px solid var(--ap-line2,#2a3446);background:transparent;color:inherit;font:700 13.5px/1 inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}' +
      '#ncaMask .seg button i{width:12px;height:12px;border-radius:50%;display:inline-block}' +
      '#ncaMask .seg button.on{border-color:currentColor;box-shadow:0 0 0 2px rgba(255,77,94,.25)}#ncaMask .seg button.on.t-red{color:#ff4d5e}#ncaMask .seg button.on.t-amber{color:#ffb020}#ncaMask .seg button.on.t-blue{color:#4da3ff}#ncaMask .seg button.on.w{color:#ff4d5e}' +
      '#ncaMask .ck{display:flex;gap:10px;align-items:flex-start;margin:0 0 9px;font-size:13.5px;cursor:pointer;text-transform:none;letter-spacing:0;font-weight:500;color:inherit}#ncaMask .ck input{margin-top:3px;width:17px;height:17px;accent-color:#ff4d5e}' +
      '#ncaMask .ncapv{background:radial-gradient(circle at 50% 0,rgba(255,77,94,.12),transparent 70%),var(--ap-bg,#0a0d14);border:1px dashed var(--ap-line2,#2a3446);border-radius:16px;padding:14px;align-self:start;position:sticky;top:0}' +
      '#ncaMask .ncapv .ncn{position:static;display:block;padding:0;background:none}#ncaMask .ncapv .ncn .cn-nn{max-height:520px;animation:none;pointer-events:none;margin:0 auto}#ncaMask .ncapv .ncn .cn-ni:before{animation:none}#ncaMask .ncapv .ncn .cn-ni svg{animation:none}' +
      '#ncaMask .ncapvt{font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ap-mute,#8793a8);margin:0 0 10px;text-align:center}' +
      '#ncaMask .mf{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap;padding:14px 20px;border-top:1px solid var(--ap-line,#1f2633)}' +
      '#ncaMask .mf .g{display:flex;gap:10px;flex-wrap:wrap}' +
      '#ncaMask .bt{height:44px;padding:0 18px;border-radius:12px;border:1px solid var(--ap-line2,#2a3446);background:var(--ap-s2,#151a25);color:inherit;font:700 14px/1 inherit;cursor:pointer}' +
      '#ncaMask .bt.pr{border:0;color:#fff;background:linear-gradient(135deg,#b3122a,#ff4d5e);box-shadow:0 8px 22px rgba(255,77,94,.3)}#ncaMask .bt:disabled{opacity:.55;cursor:default}' +
      '#ncaMask .er{color:#ff7a88;font-size:13px;font-weight:600;min-height:18px;flex:1 1 100%}' +
      '.ncaM{--ap-bg:#0a0d14;--ap-s1:#10141d;--ap-s2:#151a25;--ap-line:#1f2633;--ap-line2:#2a3446;--ap-ink:#e8edf5;--ap-mute:#8793a8;position:fixed;inset:0;z-index:100080;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,6,12,.72);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}' +
      '.ncaM.lt{--ap-bg:#f3f5f9;--ap-s1:#ffffff;--ap-s2:#f6f8fb;--ap-line:#e2e7ef;--ap-line2:#cfd7e4;--ap-ink:#0f172a;--ap-mute:#64748b}' +
      '.ncaM .mdd{width:100%;max-width:520px;max-height:calc(100dvh - 32px);display:flex;flex-direction:column;border-radius:18px;background:var(--ap-s1);color:var(--ap-ink);border:1px solid var(--ap-line2);box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden}' +
      '.ncaM .mh{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:15px 20px;border-bottom:1px solid var(--ap-line)}.ncaM .mh h3{margin:0;font-size:16px}.ncaM .mh p{margin:3px 0 0;font-size:12.5px;color:var(--ap-mute);overflow-wrap:anywhere}' +
      '.ncaM .mx{width:36px;height:36px;border-radius:10px;border:1px solid var(--ap-line2);background:transparent;color:inherit;font-size:20px;cursor:pointer;line-height:1;flex:0 0 auto}' +
      '.ncaM .mbb{padding:16px 20px;overflow:auto}.ncaM label{display:block;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ap-mute);margin:0 0 6px}' +
      '.ncaM textarea{width:100%;box-sizing:border-box;min-height:130px;resize:vertical;padding:11px 12px;border-radius:11px;border:1px solid var(--ap-line2);background:var(--ap-bg);color:var(--ap-ink);font:15px/1.45 inherit;font-family:inherit}.ncaM textarea:focus{outline:2px solid #22c55e;border-color:transparent}' +
      '.ncaM .qk{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 12px}.ncaM .qk button{font:600 12.5px/1 inherit;padding:8px 11px;border-radius:99px;border:1px solid var(--ap-line2);background:transparent;color:inherit;cursor:pointer}.ncaM .qk button:hover{border-color:#22c55e}' +
      '.ncaM .ck{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;cursor:pointer;text-transform:none;letter-spacing:0;font-weight:500;color:inherit;margin:0 0 8px}.ncaM .ck input{margin-top:3px;width:17px;height:17px;accent-color:#22c55e}' +
      '.ncaM .hint{font-size:12px;color:var(--ap-mute);line-height:1.45}.ncaM .er{color:#ff7a88;font-size:13px;font-weight:600;min-height:18px;margin-top:8px}' +
      '.ncaM .mf{display:flex;gap:10px;justify-content:flex-end;padding:14px 20px;border-top:1px solid var(--ap-line)}' +
      '.ncaM .bt{height:44px;padding:0 18px;border-radius:12px;border:1px solid var(--ap-line2);background:var(--ap-s2);color:inherit;font:700 14px/1 inherit;cursor:pointer}.ncaM .bt:disabled{opacity:.55}' +
      '.ncaM .bt.gr{border:0;color:#fff;background:linear-gradient(135deg,#0f8a5f,#22c55e);box-shadow:0 8px 22px rgba(34,197,94,.3)}.ncaM .bt.pr{border:0;color:#fff;background:linear-gradient(135deg,#b3122a,#ff4d5e)}' +
      '.ncaM .bt.wide{display:block;width:100%;height:auto;padding:13px 16px;margin-bottom:10px;text-align:left}.ncaM .bt.wide small{display:block;font-weight:500;opacity:.8;margin-top:4px;font-size:12.5px;line-height:1.35}' +
      '@media (max-width:560px){.ncaM{padding:0;align-items:flex-end}.ncaM .mdd{max-width:none;border-radius:18px 18px 0 0}.ncaM .mf{padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px))}.ncaM .mf .bt{flex:1}}' +
      '@media (max-width:860px){#ncaMask{padding:0;align-items:flex-end}#ncaMask .md{max-height:96dvh;border-radius:18px 18px 0 0}#ncaMask .mb{grid-template-columns:1fr;padding:14px 16px}#ncaMask .ncapv{position:static}#ncaMask textarea{min-height:190px}#ncaMask .mf{padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px))}#ncaMask .mf .g{width:100%}#ncaMask .mf .g .bt{flex:1}}' +
      '#adminPanel[data-theme="light"] #ncaMask .md,html[data-theme="light"] #ncaMask .md{box-shadow:0 30px 80px rgba(15,23,42,.25)}';
    document.head.appendChild(s);
  }

  function status(n, now) {
    if (n.cancelledAt) return { c: '', t: 'Withdrawn · ' + fmt(n.cancelledAt) };
    if (n.resolvedAt) return { c: 'done', t: 'All done ✓ · ' + fmt(n.resolvedAt) + (n.resolvedBy ? ' by ' + n.resolvedBy.split('@')[0] : '') };
    if (n.ackAt) return { c: 'ok', t: (n.replyAt ? 'Read, answering in chat · ' : 'Read ✓ · ') + fmt(n.ackAt) };
    if (n.showAt > now) return { c: 'sch', t: 'Scheduled for ' + fmt(n.showAt) };
    if (n.seenAt) return { c: 'seen', t: 'Delivered, not read yet · seen ' + fmt(n.seenAt) };
    return { c: 'wait', t: 'Waiting for the client to open the app' };
  }
  var nowSrv = Date.now();
  function render() {
    var b = $('ncaBox'); if (!b) return;
    var head = '<h4>Notice pop-up</h4><button type="button" class="newb" data-na="new"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>Send a notice</button>';
    if (!list) { b.innerHTML = head + '<div class="ld">Loading…</div>'; return; }
    if (list.fail) { b.innerHTML = head + '<div class="ld">' + esc(list.fail) + '</div>'; return; }
    var shown = list.slice(0, 5);
    b.innerHTML = head + (shown.length ? shown.map(function (n) {
      var st = status(n, nowSrv), live = !n.cancelledAt && !n.ackAt && !n.resolvedAt, open = !n.cancelledAt && !n.resolvedAt && n.showAt <= nowSrv;
      var due = n.dueAt && !n.resolvedAt ? (n.dueAt < nowSrv ? '<span class="chip over">Overdue since ' + fmt(n.dueAt) + '</span>' : '<span class="chip due">Reply by ' + fmt(n.dueAt) + '</span>') : '';
      var rep2 = n.replyAt && !n.resolvedAt ? '<span class="chip seen">Replying in chat</span>' : '';
      return '<div class="nrow ' + (n.resolvedAt ? 'done' : esc(n.tone)) + '"><div style="min-width:0"><b>' + esc(n.title) + '</b><small>Sent ' + fmt(n.createdAt) + (n.by ? ' by ' + esc(n.by) : '') + '</small><span class="chip ' + st.c + '">' + esc(st.t) + '</span>' + rep2 + due + (n.resolvedAt && n.resNote ? '<small>Message to client: ' + esc(n.resNote.slice(0, 120)) + '</small>' : '') + '</div>' +
        '<div class="ra">' + (open ? '<button type="button" class="ok" data-na="done" data-id="' + esc(n.id) + '">✓ Mark done</button>' : '') + (n.resolvedAt ? '<button type="button" data-na="reopen" data-id="' + esc(n.id) + '">Reopen</button>' : '') + '<button type="button" data-na="again" data-id="' + esc(n.id) + '">Reuse</button>' + (live ? '<button type="button" data-na="cancel" data-id="' + esc(n.id) + '">Withdraw</button>' : '') + '</div></div>';
    }).join('') : '<div class="ld">Nothing sent to this client yet. The client sees a red pop-up with your text the next time they open the app (or right away if they are online).</div>');
  }
  function load() {
    var em = cur; if (!em) return;
    post('noticeList', { userEmail: em }).then(function (r) { if (cur !== em) return; if (r && r.ok) { list = r.notices || []; nowSrv = r.now || Date.now(); } else if (!list) list = { fail: (r && r.error) || 'Could not load' }; if (list && list.fail) { var f = list; list = null; list = []; list.fail = f.fail; } render(); });
  }
  function onBox(e) {
    var b = e.target.closest('[data-na]'); if (!b || busy) return; var a = b.getAttribute('data-na');
    if (a === 'new') return editor();
    var id = b.getAttribute('data-id'), n = (list || []).filter(function (x) { return x.id === id; })[0];
    if (a === 'again' && n) return editor(n);
    if (a === 'done' && n) return resolveModal(cur, n.id, curName, n.title, function (r) { list = r.notices || list; nowSrv = r.now || Date.now(); render(); });
    if (a === 'reopen' && n) return reopenModal(cur, n.id, n.title, function (r) { list = r.notices || list; nowSrv = r.now || Date.now(); render(); });
    if (a === 'cancel' && n) {
      busy = true; b.disabled = true;
      post('noticeCancel', { userEmail: cur, id: id }).then(function (r) { busy = false; if (!r.ok) { b.disabled = false; toast(r.error || 'Failed', true); return; } list = r.notices || []; nowSrv = r.now || Date.now(); render(); toast('Notice withdrawn'); });
    }
  }


  /* ---------- "mark as done" and "reopen" (also used by the Task queue) ---------- */
  var DONE_TXT = ['Thank you, {name}. Your review is complete and everything is in order. No further action is needed from you.', 'Thank you, {name}. We have received what we asked for. The review is closed.', 'Hi {name}, the matter is resolved. You have full access to your account again.'];
  function mini(inner, id) {
    css(); var old = $(id); if (old) old.remove();
    var m = document.createElement('div'); m.id = id; m.className = 'ncaM' + (document.querySelector('#adminPanel[data-theme="light"]') ? ' lt' : ''); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = inner; document.body.appendChild(m);
    var k = function (e) { if (e.key === 'Escape') { e.stopPropagation(); m.remove(); document.removeEventListener('keydown', k, true); } };
    document.addEventListener('keydown', k, true);
    m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
    m.__off = function () { document.removeEventListener('keydown', k, true); m.remove(); };
    return m;
  }
  function resolveModal(email, id, name, title, cb) {
    var nm = (name || '').split(/\s+/)[0] || 'there';
    var m = mini('<div class="mdd"><div class="mh"><div><h3>✓ Mark as done</h3><p>' + esc(title || '') + '</p></div><button type="button" class="mx" data-x="1" aria-label="Close">×</button></div><div class="mbb">' +
      '<label for="ncrN">Message to ' + esc(name || email) + ' (optional)</label><textarea id="ncrN" maxlength="600">' + esc(DONE_TXT[0].replace('{name}', nm)) + '</textarea>' +
      '<div class="qk">' + DONE_TXT.map(function (x, i) { return '<button type="button" data-q="' + i + '">' + ['Everything in order', 'Received, closed', 'Account fully open'][i] + '</button>'; }).join('') + '</div>' +
      '<label class="ck"><input type="checkbox" id="ncrS" checked><span>Show the client a green “All done” card (and a push message if they have it on)</span></label>' +
      '<div class="hint"><span>The red bar and the red notice disappear for the client straight away. The text stays in their archive marked “Resolved”.</span></div><div class="er" id="ncrE" role="alert"></div></div>' +
      '<div class="mf"><button type="button" class="bt" data-x="1">Cancel</button><button type="button" class="bt gr" id="ncrGo">✓ Mark as done</button></div></div>', 'ncrMask');
    m.addEventListener('click', function (e) {
      if (e.target.closest('[data-x]')) return m.__off();
      var q = e.target.closest('[data-q]'); if (q) { $('ncrN').value = DONE_TXT[+q.getAttribute('data-q')].replace('{name}', nm); return; }
      if (e.target.id !== 'ncrGo') return;
      var go = e.target; go.disabled = true;
      post('noticeResolve', { userEmail: email, id: id, note: $('ncrN').value, show: $('ncrS').checked }).then(function (r) {
        go.disabled = false;
        if (!r.ok) { $('ncrE').textContent = r.error || 'Could not save.'; return; }
        m.__off(); toast('Marked as done'); if (cb) cb(r);
      });
    });
    setTimeout(function () { var t = $('ncrN'); if (t) t.focus(); }, 50);
  }
  function reopenModal(email, id, title, cb) {
    var m = mini('<div class="mdd"><div class="mh"><div><h3>Reopen this notice</h3><p>' + esc(title || '') + '</p></div><button type="button" class="mx" data-x="1" aria-label="Close">×</button></div><div class="mbb">' +
      '<p style="margin:0 0 12px;font-size:14px;line-height:1.5">What should the client see?</p>' +
      '<button type="button" class="bt wide" data-r="quiet">Just reopen the case<small>The client sees nothing new. It goes back to your Task queue.</small></button>' +
      '<button type="button" class="bt wide pr" data-r="again">Ask the client again<small>The red notice pops up for them again, with a push message.</small></button><div class="er" id="ncrE" role="alert"></div></div></div>', 'ncrMask');
    m.addEventListener('click', function (e) {
      if (e.target.closest('[data-x]')) return m.__off();
      var r = e.target.closest('[data-r]'); if (!r) return; r.disabled = true;
      post('noticeReopen', { userEmail: email, id: id, again: r.getAttribute('data-r') === 'again' }).then(function (x) {
        r.disabled = false; if (!x.ok) { $('ncrE').textContent = x.error || 'Could not reopen.'; return; }
        m.__off(); toast('Notice reopened'); if (cb) cb(x);
      });
    });
  }
  window.ncaResolve = resolveModal; window.ncaReopen = reopenModal;

  /* ---------- editor ---------- */
  function localInput(ts) { var d = new Date(ts - new Date(ts).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); }
  function previewObj() {
    var t = ($('ncaT') || {}).value || '', b = ($('ncaB') || {}).value || '';
    var nm = (curName || '').split(/\s+/)[0] || 'Anna';
    return { title: (t.trim() || 'Title of the notice').replace(/\{name\}/gi, nm), body: (b.trim() || 'Your message appears here.').replace(/\{name\}/gi, nm), tone: tone, force: $('ncaF') && $('ncaF').checked, chat: !$('ncaC') || $('ncaC').checked, at: Date.now(), dueAt: dueDays ? Date.now() + dueDays * 864e5 : 0 };
  }
  function paintPreview() {
    var p = $('ncaPv'); if (!p) return;
    if (!window.ncNoticeUI) { p.innerHTML = '<div class="ld">Preview needs notice-pop.js</div>'; return; }
    window.ncNoticeUI.css();
    p.innerHTML = '<div class="ncn">' + window.ncNoticeUI.build(previewObj()) + '</div>';
    var c = $('ncaN'); if (c) c.textContent = ((($('ncaB') || {}).value || '').length) + ' / 4000';
  }
  function close() { var m = $('ncaMask'); if (m) m.remove(); document.removeEventListener('keydown', onKey, true); }
  function onKey(e) { if (e.key === 'Escape' && $('ncaMask')) { e.stopPropagation(); close(); } }
  function tplOptions() {
    var u = userTpl();
    return '<option value="">— Start from a template —</option>' +
      TPL.map(function (x, i) { return '<option value="b' + i + '">' + esc(x.n) + '</option>'; }).join('') +
      (u.length ? '<optgroup label="My templates">' + u.map(function (x, i) { return '<option value="u' + i + '">' + esc(x.n) + '</option>'; }).join('') + '</optgroup>' : '');
  }
  function applyTpl(v) {
    var x = v.charAt(0) === 'b' ? TPL[+v.slice(1)] : userTpl()[+v.slice(1)]; if (!x) return;
    $('ncaT').value = x.t; $('ncaB').value = x.b; setTone(x.c || 'red'); paintPreview();
  }
  function setTone(t) { tone = t; document.querySelectorAll('#ncaMask [data-tone]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tone') === t); }); paintPreview(); }
  function setWhen(w) {
    when = w; document.querySelectorAll('#ncaMask [data-when]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-when') === w); });
    var r = $('ncaD'); if (r) r.parentNode.style.display = w === 'later' ? '' : 'none';
    var s = $('ncaS'); if (s) s.textContent = w === 'later' ? 'Schedule notice' : 'Send now';
  }
  function editor(seed) {
    css(); close();
    tone = (seed && seed.tone) || 'red'; when = 'now'; dueDays = 0;
    var host = document.body, ap = $('adminPanel'), light = !!(ap && ap.getAttribute('data-theme') === 'light') || document.documentElement.getAttribute('data-theme') === 'light';
    var m = document.createElement('div'); m.id = 'ncaMask'; if (light) m.className = 'lt'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="md"><div class="mh"><div><h3>Send a notice to ' + esc(curName || cur) + '</h3><p>' + esc(cur) + ' · the client sees a red pop-up and must open and read it</p></div><button type="button" class="mx" data-m="x" aria-label="Close">×</button></div>' +
      '<div class="mb"><div>' +
      '<div class="fld"><select id="ncaTp" aria-label="Template">' + tplOptions() + '</select></div>' +
      '<div class="fld"><label for="ncaT">Title</label><input type="text" id="ncaT" maxlength="120" autocomplete="off" placeholder="e.g. Account review – action required"></div>' +
      '<div class="fld"><label for="ncaB">Message</label><textarea id="ncaB" maxlength="4000" placeholder="Write the message here. Use {name} for the client’s first name. Lines starting with 1️⃣ 2️⃣ 3️⃣ or 1. 2. 3. become numbered points, lines starting with ⏳ or ⚠️ become a highlighted deadline box."></textarea><div class="hint"><span>{name} = first name</span><span id="ncaN">0 / 4000</span></div></div>' +
      '<div class="fld"><label>Style</label><div class="seg"><button type="button" class="t-red" data-tone="red"><i style="background:#ff4d5e"></i>Red</button><button type="button" class="t-amber" data-tone="amber"><i style="background:#ffb020"></i>Amber</button><button type="button" class="t-blue" data-tone="blue"><i style="background:#4da3ff"></i>Blue</button></div></div>' +
      '<div class="fld"><label>When does the client get it?</label><div class="seg"><button type="button" class="w" data-when="now">Right now</button><button type="button" class="w" data-when="later">On a date and time</button></div><div style="margin-top:10px;display:none"><input type="datetime-local" id="ncaD" aria-label="Date and time"><div class="hint"><span>Your time zone. If the client is online it appears within a minute of that time.</span></div></div></div>' +
      '<div class="fld"><label>Reply deadline (optional)</label><div class="seg" id="ncaDu"><button type="button" class="w on" data-due="0">None</button><button type="button" class="w" data-due="2">2 days</button><button type="button" class="w" data-due="5">5 days</button><button type="button" class="w" data-due="7">7 days</button></div><div class="hint"><span id="ncaDt">The client sees “Reply by …” on the notice, and you see it in red here and in the Task queue once it is overdue.</span></div></div>' +
      '<label class="ck"><input type="checkbox" id="ncaF"><span>The client must deal with it now (no “Remind me later” button)</span></label>' +
      '<label class="ck"><input type="checkbox" id="ncaC" checked><span>Show a “Reply in chat” button</span></label>' +
      '</div><div><div class="ncapvt">What the client will see</div><div class="ncapv" id="ncaPv"></div></div></div>' +
      '<div class="mf"><div class="er" id="ncaE" role="alert"></div><button type="button" class="bt" data-m="tpl">Save as template</button><div class="g"><button type="button" class="bt" data-m="x">Cancel</button><button type="button" class="bt pr" data-m="send" id="ncaS">Send now</button></div></div></div>';
    host.appendChild(m);
    if (seed) { $('ncaT').value = seed.title || ''; $('ncaB').value = seed.body || ''; if ($('ncaF')) $('ncaF').checked = !!seed.force; if ($('ncaC')) $('ncaC').checked = seed.chat !== false; }
    $('ncaD').value = localInput(Date.now() + 3600000);
    setTone(tone); setWhen('now'); paintPreview();
    m.addEventListener('click', function (e) {
      if (e.target === m) return;
      var t = e.target.closest('[data-tone]'); if (t) return setTone(t.getAttribute('data-tone'));
      var w = e.target.closest('[data-when]'); if (w) return setWhen(w.getAttribute('data-when'));
      var du = e.target.closest('[data-due]'); if (du) { dueDays = +du.getAttribute('data-due'); document.querySelectorAll('#ncaDu [data-due]').forEach(function (x) { x.classList.toggle('on', x === du); }); var dt = $('ncaDt'); if (dt) dt.textContent = dueDays ? 'The client is asked to reply within ' + dueDays + ' days of getting it.' : 'No deadline.'; return; }
      var a = e.target.closest('[data-m]'); if (!a) return; var k = a.getAttribute('data-m');
      if (k === 'x') return close();
      if (k === 'tpl') return saveTpl();
      if (k === 'send') return send(a);
    });
    m.addEventListener('input', paintPreview);
    $('ncaTp').addEventListener('change', function () { applyTpl(this.value); this.value = ''; });
    document.addEventListener('keydown', onKey, true);
    setTimeout(function () { var i = $('ncaT'); if (i) i.focus(); }, 60);
  }
  function err(t) { var e = $('ncaE'); if (e) e.textContent = t || ''; }
  function saveTpl() {
    var t = $('ncaT').value.trim(), b = $('ncaB').value.trim(); if (t.length < 2 || b.length < 5) return err('Write a title and a message first.');
    var u = userTpl(); u.unshift({ n: t.slice(0, 60), t: t, b: b, c: tone }); saveUserTpl(u);
    $('ncaTp').innerHTML = tplOptions(); err(''); toast('Template saved in this browser');
  }
  function send(btn) {
    if (busy) return;
    var t = $('ncaT').value.trim(), b = $('ncaB').value.trim(), at = 0;
    if (t.length < 2) { err('Please write a title.'); return $('ncaT').focus(); }
    if (b.length < 5) { err('Please write the message.'); return $('ncaB').focus(); }
    if (when === 'later') {
      at = new Date($('ncaD').value).getTime();
      if (!at || at < Date.now() + 60000) return err('Pick a time at least one minute from now.');
    }
    busy = true; btn.disabled = true; err('');
    post('noticeSend', { userEmail: cur, title: t, body: b, tone: tone, showAt: at, dueAt: dueDays ? (at || Date.now()) + dueDays * 86400000 : 0, force: $('ncaF').checked, chat: $('ncaC').checked }).then(function (r) {
      busy = false; btn.disabled = false;
      if (!r.ok) return err(r.error || 'Could not send.');
      list = r.notices || []; nowSrv = r.now || Date.now(); render(); close();
      if (typeof onSent === 'function') { try { onSent(r); } catch (e) { } }
      toast(when === 'later' ? 'Notice scheduled' : 'Notice sent. The client sees it within a minute');
    });
  }

  /* used by the chat agent desk: open the same editor for one client (the worker only allows clients assigned to that agent) */
  window.ncaOpenFor = function (email, name, cb) { cur = String(email || '').toLowerCase(); curName = name || ''; list = null; onSent = cb || null; editor(); };

  function watch() {
    css();
    new MutationObserver(function () {
      var dr = document.querySelector('.ap-dr.on, .ap-dr'); if (!dr) { return; }
      var body = dr.querySelector('.ap-dr-b'); if (!body || body.querySelector('#ncaBox')) return;
      var el = dr.querySelector('[data-e]'), em = el ? el.getAttribute('data-e') : ''; if (!em) return;
      var h2 = dr.querySelector('.ap-dr-h h2'); curName = h2 ? h2.textContent.trim() : '';
      var sec = document.createElement('div'); sec.className = 'ap-sec'; sec.id = 'ncaBox'; sec.addEventListener('click', onBox);
      var notes = body.querySelector('#anBox');
      if (notes && notes.parentNode === body) body.insertBefore(sec, notes); else body.appendChild(sec);
      cur = String(em).toLowerCase(); list = null; render(); load();
      clearInterval(timer); timer = setInterval(function () { if (!$('ncaBox')) { clearInterval(timer); return; } if (!$('ncaMask')) load(); }, 20000);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();
