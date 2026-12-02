/* Essynce Teams service worker: push alerts only. No page caching. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

var ICON = 'https://static1.squarespace.com/static/5eee7b10713d7f26177eca20/t/6b104fabbf222d1abbd6cb8c/1796231084233/icon-192.png';

self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (err) { data = { body: event.data ? event.data.text() : '' }; }
  var title = data.title || 'Teams';
  var options = {
    body: data.body || 'You have a new alert.',
    icon: ICON,
    badge: ICON,
    tag: data.tag || 'essynce-teams',
    data: { url: data.url || 'https://ishs.us/essynce-teams' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || 'https://ishs.us/essynce-teams';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf('/essynce-teams') !== -1 && 'focus' in list[i]) return list[i].focus();
      }
      return self.clients.openWindow(target);
    })
  );
});
