/* NordicCrypto news-client.js v1 — client "News" page + "Market news" block on the home page.
   Feeds are collected by the worker (newsFeed) from open RSS sources; every card links back to the publisher.
   Titles in another language are translated into the client's language (worker translateText, cached). */
(function () {
  'use strict';
  if (window.__ncNews) return; window.__ncNews = 1;
  var API = 'https://nordic-deposit-checker.otis-790.workers.dev/';
  var LANGS = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de'];
  var T = {
    en: { n: 'News', sub: 'What is happening in crypto, the markets and your country', all: 'All', crypto: 'Crypto', markets: 'Markets', usa: 'USA', europe: 'Europe', country: 'My country', blk: 'Market news', more: 'See all', none: 'No news right now. Please check back soon.', err: 'News could not be loaded.', retry: 'Try again', read: 'Read more', tr: 'Translated' },
    da: { n: 'Nyheder', sub: 'Hvad der sker inden for krypto, markederne og dit land', all: 'Alle', crypto: 'Krypto', markets: 'Markeder', usa: 'USA', europe: 'Europa', country: 'Mit land', blk: 'Markedsnyheder', more: 'Se alle', none: 'Ingen nyheder lige nu. Kom snart tilbage.', err: 'Nyheder kunne ikke indlæses.', retry: 'Prøv igen', read: 'Læs mere', tr: 'Oversat' },
    fi: { n: 'Uutiset', sub: 'Mitä kryptossa, markkinoilla ja maassasi tapahtuu', all: 'Kaikki', crypto: 'Krypto', markets: 'Markkinat', usa: 'USA', europe: 'Eurooppa', country: 'Oma maa', blk: 'Markkinauutiset', more: 'Näytä kaikki', none: 'Ei uutisia juuri nyt. Tule pian takaisin.', err: 'Uutisia ei voitu ladata.', retry: 'Yritä uudelleen', read: 'Lue lisää', tr: 'Käännetty' },
    es: { n: 'Noticias', sub: 'Lo que ocurre en cripto, los mercados y tu país', all: 'Todas', crypto: 'Cripto', markets: 'Mercados', usa: 'EE. UU.', europe: 'Europa', country: 'Mi país', blk: 'Noticias del mercado', more: 'Ver todas', none: 'No hay noticias ahora. Vuelve pronto.', err: 'No se pudieron cargar las noticias.', retry: 'Reintentar', read: 'Leer más', tr: 'Traducido' },
    no: { n: 'Nyheter', sub: 'Hva som skjer innen krypto, markedene og landet ditt', all: 'Alle', crypto: 'Krypto', markets: 'Markeder', usa: 'USA', europe: 'Europa', country: 'Mitt land', blk: 'Markedsnyheter', more: 'Se alle', none: 'Ingen nyheter akkurat nå. Kom snart tilbake.', err: 'Nyhetene kunne ikke lastes.', retry: 'Prøv igjen', read: 'Les mer', tr: 'Oversatt' },
    sv: { n: 'Nyheter', sub: 'Vad som händer inom krypto, marknaderna och ditt land', all: 'Alla', crypto: 'Krypto', markets: 'Marknader', usa: 'USA', europe: 'Europa', country: 'Mitt land', blk: 'Marknadsnyheter', more: 'Visa alla', none: 'Inga nyheter just nu. Kom snart tillbaka.', err: 'Nyheterna kunde inte laddas.', retry: 'Försök igen', read: 'Läs mer', tr: 'Översatt' },
    fr: { n: 'Actualités', sub: 'Ce qui se passe dans la crypto, les marchés et votre pays', all: 'Tout', crypto: 'Crypto', markets: 'Marchés', usa: 'États-Unis', europe: 'Europe', country: 'Mon pays', blk: 'Actualités des marchés', more: 'Tout voir', none: 'Aucune actualité pour le moment. Revenez bientôt.', err: 'Impossible de charger les actualités.', retry: 'Réessayer', read: 'Lire la suite', tr: 'Traduit' },
    de: { n: 'Nachrichten', sub: 'Was in Krypto, an den Märkten und in Ihrem Land passiert', all: 'Alle', crypto: 'Krypto', markets: 'Märkte', usa: 'USA', europe: 'Europa', country: 'Mein Land', blk: 'Marktnachrichten', more: 'Alle ansehen', none: 'Im Moment keine Nachrichten. Schauen Sie bald wieder vorbei.', err: 'Nachrichten konnten nicht geladen werden.', retry: 'Erneut versuchen', read: 'Weiterlesen', tr: 'Übersetzt' }
  };
  var CATS = ['all', 'crypto', 'markets', 'usa', 'europe', 'country'];
  var FL = {
    SE: '<rect width="20" height="14" fill="#006aa7"/><rect x="6" width="3" height="14" fill="#fecc00"/><rect y="5.5" width="20" height="3" fill="#fecc00"/>',
    DK: '<rect width="20" height="14" fill="#c8102e"/><rect x="6" width="2.6" height="14" fill="#fff"/><rect y="5.7" width="20" height="2.6" fill="#fff"/>',
    NO: '<rect width="20" height="14" fill="#ba0c2f"/><rect x="5.5" width="4" height="14" fill="#fff"/><rect y="5" width="20" height="4" fill="#fff"/><rect x="6.5" width="2" height="14" fill="#00205b"/><rect y="6" width="20" height="2" fill="#00205b"/>',
    FI: '<rect width="20" height="14" fill="#fff"/><rect x="5.5" width="3.4" height="14" fill="#003580"/><rect y="5.3" width="20" height="3.4" fill="#003580"/>',
    ES: '<rect width="20" height="14" fill="#aa151b"/><rect y="3.5" width="20" height="7" fill="#f1bf00"/>',
    FR: '<rect width="20" height="14" fill="#fff"/><rect width="6.7" height="14" fill="#0055a4"/><rect x="13.3" width="6.7" height="14" fill="#ef4135"/>',
    DE: '<rect width="20" height="14" fill="#ffce00"/><rect width="20" height="4.7" fill="#000"/><rect y="4.7" width="20" height="4.7" fill="#dd0000"/>'
  };
  var FLAG = {}; Object.keys(FL).forEach(function (k) { FLAG[k] = '<svg class="nw-fl" viewBox="0 0 20 14" width="18" height="13" aria-hidden="true">' + FL[k] + '</svg>'; });
  var CCL = { sv: 'SE', da: 'DK', no: 'NO', fi: 'FI', es: 'ES', fr: 'FR', de: 'DE' };
  var S = { cat: 'all', d: null, busy: false, err: false, at: 0, tr: {}, cache: {}, sig: '', hsig: {} };
  try { S.tr = JSON.parse(sessionStorage.getItem('nc_nw_tr') || '{}'); } catch (e) { }
  function $(id) { return document.getElementById(id); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lang() { try { if (window.NCI18N && LANGS.indexOf(window.NCI18N.lang) > -1) return window.NCI18N.lang; } catch (e) { } var l = 'en'; try { l = localStorage.getItem('nc_lang') || (navigator.language || 'en').slice(0, 2); } catch (e) { } return LANGS.indexOf(l) > -1 ? l : 'en'; }
  function tx() { return T[lang()]; }
  function tok() { return (typeof getSessionToken === 'function' && getSessionToken()) || (function () { try { return localStorage.getItem('session_token'); } catch (e) { return null; } })(); }
  function post(a, b) { return fetch(API + '?action=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok() }, b || {})) }).then(function (r) { return r.json(); }); }
  function userReady() { try { return !!(typeof st !== 'undefined' && st && st.user && (st.user.email || st.user.name || st.user.country)); } catch (e) { return false; } }
  function cc() {
    var c = ''; try { c = (typeof st !== 'undefined' && st && st.user && st.user.country) || ''; } catch (e) { }
    c = String(c).toUpperCase(); return FLAG[c] ? c : '';
  }
  function ago(ts) {
    var s = Math.max(1, Math.round((Date.now() - ts) / 1000)), l = lang();
    try {
      var f = new Intl.RelativeTimeFormat(l, { numeric: 'auto', style: 'short' });
      if (s < 3600) return f.format(-Math.max(1, Math.round(s / 60)), 'minute');
      if (s < 86400) return f.format(-Math.round(s / 3600), 'hour');
      return f.format(-Math.round(s / 86400), 'day');
    } catch (e) { return new Date(ts).toLocaleDateString(); }
  }
  function money(p) { return p >= 100 ? p.toLocaleString('en-US', { maximumFractionDigits: 0 }) : p.toLocaleString('en-US', { maximumFractionDigits: 3 }); }

  /* ---------- translation of foreign titles ---------- */
  var q = [], run = 0;
  function saveTr() { try { var k = Object.keys(S.tr); if (k.length > 400) k.slice(0, 150).forEach(function (x) { delete S.tr[x]; }); sessionStorage.setItem('nc_nw_tr', JSON.stringify(S.tr)); } catch (e) { } }
  function trKey(it) { return it.id + '>' + lang(); }
  function pump() {
    while (run < 4 && q.length) {
      (function (it) {
        run++;
        post('translateText', { text: it.t, from: it.lang, to: lang() }).then(function (r) { S.tr[trKey(it)] = (r && r.ok && !r.same && r.text) ? r.text : ''; }).catch(function () { S.tr[trKey(it)] = ''; })
          .then(function () { run--; saveTr(); pump(); drawAll(); });
      })(q.shift());
    }
  }
  function wantTr(items) {
    if (!items) return;
    items.slice(0, 14).forEach(function (it) {
      if (it.lang === lang() || trKey(it) in S.tr) return; S.tr[trKey(it)] = null;
      q.push(it);
    });
    pump();
  }
  function title(it) { var v = S.tr[trKey(it)]; return v ? v : it.t; }

  /* ---------- data ---------- */
  function load(force) {
    if (S.busy) return Promise.resolve(); if (!tok()) return Promise.resolve();
    var want = S.cat, ck = want + '|' + cc(), c = S.cache[ck];
    if (c && !force && Date.now() - c.at < 120000) { S.d = c.d; S.at = c.at; drawAll(); return Promise.resolve(); }
    if (c && !S.d) { S.d = c.d; drawAll(); }
    S.busy = true; S.err = false;
    return post('newsFeed', { cat: want, cc: cc(), limit: 30 }).then(function (r) {
      S.busy = false;
      if (r && r.ok) { r.cat = want; S.cache[ck] = { d: r, at: Date.now() }; if (S.cat === want) { S.d = r; S.at = Date.now(); } S.err = false; wantTr(r.items); } else S.err = true;
      drawAll();
    }).catch(function () { S.busy = false; S.err = true; drawAll(); });
  }

  /* ---------- drawing ---------- */
  function thumb(it, cls, extra) {
    var ini = esc((it.src || '?').charAt(0));
    return '<div class="' + cls + '"><span class="nw-ini">' + ini + '</span>' + (it.i ? '<img src="' + esc(it.i) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + (extra || '') + '</div>';
  }
  function catLabel(it) { var t = tx(); if (it.cat === 'country') { var c = cc(); return (FLAG[c] || '') + esc(t.country); } return esc(t[it.cat] || it.cat); }
  function card(it, big) {
    return '<a class="nw-c' + (big ? ' big' : '') + '" href="' + esc(it.u) + '" target="_blank" rel="noopener noreferrer" data-id="' + esc(it.id) + '">' + thumb(it, 'nw-im', '<span class="nw-tg c-' + esc(it.cat) + '">' + catLabel(it) + '</span>' + (it.pin ? '<span class="nw-pin">\uD83D\uDCCC</span>' : '')) +
      '<div class="nw-b"><h3></h3>' + (big && it.s && it.lang === lang() ? '<p>' + esc(it.s) + '</p>' : '') +
      '<div class="nw-mt"></div></div></a>';
  }
  function row(it) {
    return '<a class="nw-r" href="' + esc(it.u) + '" data-id="' + esc(it.id) + '" target="_blank" rel="noopener noreferrer">' + thumb(it, 'nw-th') +
      '<div><span class="nw-tg c-' + esc(it.cat) + '">' + catLabel(it) + '</span><h4>' + esc(title(it)) + '</h4><div class="nw-mt">' + esc(it.src) + ' · ' + esc(ago(it.ts)) + '</div></div></a>';
  }
  function meta(it) { var tr = !!S.tr[trKey(it)]; return esc(it.src) + ' · ' + esc(ago(it.ts)) + (tr ? ' · <i>' + esc(tx().tr) + '</i>' : ''); }
  function patch(root) {
    if (!root || !S.d) return;
    root.querySelectorAll('[data-id]').forEach(function (el) {
      var id = el.getAttribute('data-id'), it = null, i;
      for (i = 0; i < S.d.items.length; i++) if (S.d.items[i].id === id) { it = S.d.items[i]; break; }
      if (!it) return;
      var h = el.querySelector('h3,h4'), m = el.querySelector('.nw-mt'), t = title(it);
      if (h && h.textContent !== t) h.textContent = t;
      if (m) { var mh = meta(it); if (m.getAttribute('data-m') !== mh) { m.innerHTML = mh; m.setAttribute('data-m', mh); } }
    });
  }
  function drawPage() {
    var root = $('nwPage'); if (!root || !$('news') || !$('news').classList.contains('on')) return;
    var t = tx(), d = S.d;
    var sig = [lang(), S.cat, cc(), S.err ? 'e' : '', d ? d.items.map(function (i) { return i.id + (i.i ? '1' : '0') + (i.pin ? 'p' : ''); }).join(',') : 'sk', d && d.ticker ? d.ticker.map(function (x) { return x.s + x.p + x.c; }).join(',') : ''].join('|');
    if (sig === S.sig && root.firstChild) { patch(root); return; }
    S.sig = sig;
    var h = '<div class="sh"><h2>' + esc(t.n) + '</h2><p>' + esc(t.sub) + '</p></div>';
    if (d && d.ticker && d.ticker.length) h += '<div class="nw-tk">' + d.ticker.map(function (x) { return '<div><span>' + esc(x.s) + '</span><b>$' + money(x.p) + '</b><em class="' + (x.c >= 0 ? 'up' : 'dn') + '">' + (x.c >= 0 ? '▲ ' : '▼ ') + Math.abs(x.c).toFixed(2) + '%</em></div>'; }).join('') + '</div>';
    h += '<div class="nw-tabs">' + CATS.filter(function (c) { return c !== 'country' || cc(); }).map(function (c) { return '<button type="button" class="' + (S.cat === c ? 'on' : '') + '" data-nwc="' + c + '">' + (c === 'country' ? (FLAG[cc()] || '') + ' ' + esc(t.country) : esc(t[c])) + '</button>'; }).join('') + '</div>';
    if (S.err && !(d && d.items && d.items.length)) h += '<div class="nw-em">' + esc(t.err) + '<br><button type="button" data-nwr="1">' + esc(t.retry) + '</button></div>';
    else if (!d) h += '<div class="nw-grid">' + [1, 2, 3, 4, 5, 6].map(function () { return '<div class="nw-c sk"></div>'; }).join('') + '</div>';
    else if (!d.items.length) h += '<div class="nw-em">' + esc(t.none) + '</div>';
    else h += '<div class="nw-grid">' + d.items.map(function (it, i) { return card(it, i === 0); }).join('') + '</div>';
    root.innerHTML = h; patch(root);
  }
  function homeInto(wrap, id) {
    var sec = $(id), t = tx(), d = S.d;
    if (!sec) { sec = document.createElement('section'); sec.id = id; sec.className = 'nw-home'; wrap.appendChild(sec); }
    else if (sec.parentNode !== wrap) wrap.appendChild(sec);
    if (!d || !d.items || !d.items.length) { sec.style.display = d ? 'none' : ''; if (!d && !sec.firstChild) sec.innerHTML = '<div class="nw-hd"><b>📰 ' + esc(t.blk) + '</b></div><div class="nw-sk"></div>'; return; }
    sec.style.display = '';
    var top = d.items.slice(0, 4), sig = lang() + '|' + top.map(function (i) { return i.id + (i.i ? '1' : '0'); }).join(',');
    if (sec.getAttribute('data-sig') === sig) { patch(sec); return; }
    sec.setAttribute('data-sig', sig);
    sec.innerHTML = '<div class="nw-hd"><b>📰 ' + esc(t.blk) + '</b><button type="button" data-nwgo="1">' + esc(t.more) + ' ›</button></div><div class="nw-rows">' + top.map(row).join('') + '</div>';
    patch(sec);
  }
  function drawHome() {
    var a = $('bd'), b = $('exchangeDash');
    if (a) homeInto(a, 'nwHome');
    if (b) homeInto(b, 'nwHome2');
  }
  function drawAll() { try { drawPage(); drawHome(); } catch (e) { } }

  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-nwc]');
    if (c) { S.cat = c.getAttribute('data-nwc'); var ck = S.cat + '|' + cc(); S.d = S.cache[ck] ? S.cache[ck].d : null; drawAll(); load(!S.cache[ck]); return; }
    if (e.target.closest && e.target.closest('[data-nwr]')) { S.d = null; S.sig = ''; drawAll(); load(true); return; }
    if (e.target.closest && e.target.closest('[data-nwgo]')) { var mi = document.querySelector('.mi[data-p="news"]'); if (mi) mi.click(); }
  });

  /* ---------- wiring ---------- */
  function setLabel() {
    var sp = document.querySelector('.mi[data-p="news"] .tx'); if (sp) { sp.textContent = tx().n; sp.setAttribute('data-nci18n', 'off'); }
    var mi = document.querySelector('.mi[data-p="news"]'); if (mi) mi.setAttribute('title', tx().n);
  }
  function boot() {
    setLabel();
    var pg = $('news');
    if (pg && !pg._nw) {
      pg._nw = 1;
      new MutationObserver(function () { if (pg.classList.contains('on')) { drawPage(); load(false); } }).observe(pg, { attributes: true, attributeFilter: ['class'] });
    }
    S.cat = 'all'; load(true);
  }
  function homeWatch() {
    var d = $('dash'); if (!d) return;
    new MutationObserver(function () { if ($('bd') && !$('nwHome')) drawHome(); }).observe(d, { childList: true, subtree: false });
    setInterval(function () { if (document.hidden || !tok()) return; var onNews = $('news') && $('news').classList.contains('on'); var onDash = $('dash') && $('dash').classList.contains('on'); if (onNews || onDash) load(true); drawHome(); }, 300000);
  }
  var tries = 0;
  (function wait() { if (tok() && $('news') && document.querySelector('.mi[data-p="news"]') && (userReady() || tries > 4)) { boot(); homeWatch(); return; } if (++tries < 80) setTimeout(wait, 700); })();
  var lastL = ''; setInterval(function () { var l = lang(); if (lastL && l !== lastL) { setLabel(); S.d = null; S.sig = ''; S.cache = {}; drawAll(); load(true); } lastL = l; }, 1200);

  var css = document.createElement('style');
  css.textContent = '' +
    '#nwPage .sh h2{font-size:30px;letter-spacing:-.02em;font-weight:800}#nwPage .sh p{opacity:.7}' +
    '#nwPage .nw-tk{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:4px 0 18px}' +
    '#nwPage .nw-tk div{position:relative;background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.09);border-radius:16px;padding:12px 15px;backdrop-filter:blur(10px);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 8px 24px rgba(0,0,0,.18)}' +
    '#nwPage .nw-tk span{display:block;font-size:10.5px;color:var(--mut,#94a3b8);font-weight:800;letter-spacing:.14em}#nwPage .nw-tk b{font-size:17px;margin-right:8px;letter-spacing:-.01em}#nwPage .nw-tk em{font-style:normal;font-size:12px;font-weight:700}.up{color:#34d399}.dn{color:#fb7185}' +
    '.nw-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 20px}.nw-tabs button{display:inline-flex;align-items:center;gap:6px;padding:9px 17px;border-radius:99px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.03);color:var(--txt,#f8fafc);font:600 13px inherit;letter-spacing:.01em;cursor:pointer;transition:all .18s}.nw-tabs button:hover{border-color:rgba(255,255,255,.28);background:rgba(255,255,255,.07)}.nw-tabs button.on{background:linear-gradient(135deg,#5ef2c8,#00e5ff);border-color:transparent;color:#04222a;box-shadow:0 6px 20px rgba(0,229,255,.28)}' +
    '.nw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}' +
    '.nw-c{position:relative;display:flex;flex-direction:column;text-decoration:none;color:inherit;background:linear-gradient(170deg,rgba(255,255,255,.055),rgba(255,255,255,.012));border:1px solid rgba(255,255,255,.08);border-radius:22px;overflow:hidden;box-shadow:0 14px 36px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.05);transition:transform .25s cubic-bezier(.2,.8,.2,1),border-color .25s,box-shadow .25s}' +
    '.nw-c:hover{transform:translateY(-4px);border-color:rgba(94,242,200,.35);box-shadow:0 22px 50px rgba(0,0,0,.4),0 0 0 1px rgba(94,242,200,.12)}' +
    '.nw-c.big{grid-column:span 2;grid-row:span 2;min-height:420px}.nw-c.sk{height:260px;background:linear-gradient(90deg,rgba(255,255,255,.03),rgba(255,255,255,.08),rgba(255,255,255,.03));background-size:200% 100%;animation:nwsk 1.4s infinite}@keyframes nwsk{to{background-position:-200% 0}}' +
    '.nw-im,.nw-th{position:relative;overflow:hidden;background:radial-gradient(120% 120% at 20% 0%,rgba(94,242,200,.28),rgba(139,92,246,.28) 55%,rgba(10,16,28,.9));display:grid;place-items:center}.nw-im{height:164px;flex:none}.nw-c.big .nw-im{position:absolute;inset:0;height:auto}' +
    '.nw-ini{font-weight:800;font-size:34px;opacity:.35;letter-spacing:-.03em}.nw-im img,.nw-th img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s cubic-bezier(.2,.8,.2,1)}.nw-c:hover .nw-im img{transform:scale(1.05)}' +
    '.nw-im:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,10,18,.0) 45%,rgba(6,10,18,.55));pointer-events:none}' +
    '.nw-im .nw-tg{position:absolute;left:12px;top:12px;z-index:2}.nw-im .nw-pin{position:absolute;right:12px;top:12px;z-index:2;font-size:13px;background:rgba(6,10,18,.55);backdrop-filter:blur(8px);border-radius:99px;padding:3px 7px}' +
    '.nw-b{padding:15px 17px 17px;display:flex;flex-direction:column;gap:7px;flex:1}.nw-b h3{font-size:15.5px;line-height:1.38;margin:0;font-weight:700;letter-spacing:-.005em}.nw-b p{color:var(--mut,#94a3b8);font-size:13.5px;line-height:1.55;margin:0}' +
    '.nw-c.big .nw-b{position:relative;z-index:2;margin-top:auto;padding:90px 26px 24px;background:linear-gradient(180deg,rgba(6,10,18,0),rgba(6,10,18,.88) 55%,rgba(6,10,18,.96));flex:none}.nw-c.big .nw-b h3{font-family:Georgia,"Times New Roman",serif;font-size:27px;line-height:1.22;font-weight:700;letter-spacing:-.01em;color:#fff}.nw-c.big .nw-b p{color:rgba(255,255,255,.78)}.nw-c.big .nw-mt{color:rgba(255,255,255,.65)}' +
    '.nw-tg{display:inline-flex;align-items:center;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;padding:5px 10px;border-radius:99px;background:rgba(6,10,18,.62);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.14);color:#5ef2c8}.nw-tg.c-usa{color:#7cb7ff}.nw-tg.c-markets{color:#fbbf24}.nw-tg.c-europe{color:#b9a2ff}.nw-tg.c-country{color:#67e8f9}' +
    '.nw-mt{font-size:12px;color:var(--mut,#94a3b8);letter-spacing:.01em;margin-top:auto}.nw-mt i{font-style:normal;opacity:.85}' +
    '.nw-em{padding:56px 16px;text-align:center;color:var(--mut,#94a3b8);border:1px dashed rgba(255,255,255,.16);border-radius:20px}.nw-em button{margin-top:14px;padding:9px 18px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.04);color:var(--txt,#f8fafc);cursor:pointer;font-weight:600}' +
    '.nw-home{position:relative;margin:20px 0 8px;background:linear-gradient(165deg,rgba(255,255,255,.06),rgba(255,255,255,.012));border:1px solid rgba(255,255,255,.09);border-radius:24px;padding:8px 22px 12px;box-shadow:0 16px 40px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.06)}' +
    '.nw-hd{display:flex;justify-content:space-between;align-items:center;padding:14px 0 6px}.nw-hd b{font-size:16px;letter-spacing:-.01em}.nw-hd button{background:none;border:0;color:#5ef2c8;font-weight:700;font-size:13px;cursor:pointer;letter-spacing:.02em}.nw-hd button:hover{text-decoration:underline}' +
    '.nw-rows{display:grid;grid-template-columns:repeat(2,1fr);column-gap:28px}.nw-r{display:flex;gap:14px;padding:14px 0;border-top:1px solid rgba(255,255,255,.07);text-decoration:none;color:inherit;transition:transform .2s}.nw-r:hover{transform:translateX(3px)}.nw-r:hover h4{color:#5ef2c8}' +
    '.nw-th{width:76px;height:76px;border-radius:14px;flex:none;box-shadow:0 6px 16px rgba(0,0,0,.3)}.nw-r .nw-ini{font-size:24px}.nw-r h4{font-size:14px;line-height:1.38;margin:7px 0 5px;font-weight:650;transition:color .2s}.nw-r .nw-tg{padding:3px 8px;font-size:9px}.nw-sk{height:90px}' +
    '@media(max-width:1100px){.nw-c.big{grid-column:span 2;grid-row:span 1;min-height:360px}}' +
    '@media(max-width:760px){#nwPage .sh h2{font-size:26px}.nw-c.big{grid-column:span 1;min-height:340px}.nw-c.big .nw-b h3{font-size:22px}.nw-rows{grid-template-columns:1fr}.nw-grid{grid-template-columns:1fr;gap:14px}}';
  document.head.appendChild(css);
  window.NCNews = { reload: function () { S.d = null; return load(true); } };
})();
