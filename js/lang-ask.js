/* NordicCrypto: first-visit language chooser for Belgian clients (NL / FR / DE / EN) */
(function () {
  'use strict';
  function g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function s(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (g('nc_lang') || g('nc_lang_asked')) return;
  var nav = [].concat(navigator.languages || [navigator.language || '']).join(',').toLowerCase();
  if (!/-be\b/.test(nav)) return;
  function go() {
    if (!window.NCI18N || document.getElementById('ncLangAsk')) return;
    var o = [['nl', '🇧🇪', 'Nederlands'], ['fr', '🇧🇪', 'Français'], ['de', '🇧🇪', 'Deutsch'], ['en', '🇬🇧', 'English']];
    var d = document.createElement('div'); d.id = 'ncLangAsk';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,7,12,.72);backdrop-filter:blur(8px);font-family:Inter,system-ui,sans-serif';
    d.innerHTML = '<div style="width:100%;max-width:380px;border-radius:24px;padding:26px 22px;background:#10131c;color:#eef2f8;border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 80px rgba(0,0,0,.5)">' +
      '<div style="font:700 20px Sora,Inter,sans-serif;margin-bottom:4px">Kies uw taal · Choisissez votre langue</div>' +
      '<div style="opacity:.65;font-size:13px;margin-bottom:16px">Choose your language · Wählen Sie Ihre Sprache</div>' +
      o.map(function (x) { return '<button type="button" data-l="' + x[0] + '" style="display:flex;align-items:center;gap:12px;width:100%;margin:8px 0;padding:14px 16px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;font:600 16px Inter,sans-serif;cursor:pointer"><span style="font-size:22px">' + x[1] + '</span>' + x[2] + '</button>'; }).join('') + '</div>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-l]'); if (!b) return;
      s('nc_lang_asked', '1'); NCI18N.set(b.dataset.l); d.remove();
    });
    document.body.appendChild(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
