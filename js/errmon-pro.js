/* NordicCrypto errmon-pro.js v1 — the browser reports its own script errors to the server (action clientError).
   The owner sees them grouped in the admin panel: "Client errors". Nothing private is sent: message, file name without
   query string, line, short stack, page path without query, and the signed-in e-mail (resolved by the server from the session).
   Quiet by design: duplicates are sent once, at most 6 per page load, browser-extension noise is ignored.
   Load this FIRST (top of <head>) so it also sees errors of the scripts that come after it. */
(function () {
  'use strict';
  if (window.__ncErrMon) return; window.__ncErrMon = 1;
  var URL_ = 'https://nordic-deposit-checker.otis-790.workers.dev/?action=clientError';
  var sent = {}, count = 0, MAX = 6, leaving = false;
  window.addEventListener('pagehide', function () { leaving = true; }); window.addEventListener('beforeunload', function () { leaving = true; });
  function tok() { try { return localStorage.getItem('session_token') || ''; } catch (e) { return ''; } }
  function hash(s) { var h = 5381; s = String(s); for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function noise(msg, file) {
    var m = String(msg || '');
    if (!m) return true;
    if (/^(Uncaught )?(\w*Error: )?Script error\.?$/i.test(m)) return true;                       /* cross-origin, no details */
    if (/ResizeObserver loop|Non-Error promise rejection|AbortError|The operation was aborted|Load failed|Failed to fetch|NetworkError|network request failed|cancelled|The user aborted/i.test(m)) return true;
    if (/^(chrome|moz|safari)-extension:|^webkit-masked-url:/i.test(String(file || ''))) return true;
    if (/(?:chrome|moz)-extension|__gCrWeb|googletag|fbq|gtag/i.test(m)) return true;
    return false;
  }
  function send(kind, msg, file, line, stack) {
    try {
      if (count >= MAX || noise(msg, file)) return;
      file = String(file || '').replace(/[?#].*$/, '');
      var fp = hash(kind + '|' + msg + '|' + file + '|' + line);
      if (sent[fp]) return; sent[fp] = 1; count++;
      var body = JSON.stringify({ kind: kind, message: String(msg).slice(0, 300), file: file.slice(0, 200), line: line | 0, stack: String(stack || '').slice(0, 900), fp: fp, page: location.pathname, token: tok() });
      if (navigator.sendBeacon) { try { if (navigator.sendBeacon(URL_, new Blob([body], { type: 'text/plain' }))) return; } catch (e) {} }
      fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    try {
      var t = e.target;
      if (t && t !== window && (t.tagName === 'SCRIPT' || (t.tagName === 'LINK' && /stylesheet/i.test(t.rel || '')))) { var rs = String(t.src || t.href || ''); if (rs.indexOf(location.origin) !== 0 && !/^\/(?!\/)/.test(rs)) return; /* only our own files: blocked fonts / CDNs on a client's network are not our bug */ var ru = t.src || t.href, rm = 'Failed to load ' + t.tagName.toLowerCase() + ': ' + String(ru).replace(/[?#].*$/, '').slice(-120);
        /* a page that is being reloaded or left cancels its own downloads and fires this too, so look again before reporting */
        setTimeout(function () { if (leaving) return; fetch(ru, { cache: 'no-store' }).then(function (r) { if (!r.ok) send('resource', rm, ru, 0, ''); }).catch(function () { if (!leaving) send('resource', rm, ru, 0, ''); }); }, 2500);
        return; }
      send('error', e.message, e.filename, e.lineno, e.error && e.error.stack);
    } catch (x) {}
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    try { var r = e.reason; var m = r && (r.message || (typeof r === 'string' ? r : '')) ; if (!m) return; send('promise', m, '', 0, r && r.stack); } catch (x) {}
  });
  window.NCErr = { report: function (msg, extra) { send('manual', msg, '', 0, extra || ''); } };
})();
