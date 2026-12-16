/* Agent desk · "Command" design: icon rail, inbox sections, client strip over the chat, exchange queue,
   client tabs (Balance / Payments / Activity / Notes), floating composer and a templates picker.
   It only restyles and rearranges what agent-desk.js already draws, so every old id and handler keeps working. */
(function () {
  'use strict';
  if (window.__agd3) return; window.__agd3 = 1;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var tab = 'bal', obs = null, busy = false, raf = 0, qSig = '';

  var TPL = [
    ['Greeting', 'Hello! How can I help you today?'],
    ['Greeting', 'Thank you for contacting Nordic Crypto support. How can I help you?'],
    ['Verification', 'Please send a clear photo of your ID document with all four corners visible.'],
    ['Verification', 'Please send a selfie where you hold your ID document next to your face.'],
    ['Verification', 'Your verification is being reviewed. It usually takes up to 24 hours.'],
    ['Verification', 'Your verification has been approved. Thank you!'],
    ['Payments', 'Your deposit has been received and credited to your account.'],
    ['Payments', 'Could you send a screenshot or the transaction hash of your payment?'],
    ['Payments', 'Your withdrawal is being processed. It can take up to 24 hours.'],
    ['Exchange', 'I am reviewing your exchange request now. One moment please.'],
    ['Exchange', 'Your exchange was recalculated at the current rate. Shall I proceed?'],
    ['Closing', 'Is there anything else I can help you with?'],
    ['Closing', 'Thank you for your patience. Have a great day!']
  ];
  function mine() { try { var a = JSON.parse(localStorage.getItem('agd_qr') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; } }

  function css() {
    var d = $('#agd'), c3 = $('#agdCss3'), c1 = $('#agdCss'); if (!d || !c1) return;
    if (!c3) { c3 = document.createElement('style'); c3.id = 'agdCss3'; c3.textContent = CSS; }
    if (!c3.parentNode || (c3.compareDocumentPosition(c1) & 4)) document.head.appendChild(c3);
  }
  var CSS =
    '#agd{--bg:#0b0d1a;--p1:#0e1124;--p2:#151937;--ln:#1f2447;--tx:#e8ebfa;--mu:#8089b6;--ac:#8b5cf6;--acx:#fff;--me:#6d4bd8;--them:#171b3a;--ok:#34d399;--wr:#ffc46b}' +
    'html[data-theme="light"] #agd{--bg:#f1f2fb;--p1:#fff;--p2:#f4f5fd;--ln:#e2e5f3;--tx:#161a33;--mu:#6a7194;--ac:#6d4bd8;--acx:#fff;--me:#6d4bd8;--them:#fff;--ok:#0f9f6e;--wr:#b86a00}' +
    /* body: rail + main */
    '#agd .agd3-body{flex:1;min-height:0;display:flex}#agd .agd3-body>.agd-main{flex:1;min-width:0}' +
    '#agd .agd-main{grid-template-columns:330px minmax(0,1fr) 340px}' +
    '.agd3-rail{flex:none;width:72px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 0;background:var(--p1);border-right:1px solid var(--ln)}' +
    '.agd3-rail .lg{width:42px;height:42px;border-radius:14px;background:linear-gradient(135deg,#8b5cf6,#3b82f6);display:grid;place-items:center;color:#fff;font-weight:900;margin-bottom:8px;box-shadow:0 6px 18px rgba(99,102,241,.4)}' +
    '.agd3-rail button{position:relative;width:46px;height:46px;border-radius:14px;border:0;background:transparent;color:var(--mu);font-size:19px;cursor:pointer;display:grid;place-items:center}.agd3-rail button:hover{background:var(--p2);color:var(--tx)}.agd3-rail button.on{background:var(--p2);color:var(--tx);box-shadow:inset 0 0 0 1px var(--ac)}' +
    '.agd3-rail .bg{position:absolute;top:4px;right:3px;min-width:17px;height:17px;padding:0 4px;border-radius:99px;background:#ff5d8f;color:#fff;font-size:10px;font-weight:800;display:grid;place-items:center;font-style:normal}.agd3-rail .bg[hidden]{display:none}.agd3-rail .sp{flex:1}' +
    '#agd .agd-top{height:50px}#agd.agd3 .agd-brand{display:none}' +
    /* inbox */
    '#agd .agd-h h2{font-size:18px}#agd .agd-tab{border:0;background:var(--p2);border-radius:99px;height:30px}#agd .agd-tab.on{background:var(--ac);color:var(--acx)}' +
    '#agd .agd-list{padding:0 0 12px}#agd .agd-it{position:relative;margin:0;border-radius:0;padding:11px 18px}#agd .agd-it:hover{background:var(--p2)}#agd .agd-it.on{background:linear-gradient(90deg,rgba(139,92,246,.2),transparent);box-shadow:none}#agd .agd-it.on:before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:3px;border-radius:3px;background:var(--ac)}' +
    '#agd .agd-av{border-radius:14px}#agd .agd-av.big{border-radius:20px}#agd .agd-bd{background:#ff5d8f;color:#fff}' +
    '.agd3-sec{padding:14px 18px 4px;font-size:10.5px;font-weight:800;letter-spacing:.12em;color:var(--mu)}.agd3-none{padding:30px 20px;text-align:center;color:var(--mu)}' +
    '#agd.agd3-exf .agd-it:not(:has(.agd-xb)){display:none}#agd.agd3-exf .agd3-sec{display:none}' +
    /* chat header strip */
    '#agd .agd-ch{padding:12px 24px;gap:12px}.agd3-kp{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-left:8px;min-width:0}.agd3-kp span{padding:5px 11px;border-radius:10px;background:var(--p2);font-size:12px;font-weight:700;color:var(--mu);white-space:nowrap}.agd3-kp .ok{color:var(--ok)}.agd3-kp .wr{color:var(--wr)}.agd3-kp .bal{color:var(--tx)}' +
    '#agd .agd-ch .e{display:none}#agd .agd-bell,#agd .agd-info{border:0;background:var(--p2)}' +
    /* messages */
    '#agd .agd-msgs{padding:20px 34px}#agd .agd-m{border-radius:16px 16px 16px 4px;padding:10px 14px}#agd .agd-m.me{border-radius:16px 16px 4px 16px;color:#fff}#agd .agd-m.me small{color:rgba(255,255,255,.7)}html[data-theme="light"] #agd .agd-m:not(.me){box-shadow:0 1px 3px rgba(30,40,90,.1)}' +
    /* dock */
    '#agd .agd-qr{display:none}#agd .ncd-staff{padding:6px 26px 0!important;background:none!important;border:0!important;margin:0!important}#agd .ncd-bar{display:flex!important;gap:6px!important;flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important}#agd .ncd-staff:before,#agd .ncd-staff:after{display:none!important}' +
    '#agd .ncd-bb{height:32px!important;padding:0 11px!important;border-radius:10px!important;border:0!important;background:var(--p2)!important;color:var(--mu)!important;font-size:12.5px!important;font-weight:700!important;font-family:inherit!important;white-space:nowrap;flex:none;width:auto!important;display:inline-flex;align-items:center;gap:6px}#agd .ncd-bb:hover{color:var(--tx)!important}#agd .ncd-bb .lg{display:none}' +
    '#agd .agd-cmp{margin:8px 26px 18px;padding:9px 10px;border:1px solid var(--ln);border-radius:18px;background:var(--p1);align-items:center;gap:8px}#agd .agd-cmp textarea,#agd .agd-cmp textarea:focus{border:0!important;background:transparent!important;box-shadow:none!important;outline:0!important}#agd .agd-cmp textarea{min-height:40px;padding:10px 6px}' +
    '#agd .agd-ph{width:38px;height:38px;border:0;border-radius:11px;background:var(--p2)}#agd .agd-go{height:40px;border-radius:12px;background:linear-gradient(135deg,#8b5cf6,#3b82f6);color:#fff!important;padding:0 22px}' +
    '#agd .agd-act.ok{background:var(--ok);color:#04201a}html[data-theme="light"] #agd .agd-act.ok{color:#fff}' +
    '.agd3-tp{position:absolute;left:10px;bottom:calc(100% + 8px);z-index:6;width:min(440px,calc(100% - 20px));max-height:360px;display:flex;flex-direction:column;border:1px solid var(--ln);border-radius:18px;background:var(--p1);box-shadow:0 20px 60px rgba(0,0,0,.45);padding:12px}.agd3-tp[hidden]{display:none}' +
    '.agd3-tp input{height:36px;border-radius:11px;border:1px solid var(--ln);background:var(--p2);color:var(--tx);padding:0 12px;font:inherit;outline:0;margin:6px 0}.agd3-tc{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}.agd3-tc button{height:28px;padding:0 12px;border-radius:99px;border:0;background:var(--p2);color:var(--mu);font-weight:700;font-size:12px;cursor:pointer}.agd3-tc button.on{background:var(--ac);color:var(--acx)}' +
    '.agd3-tl{overflow:auto;display:flex;flex-direction:column;gap:2px}.agd3-tl button{all:unset;cursor:pointer;display:flex;gap:10px;padding:9px 10px;border-radius:10px;font-size:13px;line-height:1.35}.agd3-tl button:hover{background:var(--p2)}.agd3-tl b{flex:none;min-width:70px;font-size:10.5px;letter-spacing:.04em;text-transform:uppercase;color:var(--ac);padding-top:2px}.agd3-tl .no{padding:14px;color:var(--mu)}' +
    /* right column */
    '#agd #agdCard{background:var(--p1)}.agd3-q{flex:none;padding:16px 18px 0}.agd3-q h5{margin:0 0 8px;font-size:10.5px;letter-spacing:.12em;color:var(--mu)}.agd3-qi{padding:12px 14px;border-radius:16px;background:rgba(255,196,107,.1);border:1px solid rgba(255,196,107,.4);margin-bottom:8px}html[data-theme="light"] .agd3-qi{background:#fff7e6;border-color:#f1d9a6}' +
    '.agd3-qi .nm{font-weight:800;color:var(--wr);cursor:pointer;display:block;margin-bottom:2px}.agd3-qi .am{font-size:12.5px;color:var(--mu)}.agd3-qi .am b{color:var(--tx)}.agd3-qi .a{display:flex;gap:8px;margin-top:10px}.agd3-qi .a .agd-act{flex:1;height:34px;border-radius:10px}' +
    '#agd .agd-ct{padding:14px 18px 20px}#agd .agd-ct .hd{text-align:left;display:flex;align-items:center;gap:10px;margin:0 0 6px}#agd .agd-ct .hd .agd-av{width:40px;height:40px;font-size:14px;border-radius:13px}#agd .agd-ct .hd h3{margin:0;font-size:15px}#agd .agd-ct .hd .agd-tags{display:none}#agd .agd-ct .hd>*{margin:0}#agd .agd-ct .agd-xr{display:none}' +
    '.agd3-hd{display:flex;flex-direction:column;min-width:0}.agd3-hd .agd-em{padding:0;justify-content:flex-start}' +
    '.agd3-tabs{display:flex;gap:2px;border-bottom:1px solid var(--ln);margin:10px 0 12px}.agd3-tabs button{flex:1;padding:9px 4px;border:0;background:none;color:var(--mu);font-size:12.5px;font-weight:700;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}.agd3-tabs button.on{color:var(--tx);border-color:var(--ac)}.agd3-tabs i{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--ac);margin-left:4px;vertical-align:middle}' +
    '.agd3-pane{display:none}.agd3-pane.on{display:block}.agd3-pane .agd-bal{margin-top:0}' +
    '.agd3-note{width:100%;min-height:150px;resize:vertical;padding:12px;border-radius:14px;border:1px solid var(--ln);background:var(--p2);color:var(--tx);font:inherit;outline:0}.agd3-note:focus{border-color:var(--ac)}.agd3-nh{font-size:12px;color:var(--mu);margin:6px 0 12px}' +
    '@media(max-width:1180px){#agd .agd-main{grid-template-columns:310px minmax(0,1fr)}}' +
    '@media(max-width:760px){.agd3-rail{display:none}#agd.agd3 .agd-brand{display:flex}#agd .agd-main{grid-template-columns:minmax(0,1fr)}#agd .agd-msgs{padding:14px}#agd .agd-cmp{margin:6px 10px 10px;padding:7px 8px;gap:6px}#agd .agd-cmp #agdEmo,#agd .agd-cmp .agd-ph[title^="Save"]{display:none}#agd .agd-ph{width:36px;height:36px}#agd .agd-go{padding:0 16px}#agd .ncd-staff{padding:6px 10px 0!important}.agd3-kp{display:none}.agd3-tp{left:6px}}';

  function body() {
    var d = $('#agd'), main = d && $('.agd-main', d); if (!d || !main) return;
    d.classList.add('agd3');
    if (main.parentNode === d) {
      var b = document.createElement('div'); b.className = 'agd3-body';
      var r = document.createElement('nav'); r.className = 'agd3-rail'; r.setAttribute('aria-label', 'Sections');
      r.innerHTML = '<div class="lg">N</div>' +
        '<button type="button" data-r="in" class="on" title="Inbox" aria-label="Inbox">💬<i class="bg" hidden></i></button>' +
        '<button type="button" data-r="xr" title="Exchange requests" aria-label="Exchange requests">⏳<i class="bg" hidden></i></button>' +
        '<button type="button" data-r="sc" title="Blockchain scanner" aria-label="Blockchain scanner">🔎</button><span class="sp"></span>' +
        '<button type="button" data-r="rf" title="Refresh" aria-label="Refresh">⟳</button>';
      d.insertBefore(b, main); b.appendChild(r); b.appendChild(main);
      var an = $('#agxAn'); if (an && an.parentNode === d) d.insertBefore(an, b);
      r.onclick = function (e) {
        var x = e.target.closest('button'); if (!x) return; var k = x.getAttribute('data-r');
        if (k === 'in') { d.classList.remove('agd3-exf'); mark(); var a = $('#agdTabs [data-f="all"]'); if (a) a.click(); }
        else if (k === 'xr') { d.classList.toggle('agd3-exf'); mark(); }
        else if (k === 'sc') { var s = $('#agdScan'); if (s) s.click(); }
        else if (k === 'rf') { var f = $('#agdRf'); if (f) f.click(); }
      };
    }
  }
  function fixBanner() {
    var d = $('#agd'), b = d && $('.agd3-body', d), an = $('#agxAn'); if (b && an && an.parentNode === b) d.insertBefore(an, b);
  }
  function mark() {
    var d = $('#agd'); if (!d) return; var on = d.classList.contains('agd3-exf');
    [].forEach.call(d.querySelectorAll('.agd3-rail [data-r="in"],.agd3-rail [data-r="xr"]'), function (b) { b.classList.toggle('on', (b.getAttribute('data-r') === 'xr') === on); });
  }
  function badges() {
    var d = $('#agd'); if (!d) return;
    var un = 0; [].forEach.call(d.querySelectorAll('#agdList .agd-bd'), function (b) { un += parseInt(b.textContent, 10) || 0; });
    var xr = (window.NCAgd && window.NCAgd.xr || []).length;
    var set = function (k, n) { var b = d.querySelector('.agd3-rail [data-r="' + k + '"] .bg'); if (!b) return; b.hidden = !n; b.textContent = n > 99 ? '99+' : n; };
    set('in', un); set('xr', xr);
  }

  function sections() {
    var box = $('#agdList'); if (!box) return;
    [].forEach.call(box.querySelectorAll('.agd3-sec,.agd3-none'), function (x) { x.remove(); });
    var its = [].slice.call(box.querySelectorAll('.agd-it')); if (!its.length) return;
    var d = $('#agd');
    if (d.classList.contains('agd3-exf') && !its.some(function (i) { return i.querySelector('.agd-xb'); })) { var n = document.createElement('div'); n.className = 'agd3-none'; n.textContent = 'No exchange requests waiting.'; box.appendChild(n); return; }
    var first = its.filter(function (i) { return i.classList.contains('un'); })[0], rest = its.filter(function (i) { return !i.classList.contains('un'); })[0];
    var mk = function (t, before) { var h = document.createElement('div'); h.className = 'agd3-sec'; h.textContent = t; box.insertBefore(h, before); };
    if (first) mk('WAITING FOR YOU', first);
    if (rest) mk(first ? 'EARLIER' : 'CONVERSATIONS', rest);
  }

  function strip() {
    var ch = $('#agd .agd-ch'), cd = $('#agdCard'); if (!ch) return;
    var kp = ch.querySelector('.agd3-kp'); if (!kp) { kp = document.createElement('div'); kp.className = 'agd3-kp'; var bell = ch.querySelector('.agd-bell'); ch.insertBefore(kp, bell); }
    var html = '', tags = cd && cd.querySelector('.agd-tags'), bal = cd && cd.querySelector('.agd-bal b');
    if (tags) [].forEach.call(tags.querySelectorAll('.agd-tag'), function (t) { html += '<span class="' + (t.classList.contains('ok') ? 'ok' : t.classList.contains('wr') ? 'wr' : '') + '">' + esc(t.textContent) + '</span>'; });
    var kvs = cd && cd.querySelectorAll('.agd-kv > div'); if (kvs) [].forEach.call(kvs, function (r) { var s = r.querySelector('span'); if (s && /country/i.test(s.textContent)) { var v = r.querySelector('b').textContent; if (v && !/not provided/i.test(v)) html += '<span>' + esc(v) + '</span>'; } });
    if (bal) html += '<span class="bal">' + esc(bal.textContent) + '</span>';
    if (kp.getAttribute('data-h') !== html) { kp.setAttribute('data-h', html); kp.innerHTML = html; }
  }

  function queue() {
    var cd = $('#agdCard'); if (!cd) return; var X = (window.NCAgd && window.NCAgd.xr) || [];
    var sig = JSON.stringify(X.map(function (x) { return [x.id, x.now]; })); var q = cd.querySelector(':scope > .agd3-q');
    if (!X.length) { if (q) q.remove(); qSig = ''; return; }
    if (q && qSig === sig) return; qSig = sig;
    var xn = window.NCAgd.xnum;
    var html = '<h5>EXCHANGE QUEUE · ' + X.length + '</h5>' + X.map(function (x) {
      return '<div class="agd3-qi"><span class="nm" data-open="' + esc(x.email) + '">' + esc(x.name || x.email) + '</span><div class="am"><b>' + esc(xn(x.amount, x.src)) + ' → ' + esc(x.tgt) + '</b><br>Client saw ≈ ' + esc(xn(x.est, x.tgt)) + (x.now ? ' · now ' + esc(xn(x.now, x.tgt)) : ' · updating…') + '</div>' +
        '<div class="a"><button type="button" class="agd-act ok" data-xr="ap" data-id="' + esc(x.id) + '" data-em="' + esc(x.email) + '"' + (x.now ? '' : ' disabled') + '>Approve</button><button type="button" class="agd-act no" data-xr="rj" data-id="' + esc(x.id) + '" data-em="' + esc(x.email) + '">Reject…</button></div></div>';
    }).join('');
    if (!q) { q = document.createElement('div'); q.className = 'agd3-q'; cd.insertBefore(q, cd.firstChild); q.addEventListener('click', function (e) { var o = e.target.closest('[data-open]'); if (o) { window.NCAgd.open(o.getAttribute('data-open')); return; } var b = e.target.closest('[data-xr]'); if (b) window.NCAgd.click(b); }); }
    q.innerHTML = html;
  }

  function tabs() {
    var ct = $('#agdCard .agd-ct'); if (!ct || ct.getAttribute('data-t3')) return; ct.setAttribute('data-t3', '1');
    var hd = ct.querySelector('.hd'), em = window.NCAgd && window.NCAgd.cur || '';
    var pane = { bal: [], pay: [], act: [], note: [] };
    [].slice.call(ct.children).forEach(function (n) {
      if (n === hd) return;
      if (n.classList.contains('agd-bal') || n.classList.contains('agd-kv')) pane.bal.push(n);
      else if (n.classList.contains('agd-sec') && !n.classList.contains('agd-xr')) {
        var h = (n.querySelector('h4') || {}).textContent || '';
        if (/connected/i.test(h)) pane.pay.push(n); else if (/activity/i.test(h)) pane.act.push(n); else if (/notice/i.test(h)) pane.note.push(n); else pane.bal.push(n);
      } else if (n.classList.contains('agd-note')) n.remove();
    });
    var wrap = {}; ['bal', 'pay', 'act', 'note'].forEach(function (k) { var w = document.createElement('div'); w.className = 'agd3-pane' + (k === tab ? ' on' : ''); w.setAttribute('data-p', k); pane[k].forEach(function (n) { w.appendChild(n); }); wrap[k] = w; });
    // notes
    var key = 'agd_note_' + em, val = ''; try { val = localStorage.getItem(key) || ''; } catch (e) { }
    var nw = document.createElement('div'); nw.innerHTML = '<textarea class="agd3-note" maxlength="2000" placeholder="Private notes about this client. Only you see them."></textarea><div class="agd3-nh">Saved in this browser. Sign-out clears them.</div>';
    var ta = nw.querySelector('textarea'); ta.value = val; var tm = 0; ta.oninput = function () { clearTimeout(tm); tm = setTimeout(function () { try { if (ta.value) localStorage.setItem(key, ta.value); else localStorage.removeItem(key); } catch (e) { } var dot = ct.querySelector('.agd3-tabs [data-t="note"] i'); if (dot) dot.style.display = ta.value ? '' : 'none'; }, 300); };
    wrap.note.insertBefore(nw, wrap.note.firstChild);
    var bar = document.createElement('div'); bar.className = 'agd3-tabs';
    bar.innerHTML = [['bal', 'Balance'], ['pay', 'Payments'], ['act', 'Activity'], ['note', 'Notes']].map(function (t) { return '<button type="button" data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + (t[0] === 'note' ? '<i' + (val ? '' : ' style="display:none"') + '></i>' : '') + '</button>'; }).join('');
    bar.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; tab = b.getAttribute('data-t'); [].forEach.call(bar.children, function (x) { x.classList.toggle('on', x === b); }); [].forEach.call(ct.querySelectorAll('.agd3-pane'), function (p) { p.classList.toggle('on', p.getAttribute('data-p') === tab); }); };
    // header: name + e-mail stacked
    if (hd) { var h3 = hd.querySelector('h3'), eb = hd.querySelector('.agd-em'); if (h3 && eb && !hd.querySelector('.agd3-hd')) { var s = document.createElement('div'); s.className = 'agd3-hd'; s.appendChild(h3); s.appendChild(eb); hd.appendChild(s); } }
    ct.appendChild(bar); ['bal', 'pay', 'act', 'note'].forEach(function (k) { ct.appendChild(wrap[k]); });
  }

  function templates() {
    var cmp = $('#agd .agd-cmp'); if (!cmp || cmp.querySelector('#agd3Tb')) return; var tx = $('#agdTx'); if (!tx) return; tx.placeholder = 'Write a message…';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'agd-ph'; b.id = 'agd3Tb'; b.title = 'Templates'; b.setAttribute('aria-label', 'Templates'); b.textContent = '⚡'; cmp.insertBefore(b, tx);
    cmp.style.position = 'relative';
    var p = document.createElement('div'); p.className = 'agd3-tp'; p.hidden = true;
    p.innerHTML = '<b>⚡ Quick replies</b><input type="search" placeholder="Search templates" aria-label="Search templates"><div class="agd3-tc"></div><div class="agd3-tl"></div>';
    cmp.appendChild(p);
    var cat = 'All', inp = p.querySelector('input'), cs = p.querySelector('.agd3-tc'), ls = p.querySelector('.agd3-tl');
    function all() { return TPL.concat(mine().map(function (t) { return ['Mine ★', t]; })); }
    function draw() {
      var A = all(), cats = ['All']; A.forEach(function (x) { if (cats.indexOf(x[0]) < 0) cats.push(x[0]); });
      cs.innerHTML = cats.map(function (c) { return '<button type="button" data-c="' + esc(c) + '" class="' + (c === cat ? 'on' : '') + '">' + esc(c) + '</button>'; }).join('');
      var f = inp.value.trim().toLowerCase(), rows = A.filter(function (x) { return (cat === 'All' || x[0] === cat) && (!f || x[1].toLowerCase().indexOf(f) > -1); });
      ls.innerHTML = rows.length ? rows.map(function (x) { return '<button type="button" data-t="' + esc(x[1]) + '"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></button>'; }).join('') : '<div class="no">Nothing found. Write a reply and press ★ to save your own.</div>';
    }
    b.onclick = function (e) { e.stopPropagation(); p.hidden = !p.hidden; if (!p.hidden) { draw(); setTimeout(function () { inp.focus(); }, 30); } };
    inp.oninput = draw;
    cs.onclick = function (e) { var x = e.target.closest('button'); if (x) { cat = x.getAttribute('data-c'); draw(); } };
    ls.onclick = function (e) { var x = e.target.closest('button[data-t]'); if (!x) return; tx.value = x.getAttribute('data-t'); tx.dispatchEvent(new Event('input', { bubbles: true })); p.hidden = true; tx.focus(); };
    p.onclick = function (e) { e.stopPropagation(); };
    document.addEventListener('click', function off() { if (!document.body.contains(p)) { document.removeEventListener('click', off); return; } p.hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden) { p.hidden = true; e.stopPropagation(); e.preventDefault(); } }, true);
  }

  function apply() {
    raf = 0; if (busy) return; busy = true;
    try { if (obs) obs.disconnect(); css(); body(); fixBanner(); sections(); strip(); queue(); tabs(); templates(); badges(); mark(); } catch (e) { try { console.warn('agd3', e); } catch (x) { } }
    busy = false; watch();
  }
  function watch() {
    var d = $('#agd'); if (!d) return;
    if (!obs) obs = new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(apply); });
    obs.observe(d, { childList: true, subtree: true });
  }
  var boot = setInterval(function () { if ($('#agd .agd-main')) { apply(); } else if (obs) { try { obs.disconnect(); } catch (e) { } obs = null; } }, 700);
  window.addEventListener('beforeunload', function () { clearInterval(boot); });
})();
