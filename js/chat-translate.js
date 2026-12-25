/* NordicCrypto chat-translate.js v1 — optional live translation inside support chats.
   Client: switch "Translate replies" (own language, 8 languages). Staff: switch "Translate client messages" (any of 9 languages).
   Messages themselves are never changed: the translation is shown under the original text and is cached. */
(function () {
  'use strict';
  if (window.__ncTr) return; window.__ncTr = 1;
  var API = 'https://nordic-deposit-checker.otis-790.workers.dev/';
  var LANGS = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de'];
  var CT = {
    en: ['Translate replies', 'Replies appear in your language', 'Translated'],
    da: ['Oversæt svar', 'Svar vises på dit sprog', 'Oversat'],
    fi: ['Käännä vastaukset', 'Vastaukset näkyvät omalla kielelläsi', 'Käännetty'],
    es: ['Traducir respuestas', 'Las respuestas aparecen en tu idioma', 'Traducido'],
    no: ['Oversett svar', 'Svar vises på ditt språk', 'Oversatt'],
    sv: ['Översätt svar', 'Svar visas på ditt språk', 'Översatt'],
    fr: ['Traduire les réponses', 'Les réponses s’affichent dans votre langue', 'Traduit'],
    de: ['Antworten übersetzen', 'Antworten erscheinen in Ihrer Sprache', 'Übersetzt']
  };
  var NAMES = { en: 'English', da: 'Dansk', fi: 'Suomi', es: 'Español', no: 'Norsk', sv: 'Svenska', fr: 'Français', de: 'Deutsch', ru: 'Русский' };
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; }
  function uiLang() { try { if (window.NCI18N && LANGS.indexOf(window.NCI18N.lang) > -1) return window.NCI18N.lang; } catch (e) { } var l = ls('nc_lang') || (navigator.language || 'en').slice(0, 2); return LANGS.indexOf(l) > -1 ? l : 'en'; }
  function tok() { return (typeof getSessionToken === 'function' && getSessionToken()) || ls('session_token'); }
  function isStaff() { var ap = document.getElementById('adminPanel'); return !!(document.getElementById('agd') || (ap && ap.classList.contains('on')) || ls('nc_agent') === '1' && !document.getElementById('chatMessages')); }
  function post(a, b) {
    return fetch(API + '?action=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok() }, b || {})) }).then(function (r) { return r.json(); });
  }
  function toast(t) {
    var d = document.createElement('div'); d.className = 'nctr-toast'; d.textContent = t; document.body.appendChild(d);
    setTimeout(function () { d.classList.add('x'); }, 3800); setTimeout(function () { d.remove(); }, 4300);
  }

  /* ---- state ---- */
  var cp = { on: false, lang: 'en' };                                     // what the client in the open chat chose (staff side)
  function staffPref() { var o = {}; try { o = JSON.parse(ls('nc_tr_staff') || '{}'); } catch (e) { } return { on: !!o.on, lang: NAMES[o.lang] ? o.lang : 'en', from: NAMES[o.from] && o.from !== 'ru' ? o.from : '' }; }
  function setStaff(o) { ls('nc_tr_staff', JSON.stringify(Object.assign(staffPref(), o))); }
  function clientOn() { return ls('nc_tr_client') === '1'; }

  /* ---- translation engine (cache + small queue) ---- */
  var cache = {}, pend = {}, q = [], run = 0, warned = false, errTxt = '';
  try { cache = JSON.parse(sessionStorage.getItem('nc_tr_cache') || '{}'); } catch (e) { }
  function save() { try { var k = Object.keys(cache); if (k.length > 300) k.slice(0, 100).forEach(function (x) { delete cache[x]; }); sessionStorage.setItem('nc_tr_cache', JSON.stringify(cache)); } catch (e) { } }
  function pump() {
    while (run < 5 && q.length) {
      (function (j) {
        run++;
        post('translateText', { text: j.text, from: j.from, to: j.to }).then(function (r) {
          if (r && r.ok) { cache[j.key] = r.same ? '' : r.text; if (errTxt) { errTxt = ''; redrawBars(); } }
          else { cache[j.key] = isStaff() ? null : ''; errTxt = isStaff() ? (r && r.code === 'no_ai' ? 'Translation is not set up on the server: add a Workers AI binding named AI in Cloudflare and deploy.' : /unknown|not found|not available for/i.test(String(r && r.error)) ? 'The server does not have translation yet: update worker.js in Cloudflare and deploy.' : 'Translation failed: ' + String((r && r.error) || 'no answer')) : ''; redrawBars(); if (!warned) { warned = true; toast(isStaff() ? (r && r.code === 'no_ai' ? 'Translation is not set up on the server yet (Workers AI binding "AI").' : 'Translation is not available right now.') : (CT[uiLang()] ? 'Translation is not available right now.' : '')); if (!isStaff()) { ls('nc_tr_client', '0'); redrawBars(); } } }
        }).catch(function () { cache[j.key] = ''; errTxt = isStaff() ? 'Translation failed: no connection to the server.' : ''; redrawBars(); }).then(function () { run--; delete pend[j.key]; save(); pump(); sched(); });
      })(q.shift());
    }
  }
  function want(key, text, from, to) { if (key in cache || pend[key]) return; pend[key] = 1; q.unshift({ key: key, text: text, from: from, to: to }); pump(); }

  /* ---- reading bubbles ---- */
  function textOf(el) {
    var t = '';
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 3) t += n.nodeValue;
      else if (n.nodeType === 1 && (n.tagName === 'A' || n.tagName === 'SPAN' && !n.className) && !n.closest('.nctr')) t += n.textContent;
      else if (n.nodeType === 1 && n.tagName === 'BR') t += '\n';
    });
    return t.replace(/\s+\n/g, '\n').trim();
  }
  function surfaces() {
    var out = [], staff = isStaff(), b;
    if ((b = $('#chatMessages'))) b.querySelectorAll((staff ? '.chat-msg' : '.chat-msg.admin') + ':not(.chat-typing) .chat-bubble').forEach(function (e) { out.push({ el: e, staff: staff }); });
    if ((b = $('#adminChatMsgs'))) Array.prototype.forEach.call(b.children, function (w) { if (w.style && w.firstElementChild && w.firstElementChild.style.maxWidth) out.push({ el: w.firstElementChild, staff: true }); });
    if ((b = $('#agdMsgs'))) b.querySelectorAll('.agd-m').forEach(function (e) { out.push({ el: e, staff: true }); });
    return out;
  }
  function guess(text, fb) {
    if (/[\u0400-\u04FF]/.test(text)) return 'ru';
    var m = text.toLowerCase().match(/\b(the|and|you|your|we|is|are|please|have|has|with|for|this|that|will|can|thank|hello)\b/g);
    return m && m.length >= 2 ? 'en' : fb;
  }
  function plan(s, text) {
    if (s.staff) {
      var p = staffPref(); if (!p.on) return null;
      var from = guess(text, p.from || (cp.on && cp.lang) || 'en');
      return from === p.lang ? null : { from: from, to: p.lang };
    }
    if (!clientOn()) return null;
    var to = uiLang(), f = guess(text, 'en');
    return f === to ? null : { from: f, to: to };
  }
  function scan() {
    ensureBars();
    surfaces().forEach(function (s) {
      var el = s.el, text = textOf(el), cur = el.querySelector(':scope > .nctr');
      var pl = text && /\p{L}/u.test(text) ? plan(s, text) : null;
      if (!pl) { if (cur) cur.remove(); return; }
      var key = pl.from + '>' + pl.to + '>' + text;
      if (cur && cur.getAttribute('data-k') === key && !(cur.querySelector('.nctr-w') && cache[key] !== undefined)) return;
      if (cur) cur.remove();
      want(key, text, pl.from, pl.to);
      var v = cache[key];
      if (v === '') return;                                                // same language or client-side failure: show nothing
      var d = document.createElement('div'); d.className = 'nctr'; d.setAttribute('data-k', key);
      d.innerHTML = '<span class="nctr-l">🌐 ' + esc(s.staff ? NAMES[pl.to] : CT[uiLang()][2]) + '</span>' + (v === undefined ? '<span class="nctr-w">…</span>' : esc(v));
      var meta = el.querySelector(':scope > small, :scope > div:last-child[style*="font-size:10px"]');
      if (meta) el.insertBefore(d, meta); else el.appendChild(d);
    });
  }
  var raf = 0;
  function sched() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; try { scan(); } catch (e) { } }); }

  /* ---- bars ---- */
  function bar(kind) {
    var d = document.createElement('div'); d.className = 'nctr-bar ' + kind; d.setAttribute('data-kind', kind); return d;
  }
  function fillBar(b) {
    var kind = b.getAttribute('data-kind'), h;
    if (kind === 'client') {
      var t = CT[uiLang()], on = clientOn();
      h = '<label class="nctr-sw"><input type="checkbox" data-nctr="c"' + (on ? ' checked' : '') + '><i></i></label><div class="nctr-t"><b>🌐 ' + esc(t[0]) + '</b><small>' + esc(t[1]) + '</small></div>';
    } else {
      var p = staffPref(), seen = ls('nc_tr_seen') === '1';
      var opts = function (sel, no) { return Object.keys(NAMES).filter(function (k) { return !(no && k === 'ru'); }).map(function (k) { return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + NAMES[k] + '</option>'; }).join(''); };
      h = '<label class="nctr-sw"><input type="checkbox" data-nctr="s"' + (p.on ? ' checked' : '') + '><i></i></label><div class="nctr-t"><b>🌐 Translate client messages' + (seen ? '' : ' <em>NEW</em>') + '</b>' +
        '<small>' + (p.on ? 'to <select data-nctr="to">' + opts(p.lang) + '</select> · client writes in <select data-nctr="from"><option value="">auto</option>' + opts(p.from || '', true) + '</select>' : 'Read clients in your own language. The client never sees your language.') + '</small></div>' +
        (errTxt && p.on ? '<span class="nctr-cl nctr-er">' + esc(errTxt) + '</span>' : '') + (cp.on ? '<span class="nctr-cl" title="This client turned on translation for your replies">Client reads your replies in ' + esc(NAMES[cp.lang] || 'their language') + ' — keep sentences short and clear</span>' : '');
    }
    b.innerHTML = h;
  }
  function ensureBars() {
    var staff = isStaff();
    [['#chatMessages', staff ? 'staff' : 'client'], ['#adminChatMsgs', 'staff'], ['#agdMsgs', 'staff']].forEach(function (x) {
      var box = $(x[0]); if (!box || !box.parentNode) return;
      var bars = [].slice.call(box.parentNode.children).filter(function (n) { return n.classList && n.classList.contains('nctr-bar'); });
      if (bars.length && bars[0].getAttribute('data-kind') === x[1]) { for (var k = 1; k < bars.length; k++) bars[k].remove(); return; }
      bars.forEach(function (n) { n.remove(); });
      var b = bar(x[1]); fillBar(b); box.parentNode.insertBefore(b, box);
    });
  }
  function redrawBars() { document.querySelectorAll('.nctr-bar').forEach(fillBar); sched(); }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-nctr-rt]'); if (!a) return; e.preventDefault();
    delete cache[a.getAttribute('data-nctr-rt')]; sched();
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.getAttribute) return; var k = t.getAttribute('data-nctr'); if (!k) return;
    if (k === 'c') {
      ls('nc_tr_client', t.checked ? '1' : '0'); warned = false;
      post('chatTrSet', { on: t.checked, lang: uiLang() }).catch(function () { });
    } else if (k === 's') { setStaff({ on: t.checked }); ls('nc_tr_seen', '1'); }
    else if (k === 'to') setStaff({ lang: t.value });
    else if (k === 'from') setStaff({ from: t.value });
    document.querySelectorAll('.nctr-bar').forEach(fillBar); sched();
  });

  /* the open chat's client preference arrives with getChat */
  var _f = window.fetch;
  window.fetch = function (u) {
    var p = _f.apply(this, arguments);
    try {
      if (typeof u === 'string' && /[?&]action=getChat(&|$)/.test(u) && isStaff()) p.then(function (r) { return r.clone().json(); }).then(function (d) {
        if (!d || !d.ok) return; var n = d.tr || { on: false };
        if (!!n.on !== !!cp.on || (n.lang || 'en') !== cp.lang) {
          var was = cp.on; cp = { on: !!n.on, lang: n.lang || 'en' };
          if (cp.on && !was && document.querySelector('.nctr-bar')) toast('Client turned on chat translation — they read your replies in ' + (NAMES[cp.lang] || 'their language') + '.');
          redrawBars();
        }
      }).catch(function () { });
    } catch (e) { }
    return p;
  };

  var css = document.createElement('style');
  css.textContent = '' +
    '.nctr-bar{flex:none;display:flex;align-items:center;gap:12px;padding:8px 14px;margin:0;background:rgba(98,232,194,.09);border-bottom:1px solid rgba(98,232,194,.2);font-size:12px;color:inherit;flex-wrap:wrap}' +
    '.nctr-bar.staff{background:linear-gradient(100deg,#0d2a27,#123a34 60%,#0d2a27);color:#e7f5f1;border-bottom:1px solid rgba(94,242,200,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}.nctr-bar.client{border-radius:16px;margin:10px 12px 0;border:1px solid rgba(98,232,194,.25);background:linear-gradient(160deg,rgba(98,232,194,.12),rgba(98,232,194,.03));backdrop-filter:blur(8px);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}' +
    '.nctr-t{min-width:0;flex:1}.nctr-t b{display:block;font-size:13px}.nctr-t small{display:block;opacity:.75;margin-top:1px;line-height:1.5}.nctr-t em{font-style:normal;background:#f59e0b;color:#1a1200;border-radius:6px;padding:1px 6px;font-size:10px;margin-left:6px;font-weight:800}' +
    '.nctr-t select{background:rgba(255,255,255,.08);color:inherit;border:1px solid rgba(128,140,160,.35);border-radius:7px;padding:2px 4px;font-size:12px;max-width:110px}' +
    '.nctr-t select option{color:#0f1b2d;background:#fff}' +
    '.nctr-cl{flex-basis:100%;background:rgba(14,159,122,.15);border-radius:8px;padding:5px 9px;font-weight:600;color:#0e9f7a}' +
    '.nctr-er{background:rgba(239,68,68,.18)!important;color:#fca5a5!important}.nctr-sw{position:relative;width:38px;height:22px;flex:none;cursor:pointer}.nctr-sw input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer;z-index:2}' +
    '.nctr-sw i{position:absolute;inset:0;border-radius:99px;background:rgba(128,140,160,.45);transition:.18s}.nctr-sw i:after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:.18s;box-shadow:0 1px 3px rgba(0,0,0,.3)}' +
    '.nctr-sw input:checked+i{background:linear-gradient(135deg,#5ef2c8,#0e9f7a);box-shadow:0 0 12px rgba(94,242,200,.35)}.nctr-sw input:checked+i:after{transform:translateX(16px)}' +
    '.nctr{margin-top:7px;padding-top:7px;border-top:1px solid rgba(128,140,160,.28);font-size:.92em;opacity:.95;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.nctr-rt{color:#fbbf24;text-decoration:underline;font-size:12px}.nctr-l{display:inline-block;font-size:10px;font-weight:700;opacity:.7;margin-right:6px;text-transform:uppercase;letter-spacing:.05em}.nctr-w{opacity:.5}' +
    '.nctr-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483000;background:#0f1b2d;color:#fff;padding:11px 16px;border-radius:12px;font:600 13px system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);max-width:90vw;transition:.4s}.nctr-toast.x{opacity:0;transform:translate(-50%,10px)}';
  document.head.appendChild(css);

  var mo = new MutationObserver(sched);
  function start() { mo.observe(document.body, { childList: true, subtree: true }); sched(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.NCChatTr = { scan: scan, state: function () { return { cp: cp, staff: staffPref(), client: clientOn() }; } };
})();
