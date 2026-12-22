/* CARD 2027 — "Year of the Fire Goat" card designs (Fire Goat, Jade Moon). Unlocked with NC in NC Rewards → Shop.
   Pure CSS/SVG, no images, no network. Loads after cards-pro.js. Safe: any error leaves the standard card picker untouched. */
(function () {
  'use strict';
  if (window.__card27) return; window.__card27 = true;
  var SK = [['goat27', 'Fire Goat 2027', 'Crimson lacquer with a golden goat'], ['jade27', 'Jade Moon', 'Deep jade with a golden crescent']];
  var PRICE = { goat27: 800, jade27: 600 };
  var NM = { en: 'Lunar New Year 2027', da: 'Kinesisk nytår 2027', fi: 'Kuukauden vuosi 2027', es: 'Año Nuevo Lunar 2027', no: 'Kinesisk nyttår 2027', sv: 'Kinesiskt nyår 2027', fr: 'Nouvel An lunaire 2027', de: 'Mondneujahr 2027', nl: 'Chinees nieuwjaar 2027' };
  NM.fi = 'Kuun uusivuosi 2027';
  var LK = { en: 'Unlock in NC Shop', da: 'Lås op i NC-butikken', fi: 'Avaa NC-kaupasta', es: 'Desbloquear en la tienda NC', no: 'Lås opp i NC-butikken', sv: 'Lås upp i NC-butiken', fr: 'Débloquer dans la boutique NC', de: 'Im NC-Shop freischalten', nl: 'Ontgrendel in de NC-shop' };
  function lang() { try { var l = (document.documentElement.lang || localStorage.getItem('nc_lang') || 'en').slice(0, 2).toLowerCase(); return NM[l] ? l : 'en'; } catch (e) { return 'en'; } }

  function svg(inner, defs) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice"><defs>' + (defs || '') + '</defs>' + inner + '</svg>') + '")'; }
  function dots(l, c, o) { return l.map(function (d) { return '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="' + d[2] + '" fill="' + c + '" opacity="' + (o || 1) + '"/>'; }).join(''); }
  var GOLD = 'url(#gg)';
  var goat =
    '<g fill="none" stroke="' + GOLD + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M300 72C268 72 250 96 252 128C254 160 274 192 300 210C326 192 346 160 348 128C350 96 332 72 300 72Z" fill="url(#gf)"/>' +
    '<path d="M257 99C232 86 210 93 203 107C224 116 243 118 258 116"/><path d="M343 99C368 86 390 93 397 107C376 116 357 118 342 116"/>' +
    '<path d="M274 82C248 42 212 30 193 52C179 69 192 92 211 87C224 83 225 66 213 64"/><path d="M326 82C352 42 388 30 407 52C421 69 408 92 389 87C376 83 375 66 387 64"/>' +
    '<path d="M274 82C262 74 258 66 262 58" opacity=".5"/><path d="M326 82C338 74 342 66 338 58" opacity=".5"/>' +
    '<path d="M277 126Q286 118 295 126"/><path d="M305 126Q314 118 323 126"/>' +
    '<path d="M300 84V150" opacity=".35"/><path d="M289 176Q300 186 311 176"/>' +
    '<path d="M293 206Q300 238 307 206" stroke-width="2.2"/></g>' +
    '<g fill="' + GOLD + '"><circle cx="291" cy="166" r="2.2"/><circle cx="309" cy="166" r="2.2"/><circle cx="286" cy="124" r="1.8"/><circle cx="314" cy="124" r="1.8"/></g>';
  var ART = {};
  ART.goat27 = svg(
    '<circle cx="300" cy="130" r="122" fill="url(#gr)"/>' +
    '<circle cx="300" cy="130" r="104" fill="none" stroke="' + GOLD + '" stroke-width="1" opacity=".45"/><circle cx="300" cy="130" r="122" fill="none" stroke="' + GOLD + '" stroke-width=".8" opacity=".28"/>' +
    '<path d="M-20 232C60 214 120 244 200 228S340 214 430 236V260H-20Z" fill="#000" opacity=".22"/>' +
    '<g transform="translate(-22 4)">' + goat + '</g>' +
    dots([[60, 52, 1.4], [120, 26, 1], [350, 34, 1.4], [372, 196, 1.2], [40, 206, 1], [180, 232, 1.2], [96, 120, .9], [380, 110, 1]], '#ffd98a', .8),
    '<linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset=".5" stop-color="#f1c04f"/><stop offset="1" stop-color="#b8841d"/></linearGradient>' +
    '<radialGradient id="gr"><stop offset="0" stop-color="#ff5a3c" stop-opacity=".42"/><stop offset=".7" stop-color="#c8141e" stop-opacity=".12"/><stop offset="1" stop-color="#c8141e" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1c04f" stop-opacity=".16"/><stop offset="1" stop-color="#f1c04f" stop-opacity=".03"/></linearGradient>');
  ART.jade27 = svg(
    '<circle cx="292" cy="118" r="96" fill="url(#jr)"/>' +
    '<path d="M330 40A90 90 0 1 0 330 196A72 72 0 1 1 330 40Z" fill="url(#jg)"/>' +
    '<g fill="none" stroke="url(#jg)" stroke-width="1.6" stroke-linecap="round" opacity=".7"><path d="M-10 214C40 198 70 226 120 212S200 196 250 212S340 226 410 206"/><path d="M-10 230C48 216 84 240 140 228S230 214 290 228S360 238 410 226" opacity=".6"/><path d="M200 60C230 50 252 64 280 56" opacity=".5"/></g>' +
    '<g fill="url(#jg)" opacity=".85"><path d="M70 66l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/><path d="M118 176l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" opacity=".7"/><path d="M232 38l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" opacity=".6"/></g>' +
    dots([[352, 52, 1.6], [330, 210, 1.2], [40, 170, 1.2], [150, 28, 1], [380, 150, 1], [220, 236, 1.2], [110, 130, .9]], '#ffe7a3', .85),
    '<linearGradient id="jg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset=".55" stop-color="#e8c25a"/><stop offset="1" stop-color="#a97a1b"/></linearGradient>' +
    '<radialGradient id="jr"><stop offset="0" stop-color="#47e0b0" stop-opacity=".3"/><stop offset="1" stop-color="#47e0b0" stop-opacity="0"/></radialGradient>');
  var BASE = {
    goat27: 'linear-gradient(135deg,#260407 0%,#6c0e18 52%,#1b0206 100%)',
    jade27: 'linear-gradient(150deg,#03140f 0%,#0a4636 55%,#052a21 100%)'
  };
  function css() {
    if (document.getElementById('c27Css')) return;
    var o = '';
    SK.forEach(function (s) {
      var k = s[0];
      o += '.pay.design-' + k + ',.design-preview.' + k + '{background:' + ART[k] + ' center/cover no-repeat,' + BASE[k] + '!important;background-color:#150306}' +
        '.pay.design-' + k + ' .pn,.pay.design-' + k + ' .pv,.pay.design-' + k + ' .pb{text-shadow:0 1px 6px rgba(0,0,0,.6)}.pay.design-' + k + ' .pt,.pay.design-' + k + ' .pl{color:rgba(255,240,205,.8)!important}';
    });
    o += '.pay.design-goat27{box-shadow:inset 0 0 0 1px rgba(241,192,79,.38),0 24px 54px -26px rgba(200,20,30,.7),0 30px 60px -30px rgba(0,0,0,.9)!important}' +
      '.pay.design-jade27{box-shadow:inset 0 0 0 1px rgba(232,194,90,.34),0 24px 54px -26px rgba(40,200,150,.4),0 30px 60px -30px rgba(0,0,0,.9)!important}' +
      '.design-opt.c27{position:relative}.design-opt.c27.lk .design-preview{filter:saturate(.55) brightness(.7)}' +
      '.design-opt.c27 .c27b{position:absolute;top:10px;left:10px;z-index:2;padding:3px 8px;border-radius:99px;background:linear-gradient(135deg,#f6d77c,#c8921a);color:#2a1a02;font:800 10px/1.3 system-ui,sans-serif;letter-spacing:.04em;display:flex;align-items:center;gap:4px}' +
      '.design-opt.c27:not(.lk) .c27b{display:none}.design-opt.c27:not(.lk)::before{content:"NEW";position:absolute;top:10px;left:10px;z-index:2;padding:2px 6px;border-radius:99px;background:linear-gradient(135deg,#ff5a64,#c8141e);color:#fff;font:800 9px/1.3 system-ui,sans-serif;letter-spacing:.08em}' +
      '.c27-sep{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin:6px 2px 0;font:700 11px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.75}.c27-sep::after{content:"";flex:1;height:1px;background:currentColor;opacity:.25}';
    var st = document.createElement('style'); st.id = 'c27Css'; st.textContent = o; document.head.appendChild(st);
  }
  function owned() { try { var d = window.NCRewards && window.NCRewards.data && window.NCRewards.data(); return (d && d.owned) || null; } catch (e) { return null; } }
  function lockSvg() { return '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'; }
  function inject() {
    var pk = document.querySelector('#designPickerModal'); if (!pk) return; var host = pk.querySelector('.design-opt') ? pk.querySelector('.design-opt').parentNode : pk;
    css();
    var ow = owned(); if (!ow && window.NCRewards && window.NCRewards.refresh && !inject.t) { inject.t = 1; try { window.NCRewards.refresh().then(function () { inject.t = 0; refresh(); }, function () { inject.t = 0; }); } catch (e) { inject.t = 0; } }
    if (!host.querySelector('.c27-sep')) { var sep = document.createElement('div'); sep.className = 'c27-sep'; sep.textContent = '🐐 ' + NM[lang()]; host.appendChild(sep); }
    SK.forEach(function (s) {
      var b = host.querySelector('[data-design="' + s[0] + '"]');
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'design-opt c27'; b.setAttribute('data-design', s[0]); b.title = s[2]; b.innerHTML = '<div class="design-preview ' + s[0] + '"></div><span>' + s[1] + '</span><i class="c27b"></i>'; host.appendChild(b); }
      var lk = !(ow && ow[s[0]]); if (b.classList.contains('lk') !== lk) b.classList.toggle('lk', lk);
      var i = b.querySelector('.c27b'), tx = lockSvg() + ' ' + PRICE[s[0]] + ' NC'; if (i && i.getAttribute('data-t') !== tx) { i.setAttribute('data-t', tx); i.innerHTML = tx; }
    });
    [].forEach.call(host.querySelectorAll('.c27'), function (b) { var sp = b.querySelector('span'); var s = SK.filter(function (x) { return x[0] === b.getAttribute('data-design'); })[0]; if (sp && s && sp.textContent !== s[1]) sp.textContent = s[1]; });
  }
  var rq = 0;
  function refresh() { if (rq) return; rq = 1; (window.requestAnimationFrame || setTimeout)(function () { rq = 0; try { var m = document.getElementById('designPickerModal'); if (m) inject(); } catch (e) { } }); }
  /* locked designs open the shop instead of being selected (window capture runs before cards-pro) */
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return; var b = t.closest('#designPickerModal .design-opt.c27.lk'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var c = document.getElementById('designCancel'); try { c && c.click(); } catch (x) { }
    setTimeout(function () { try { window.NCRewards && window.NCRewards.open('shop'); } catch (x) { } }, 120);
  }, true);
  function boot() { try { css(); } catch (e) { } try { var mo = new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.closest && t.closest('#designPickerModal') && !(ms[i].addedNodes.length && ms[i].addedNodes[0].className && String(ms[i].addedNodes[0].className).indexOf('c27') > -1)) { refresh(); return; } } }); mo.observe(document.body, { childList: true, subtree: true }); } catch (e) { } refresh(); window.addEventListener('nc-rewards', refresh); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.NCCard27 = { refresh: refresh };
})();
