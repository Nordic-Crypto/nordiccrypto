/* NordicCrypto service worker v2
   Shows push notifications and opens the app when one is tapped.
   The server sends an empty push (no private data travels through the push service); this worker then asks the
   server for the short text for THIS device (action pushPeek) and shows it. If that fails it still shows a
   neutral message, because browsers require a visible notification for every push.
   No offline caching: pages and scripts always come from the network / the normal browser cache. */
'use strict';
var API = 'https://nordic-deposit-checker.otis-790.workers.dev/';
var FALLBACK = {
  en: ['Nordic Crypto', 'You have a new notification'], da: ['Nordic Crypto', 'Du har en ny meddelelse'], fi: ['Nordic Crypto', 'Sinulla on uusi ilmoitus'],
  es: ['Nordic Crypto', 'Tienes una nueva notificación'], no: ['Nordic Crypto', 'Du har et nytt varsel'], sv: ['Nordic Crypto', 'Du har en ny avisering'],
  fr: ['Nordic Crypto', 'Vous avez une nouvelle notification'], de: ['Nordic Crypto', 'Sie haben eine neue Benachrichtigung'], nl: ['Nordic Crypto', 'U heeft een nieuwe melding']
};

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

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
