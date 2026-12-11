/* NordicCrypto: silent "new version" detector. No server setup, no version file to maintain.
   It compares the ?v= signature of the page you have open with the one on the server;
   when they differ it shows a small elegant card with an Update button. */
(function () {
  'use strict';
  if (window.__ncUpd) return; window.__ncUpd = 1;
  var L = { en: ['New version available', 'Update now', 'Later'], da: ['Ny version tilgængelig', 'Opdatér nu', 'Senere'], fi: ['Uusi versio saatavilla', 'Päivitä nyt', 'Myöhemmin'], es: ['Nueva versión disponible', 'Actualizar', 'Luego'], no: ['Ny versjon tilgjengelig', 'Oppdater nå', 'Senere'], sv: ['Ny version tillgänglig', 'Uppdatera nu', 'Senare'], fr: ['Nouvelle version disponible', 'Mettre à jour', 'Plus tard'], de: ['Neue Version verfügbar', 'Jetzt aktualisieren', 'Später'], nl: ['Nieuwe versie beschikbaar', 'Nu bijwerken', 'Later'] };
  function lang() { try { var l = (localStorage.getItem('nc_lang') || document.documentElement.lang || 'en').slice(0, 2).toLowerCase(); return L[l] ? l : 'en'; } catch (e) { return 'en'; } }
  function sig(doc) {
    var out = []; [].forEach.call(doc.querySelectorAll('script[src],link[rel="stylesheet"][href]'), function (n) {
      var u = n.getAttribute('src') || n.getAttribute('href') || ''; if (/^https?:\/\//i.test(u) && u.indexOf(location.host) < 0) return; out.push(u);
    }); return out.sort().join('|');
  }
  var mine = null, shown = false, dismissed = 0;
  function check() {
    if (shown || document.hidden) return;
    fetch(location.pathname + '?_=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (!t) return; var d = new DOMParser().parseFromString(t, 'text/html'), s = sig(d);
      /* baseline = the server's own page the first time we look (scripts added at run time by other modules must not count as a new version) */
      if (mine === null) { mine = s; return; }
      if (s && mine && s !== mine && Date.now() - dismissed > 600000) show();
    }).catch(function () { });
  }
  function css() {
    if (document.getElementById('ncUpdCss')) return; var s = document.createElement('style'); s.id = 'ncUpdCss';
    s.textContent = '#ncUpd{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translate(-50%,24px);opacity:0;z-index:99998;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);padding:10px 10px 10px 14px;border-radius:18px;background:rgba(16,19,28,.92);color:#eef2f8;border:1px solid rgba(125,243,200,.35);box-shadow:0 18px 50px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.04);backdrop-filter:blur(14px);font:600 13.5px Inter,system-ui,sans-serif;transition:.45s cubic-bezier(.2,1.1,.3,1)}' +
      '#ncUpd>span:nth-child(2){white-space:nowrap;font-size:13px}#ncUpd.on{transform:translate(-50%,0);opacity:1}' +
      '#ncUpd .ic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(135deg,#8af8da,#2fc79c);color:#05241b;flex:none}' +
      '#ncUpd .ic svg{width:17px;height:17px;animation:ncUpdSpin 2.6s linear infinite}@keyframes ncUpdSpin{to{transform:rotate(360deg)}}' +
      '#ncUpd button{border:0;cursor:pointer;font:700 13px Inter,system-ui,sans-serif;border-radius:12px;padding:9px 14px;white-space:nowrap}' +
      '#ncUpd .go{background:linear-gradient(135deg,#8af8da,#2fc79c);color:#05241b}#ncUpd .no{background:transparent;color:#9aa7ba;padding:9px 8px}' +
      'html[data-theme="light"] #ncUpd,body.light #ncUpd{background:rgba(255,255,255,.95);color:#0f172a;border-color:rgba(15,157,119,.4)}' +
      '@media(prefers-reduced-motion:reduce){#ncUpd,#ncUpd .ic svg{transition:none;animation:none}}';
    document.head.appendChild(s);
  }
  function show() {
    if (shown) return; shown = true; css(); var t = L[lang()];
    var d = document.createElement('div'); d.id = 'ncUpd'; d.setAttribute('role', 'status');
    d.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg></span><span>' + t[0] + '</span><button class="go" type="button">' + t[1] + '</button><button class="no" type="button" aria-label="' + t[2] + '">✕</button>';
    d.querySelector('.go').onclick = function () { this.disabled = true; try { sessionStorage.setItem('nc_upd_done', '1'); } catch (e) {} fetch(location.pathname, { cache: 'reload' }).catch(function () { }).then(function () { location.reload(); }); };
    d.querySelector('.no').onclick = function () { dismissed = Date.now(); shown = false; d.classList.remove('on'); setTimeout(function () { d.remove(); }, 500); };
    document.body.appendChild(d); requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('on'); }); });
  }
  function start() { setTimeout(check, 4000); setInterval(check, 120000); document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
