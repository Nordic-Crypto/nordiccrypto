/* NordicCrypto — "More" tab for the phone's bottom bar.
   On phones the bar only has room for 5 items, so Receive crypto, News, My wallets, My accounts, Explore, Settings and Support
   were unreachable. This adds a 5th button, "More", that opens a sheet with all of them. Desktop is untouched. */
(function () {
  'use strict';
  if (window.__ncMore) return; window.__ncMore = 1;
  var LG = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de'];
  var T = {
    more: ['More', 'Mere', 'Lisää', 'Más', 'Mer', 'Mer', 'Plus', 'Mehr'],
    order: ['Order new card', 'Bestil nyt kort', 'Tilaa uusi kortti', 'Pedir tarjeta', 'Bestill nytt kort', 'Beställ nytt kort', 'Commander une carte', 'Neue Karte bestellen'],
    wallets: ['My wallets', 'Mine wallets', 'Lompakkoni', 'Mis wallets', 'Mine lommebøker', 'Mina plånböcker', 'Mes wallets', 'Meine Wallets'],
    receive: ['Receive crypto', 'Modtag krypto', 'Vastaanota kryptoa', 'Recibir cripto', 'Motta krypto', 'Ta emot krypto', 'Recevoir des cryptos', 'Krypto empfangen'],
    news: ['News', 'Nyheder', 'Uutiset', 'Noticias', 'Nyheter', 'Nyheter', 'Actualités', 'Nachrichten'],
    explorer: ['Scanner', 'Scanner', 'Skanneri', 'Escáner', 'Skanner', 'Skanner', 'Scanner', 'Scanner'],
    accounts: ['My accounts', 'Mine konti', 'Tilini', 'Mis cuentas', 'Mine kontoer', 'Mina konton', 'Mes comptes', 'Meine Konten'],
    plans: ['Plans', 'Abonnementer', 'Tilaukset', 'Planes', 'Abonnement', 'Abonnemang', 'Formules', 'Tarife'],
    abook: ['Address book', 'Adressebog', 'Osoitekirja', 'Libreta de direcciones', 'Adressebok', 'Adressbok', 'Carnet d\'adresses', 'Adressbuch'],
    explore: ['Explore', 'Udforsk', 'Tutustu', 'Explorar', 'Utforsk', 'Utforska', 'Explorer', 'Entdecken'],
    settings: ['Settings', 'Indstillinger', 'Asetukset', 'Ajustes', 'Innstillinger', 'Inställningar', 'Paramètres', 'Einstellungen'],
    support: ['Support', 'Support', 'Tuki', 'Soporte', 'Støtte', 'Support', 'Assistance', 'Support'],
    close: ['Close', 'Luk', 'Sulje', 'Cerrar', 'Lukk', 'Stäng', 'Fermer', 'Schließen']
  };
  function lang() { var l = ''; try { l = (window.NCI18N && window.NCI18N.lang) || localStorage.getItem('nc_lang') || localStorage.getItem('lang') || 'en'; } catch (e) { l = 'en'; } l = String(l).toLowerCase().slice(0, 2); return LG.indexOf(l) >= 0 ? l : 'en'; }
  function t(k) { var a = T[k] || [k]; return a[LG.indexOf(lang())] || a[0]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var mq = window.matchMedia ? window.matchMedia('(max-width: 900px)') : { matches: false };
  function $(s, r) { return (r || document).querySelector(s); }

  function css() {
    if ($('#ncMoreCss')) return; var s = document.createElement('style'); s.id = 'ncMoreCss';
    s.textContent =
      '@media (max-width:900px){#sideBar .menu li#ncMore{display:flex!important}}' +
      '@media (min-width:901px){#sideBar .menu li#ncMore,#ncMoreSheet{display:none!important}}' +
      '#ncMoreSheet{position:fixed;inset:0;z-index:100040;display:none;align-items:flex-end;justify-content:center;background:rgba(3,7,12,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
      '#ncMoreSheet.on{display:flex}' +
      '#ncMoreSheet .mm-b{width:100%;max-width:520px;background:#0b1620;border:1px solid rgba(255,255,255,.1);border-bottom:0;border-radius:22px 22px 0 0;padding:10px 16px calc(18px + env(safe-area-inset-bottom,0px));color:#eef5f8;box-shadow:0 -24px 60px rgba(0,0,0,.55);animation:ncmm .22s ease-out}' +
      '@keyframes ncmm{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}' +
      '#ncMoreSheet .mm-h{width:42px;height:4px;border-radius:9px;background:rgba(255,255,255,.22);margin:2px auto 12px}' +
      '#ncMoreSheet .mm-t{display:flex;align-items:center;justify-content:space-between;margin:0 2px 12px;font-size:17px;font-weight:700}' +
      '#ncMoreSheet .mm-x{width:34px;height:34px;border-radius:11px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;font-size:18px;line-height:1;cursor:pointer}' +
      '#ncMoreSheet .mm-g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}' +
      '#ncMoreSheet .mm-i{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:92px;padding:12px 6px;border-radius:16px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.04);color:inherit;font:inherit;font-size:12.5px;font-weight:600;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '#ncMoreSheet .mm-i:active{background:rgba(98,232,194,.14);border-color:rgba(98,232,194,.4)}' +
      '#ncMoreSheet .mm-i svg{width:24px;height:24px;stroke:#62e8c2;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
      'html[data-theme="light"] #ncMoreSheet{background:rgba(15,23,42,.38)}' +
      'html[data-theme="light"] #ncMoreSheet .mm-b{background:#fff;color:#0c111b;border-color:rgba(15,23,42,.12);box-shadow:0 -20px 50px rgba(15,23,42,.25)}' +
      'html[data-theme="light"] #ncMoreSheet .mm-h{background:rgba(15,23,42,.2)}' +
      'html[data-theme="light"] #ncMoreSheet .mm-x{border-color:rgba(15,23,42,.18);background:#f5f7f1}' +
      'html[data-theme="light"] #ncMoreSheet .mm-i{background:#f5f7f1;border-color:rgba(15,23,42,.1)}' +
      'html[data-theme="light"] #ncMoreSheet .mm-i svg{stroke:#0a7a56}';
    document.head.appendChild(s);
  }

  var DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" width="22" height="22"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';
  function items() {
    var side = document.getElementById('sideBar'); if (!side) return [];
    function by(sel) { return side.querySelector(sel); }
    var li = [
      ['receive', by('#navReceive') || by('li[data-p="receive"]')],
      ['wallets', by('#navWallets')],
      ['explorer', by('#navExplorer')],
      ['news', by('li[data-p="news"]')],
      ['accounts', by('#acxMi')],
      ['order', by('li[data-p="order"]')],
      ['plans', by('#navPlans')],
      ['abook', by('#navAbook')],
      ['explore', by('li[data-p="explore"]')],
      ['settings', [].filter.call(side.querySelectorAll('li.mi'), function (x) { return x.getAttribute('title') === 'Settings'; })[0]],
      ['support', [].filter.call(side.querySelectorAll('li.mi'), function (x) { return x.getAttribute('title') === 'Support'; })[0]]
    ];
    return li.filter(function (x) { return !!x[1]; });
  }
  function build() {
    var s = $('#ncMoreSheet'); if (s) s.remove();
    s = document.createElement('div'); s.id = 'ncMoreSheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
    var g = items().map(function (x) {
      var svg = x[1].querySelector('svg'); var ic = svg ? svg.outerHTML : '';
      return '<button type="button" class="mm-i" data-k="' + x[0] + '">' + ic + '<span>' + esc(t(x[0])) + '</span></button>';
    }).join('');
    s.innerHTML = '<div class="mm-b"><div class="mm-h"></div><div class="mm-t"><span>' + esc(t('more')) + '</span><button type="button" class="mm-x" aria-label="' + esc(t('close')) + '">×</button></div><div class="mm-g">' + g + '</div></div>';
    document.body.appendChild(s);
    s.addEventListener('click', function (e) {
      if (e.target === s || e.target.closest('.mm-x')) return close();
      var b = e.target.closest('.mm-i'); if (!b) return;
      var k = b.getAttribute('data-k'), it = items().filter(function (x) { return x[0] === k; })[0];
      close(); if (it) setTimeout(function () { it[1].click(); }, 60);
    });
    return s;
  }
  function open() { var s = build(); s.classList.add('on'); }
  function close() { var s = $('#ncMoreSheet'); if (s) s.classList.remove('on'); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  function ensure() {
    css();
    var ul = $('#sideBar .menu'); if (!ul) return;
    var m = $('#ncMore'); 
    if (!m) {
      m = document.createElement('li'); m.className = 'mi'; m.id = 'ncMore'; m.setAttribute('role', 'button'); m.setAttribute('tabindex', '0');
      m.innerHTML = DOTS + '<span class="tx" data-nci18n="off"></span>';
      m.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
      m.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      var ord = ul.querySelector('li[data-p="order"]'); if (ord) ul.insertBefore(m, ord); else ul.appendChild(m);
    }
    m.querySelector('.tx').textContent = t('more');
    /* keep it as the 5th child so the phone rule that hides the 6th and later items does not hide it */
    var kids = [].filter.call(ul.children, function (x) { return x.tagName === 'LI'; });
    if (kids.indexOf(m) !== 4 && kids.length >= 5) ul.insertBefore(m, kids[4] === m ? kids[5] : kids[4]);
  }
  function init() {
    ensure();
    var ul = $('#sideBar .menu');
    if (ul && window.MutationObserver) new MutationObserver(function () { if (!$('#ncMore')) ensure(); }).observe(ul, { childList: true });
    document.addEventListener('nc:lang', ensure);
    window.addEventListener('resize', function () { if (!mq.matches) close(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 400); }); else setTimeout(init, 400);
  window.NCMore = { open: open, close: close };
})();
