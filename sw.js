/* NordicCrypto service worker v3
   Shows push notifications and opens the app when one is tapped.
   The server sends an empty push (no private data travels through the push service); this worker then asks the
   server for the short text for THIS device (action pushPeek) and shows it. If that fails it still shows a
   neutral message, because browsers require a visible notification for every push.
   Offline: only one small page (/offline.html) is kept, and shown instead of the browser's error screen when a page
   cannot be loaded. Everything else (pages, scripts, API) always comes from the network / the normal browser cache. */
'use strict';
var API = 'https://nordic-deposit-checker.otis-790.workers.dev/';
var FALLBACK = {
  en: ['Nordic Crypto', 'You have a new notification'], da: ['Nordic Crypto', 'Du har en ny meddelelse'], fi: ['Nordic Crypto', 'Sinulla on uusi ilmoitus'],
  es: ['Nordic Crypto', 'Tienes una nueva notificación'], no: ['Nordic Crypto', 'Du har et nytt varsel'], sv: ['Nordic Crypto', 'Du har en ny avisering'],
  fr: ['Nordic Crypto', 'Vous avez une nouvelle notification'], de: ['Nordic Crypto', 'Sie haben eine neue Benachrichtigung'], nl: ['Nordic Crypto', 'U heeft een nieuwe melding']
};

var OFF = 'nc-offline-v1';
self.addEventListener('install', function (e) {
  self.skipWaiting();
  /* some hosts redirect /offline.html -> /offline; a redirected response cannot answer a page load, so rebuild it clean */
  e.waitUntil(caches.open(OFF).then(function (c) {
    return fetch('/offline.html', { cache: 'reload' }).then(function (r) {
      if (!r.ok) return;
      return r.blob().then(function (b) { return c.put('/offline.html', new Response(b, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } })); });
    });
  }).catch(function () { }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== OFF; }).map(function (k) { return caches.delete(k); })); })
  ]));
});
/* page loads only: if the network fails, show the offline page. Nothing else is touched. */
self.addEventListener('fetch', function (event) {
  var r = event.request;
  if (r.mode !== 'navigate' || r.method !== 'GET') return;
  event.respondWith(fetch(r).catch(function () { return caches.match('/offline.html').then(function (m) { return m || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } }); }); }));
});

function fallback() {
  var l = 'en'; try { l = String((self.navigator && self.navigator.language) || 'en').slice(0, 2).toLowerCase(); } catch (e) { }
  return FALLBACK[l] || FALLBACK.en;
}

function peek() {
  return self.registration.pushManager.getSubscription().then(function (sub) {
    if (!sub) return null;
    return fetch(API + '?action=pushPeek', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) })
      .then(function (r) { return r.json(); });
  }).catch(function () { return null; });
}

self.addEventListener('push', function (event) {
  event.waitUntil(peek().then(function (m) {
    var f = fallback(), ok = m && m.ok && m.title;
    return self.registration.showNotification(ok ? m.title : f[0], {
      body: ok ? (m.body || '') : f[1],
      icon: '/logo-192.png',
      badge: '/logo-192.png',
      tag: 'nc-' + ((ok && m.kind) || 'general'),
      renotify: true,
      data: { kind: (ok && m.kind) || '' }
    });
  }));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = '/app';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url && c.url.indexOf(self.location.origin) === 0 && 'focus' in c) return c.focus();
    }
    return self.clients.openWindow ? self.clients.openWindow(target) : null;
  }));
});
