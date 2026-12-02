/* Essynce Teams service worker - push alerts only (no caching) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; }
  catch (e) { d = { body: event.data ? event.data.text() : '' }; }
  const opts = {
    body: d.body || 'You have a new alert.',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: d.tag || 'essynce-teams',
    data: { url: d.url || '/' }
  };
  event.waitUntil(self.registration.showNotification(d.title || 'Essynce Teams', opts));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); }
      }
      return self.clients.openWindow(url);
    })
  );
});
